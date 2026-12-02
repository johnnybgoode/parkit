import { isAuthorized } from "../lib/auth.js";
import { readConfig } from "../lib/config.js";
import { loadFeeds } from "../lib/gbfs.js";
import { badOrigin, json, parseOrigin } from "../lib/http.js";
import { rankStations } from "../lib/rank.js";
import { buildResponse } from "../lib/response.js";

export const GET = async (request: Request) => {
  if (!isAuthorized(request)) return new Response(null, { status: 401 });

  const origin = parseOrigin(request);
  if (!origin) return badOrigin();

  try {
    const config = readConfig();
    const { info, status } = await loadFeeds();
    return json(buildResponse(rankStations(origin, info, status, config), config));
  } catch (error) {
    console.error(error);
    return json({ error: "Could not load Citi Bike data" }, 502);
  }
};
