import type { StationInfo, StationStatus } from "./rank.js";

const BASE = "https://gbfs.citibikenyc.com/gbfs/en";
const INFO_TTL_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 8000;

type Feed<T> = { data: { stations: T[] } };

const getStations = async <T>(feed: string): Promise<T[]> => {
  const res = await fetch(`${BASE}/${feed}.json`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Citi Bike ${feed} returned ${res.status}`);
  const body = (await res.json()) as Feed<T>;
  return body.data.stations;
};

// Station locations rarely change, so warm function instances reuse them for an hour.
let infoCache: { stations: StationInfo[]; fetchedAt: number } | undefined;

const getStationInfo = async () => {
  if (infoCache && Date.now() - infoCache.fetchedAt < INFO_TTL_MS) return infoCache.stations;
  const stations = await getStations<StationInfo>("station_information");
  infoCache = { stations, fetchedAt: Date.now() };
  return stations;
};

export const loadFeeds = async () => {
  const [info, status] = await Promise.all([
    getStationInfo(),
    getStations<StationStatus>("station_status"),
  ]);
  return { info, status };
};
