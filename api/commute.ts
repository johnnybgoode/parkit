import { isAuthorized } from "../lib/auth.js";
import { commuteSnapshot, readCommuteConfig, summarize } from "../lib/commute.js";
import { loadFeeds } from "../lib/gbfs.js";
import { badOrigin, json, parseOrigin } from "../lib/http.js";

export const GET = async (request: Request) => {
  if (!isAuthorized(request)) return new Response(null, { status: 401 });

  const origin = parseOrigin(request);
  if (!origin) return badOrigin();

  try {
    const { info, status } = await loadFeeds();
    const snapshot = commuteSnapshot(origin, info, status, readCommuteConfig());
    return json({ summary: summarize(snapshot), ...snapshot });
  } catch (error) {
    console.error(error);
    return json({ error: "Could not load Citi Bike data" }, 502);
  }
};
