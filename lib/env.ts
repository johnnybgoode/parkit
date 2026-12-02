type Env = Record<string, string | undefined>;

const parsePositive = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return value?.trim() && Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

// Builds a numeric config from env vars, falling back to defaults for missing or invalid values.
export const readNumbers = <T extends Record<string, number>>(
  defaults: T,
  envKeys: Record<keyof T, string>,
  env: Env = process.env,
): T =>
  Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => [
      key,
      parsePositive(env[envKeys[key as keyof T]], fallback),
    ]),
  ) as T;
