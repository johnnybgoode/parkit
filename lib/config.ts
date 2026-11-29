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

const ENV_KEYS: Record<keyof Config, string> = {
  radiusMeters: "RADIUS_METERS",
  minOpenDocks: "MIN_OPEN_DOCKS",
  availabilityWeight: "AVAILABILITY_WEIGHT",
  topN: "TOP_N",
};

const parsePositive = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return value?.trim() && Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const readConfig = (env: Record<string, string | undefined> = process.env): Config =>
  Object.fromEntries(
    Object.entries(ENV_KEYS).map(([key, envKey]) => [
      key,
      parsePositive(env[envKey], DEFAULT_CONFIG[key as keyof Config]),
    ]),
  ) as Config;
