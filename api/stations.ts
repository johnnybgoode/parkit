import { isAuthorized } from "../lib/auth.js";
import { readConfig } from "../lib/config.js";
import { loadFeeds } from "../lib/gbfs.js";
import { rankStations } from "../lib/rank.js";
import { buildResponse } from "../lib/response.js";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

const parseCoordinate = (value: string | null, limit: number) => {
  const parsed = Number(value);
  return value?.trim() && Number.isFinite(parsed) && Math.abs(parsed) <= limit ? parsed : null;
};

export const GET = async (request: Request) => {
  if (!isAuthorized(request)) return json({ error: "Unauthorized" }, 401);

  const params = new URL(request.url).searchParams;
  const lat = parseCoordinate(params.get("lat"), 90);
  const lon = parseCoordinate(params.get("lon"), 180);
  if (lat === null || lon === null) {
    return json({ error: "Query parameters lat and lon must be valid coordinates" }, 400);
  }

  try {
    const config = readConfig();
    const { info, status } = await loadFeeds();
    return json(buildResponse(rankStations({ lat, lon }, info, status, config), config));
  } catch (error) {
    console.error(error);
    return json({ error: "Could not load Citi Bike data" }, 502);
  }
};
