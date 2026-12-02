import type { Coordinates } from "./rank.js";

export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

const parseCoordinate = (value: string | null, limit: number) => {
  const parsed = Number(value);
  return value?.trim() && Number.isFinite(parsed) && Math.abs(parsed) <= limit ? parsed : null;
};

export const parseOrigin = (request: Request): Coordinates | null => {
  const params = new URL(request.url).searchParams;
  const lat = parseCoordinate(params.get("lat"), 90);
  const lon = parseCoordinate(params.get("lon"), 180);
  return lat === null || lon === null ? null : { lat, lon };
};

export const badOrigin = () =>
  json({ error: "Query parameters lat and lon must be valid coordinates" }, 400);
