import { readNumbers } from "./env.js";
import {
  type Coordinates,
  distanceMeters,
  isActive,
  type StationInfo,
  type StationStatus,
} from "./rank.js";

export const WORK: Coordinates = { lat: 40.7257, lon: -74.0046 };

export type CommuteConfig = {
  startRadius: number;
  destRadius: number;
  ebikesPlenty: number;
  ebikesSome: number;
  docksPlenty: number;
  docksSome: number;
  topN: number;
};

export const DEFAULT_COMMUTE_CONFIG: CommuteConfig = {
  startRadius: 300,
  destRadius: 600,
  ebikesPlenty: 6,
  ebikesSome: 2,
  docksPlenty: 20,
  docksSome: 6,
  topN: 3,
};

export const readCommuteConfig = () =>
  readNumbers(DEFAULT_COMMUTE_CONFIG, {
    startRadius: "COMMUTE_START_RADIUS",
    destRadius: "COMMUTE_DEST_RADIUS",
    ebikesPlenty: "COMMUTE_EBIKES_PLENTY",
    ebikesSome: "COMMUTE_EBIKES_SOME",
    docksPlenty: "COMMUTE_DOCKS_PLENTY",
    docksSome: "COMMUTE_DOCKS_SOME",
    topN: "COMMUTE_TOP_N",
  });

export type Level = "plenty" | "some" | "scarce";

const level = (count: number, plenty: number, some: number): Level =>
  count >= plenty ? "plenty" : count >= some ? "some" : "scarce";

type Nearby = { name: string; distance: number; status: StationStatus };

const nearby = (
  center: Coordinates,
  radius: number,
  info: StationInfo[],
  live: Map<string, StationStatus>,
  isUsable: (status: StationStatus) => boolean,
): Nearby[] =>
  info.flatMap((station) => {
    const status = live.get(String(station.station_id));
    if (!status || !isUsable(status)) return [];
    const distance = Math.round(distanceMeters(center, station));
    return distance <= radius ? [{ name: station.name, distance, status }] : [];
  });

const count = (value: number | undefined) => (Number.isFinite(Number(value)) ? Number(value) : 0);

const top = <T extends { distance: number }>(items: T[], key: (item: T) => number, n: number) =>
  items
    .filter((item) => key(item) > 0)
    .sort((a, b) => key(b) - key(a) || a.distance - b.distance)
    .slice(0, n);

const sum = <T>(items: T[], key: (item: T) => number) =>
  items.reduce((total, item) => total + key(item), 0);

export const commuteSnapshot = (
  origin: Coordinates,
  info: StationInfo[],
  status: StationStatus[],
  config: CommuteConfig,
) => {
  const live = new Map(status.map((s) => [String(s.station_id), s]));

  const starts = nearby(
    origin,
    config.startRadius,
    info,
    live,
    (s) => isActive(s.is_installed) && isActive(s.is_renting ?? true),
  ).map(({ name, distance, status: s }) => {
    const ebikes = count(s.num_ebikes_available);
    return {
      name,
      distance,
      ebikes,
      classicBikes: Math.max(0, count(s.num_bikes_available) - ebikes),
    };
  });

  const ends = nearby(
    WORK,
    config.destRadius,
    info,
    live,
    (s) => isActive(s.is_installed) && isActive(s.is_returning),
  ).map(({ name, distance, status: s }) => ({
    name,
    distance,
    openDocks: count(s.num_docks_available),
  }));

  const ebikes = sum(starts, (s) => s.ebikes);
  const openDocks = sum(ends, (s) => s.openDocks);

  return {
    start: {
      level: level(ebikes, config.ebikesPlenty, config.ebikesSome),
      radius: config.startRadius,
      ebikes,
      classicBikes: sum(starts, (s) => s.classicBikes),
      stationCount: starts.length,
      stations: top(starts, (s) => s.ebikes, config.topN),
    },
    destination: {
      level: level(openDocks, config.docksPlenty, config.docksSome),
      radius: config.destRadius,
      openDocks,
      stationCount: ends.length,
      stations: top(ends, (s) => s.openDocks, config.topN),
    },
  };
};

export type CommuteSnapshot = ReturnType<typeof commuteSnapshot>;

const bullet = (name: string, value: number, distance: number) =>
  `• ${name}: ${value} · ${distance}m`;

export const summarize = ({ start, destination }: CommuteSnapshot) =>
  [
    `⚡ E-bikes here: ${start.level.toUpperCase()}`,
    `${start.ebikes} within ${start.radius}m (+${start.classicBikes} classic)`,
    ...start.stations.map((s) => bullet(s.name, s.ebikes, s.distance)),
    "",
    `🅿️ Docks at work: ${destination.level.toUpperCase()}`,
    `${destination.openDocks} within ${destination.radius}m`,
    ...destination.stations.map((s) => bullet(s.name, s.openDocks, s.distance)),
  ].join("\n");
