import { readNumbers } from "./env.js";

export type Config = {
  radiusMeters: number;
  minOpenDocks: number;
  availabilityWeight: number;
  topN: number;
};

export const DEFAULT_CONFIG: Config = {
  radiusMeters: 650,
  minOpenDocks: 4,
  availabilityWeight: 35,
  topN: 3,
};

export const readConfig = () =>
  readNumbers(DEFAULT_CONFIG, {
    radiusMeters: "RADIUS_METERS",
    minOpenDocks: "MIN_OPEN_DOCKS",
    availabilityWeight: "AVAILABILITY_WEIGHT",
    topN: "TOP_N",
  });
