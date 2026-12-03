import type { Config } from "./config.js";

export type Coordinates = { lat: number; lon: number };

export type StationInfo = Coordinates & { station_id: string | number; name: string };

export type StationStatus = {
  station_id: string | number;
  is_installed: boolean | number;
  is_returning: boolean | number;
  is_renting?: boolean | number;
  num_docks_available: number;
  num_bikes_available?: number;
  num_ebikes_available?: number;
};

export type RankedStation = Coordinates & {
  name: string;
  distance: number;
  openDocks: number;
  score: number;
};

const EARTH_RADIUS_METERS = 6371000;
const toRadians = (deg: number) => (deg * Math.PI) / 180;

export const distanceMeters = (a: Coordinates, b: Coordinates) => {
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
};

// Lower is better: each doubling of open docks is worth `weight * ln 2` meters of walking.
export const score = (distance: number, openDocks: number, config: Config) =>
  distance - config.availabilityWeight * Math.log(openDocks / config.minOpenDocks);

export const isActive = (value: boolean | number | undefined) => value === true || value === 1;

export const rankStations = (
  origin: Coordinates,
  info: StationInfo[],
  status: StationStatus[],
  config: Config,
): RankedStation[] => {
  const live = new Map(status.map((s) => [String(s.station_id), s]));

  return info
    .flatMap((station) => {
      const s = live.get(String(station.station_id));
      if (!s || !isActive(s.is_installed) || !isActive(s.is_returning)) return [];

      const openDocks = Number(s.num_docks_available);
      if (!Number.isFinite(openDocks) || openDocks < config.minOpenDocks) return [];

      const distance = distanceMeters(origin, station);
      if (distance > config.radiusMeters) return [];

      return [
        {
          name: station.name,
          lat: station.lat,
          lon: station.lon,
          distance: Math.round(distance),
          openDocks,
          score: score(distance, openDocks, config),
        },
      ];
    })
    .sort((a, b) => a.score - b.score || a.distance - b.distance)
    .slice(0, config.topN);
};
