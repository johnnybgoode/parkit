import { timingSafeEqual } from "node:crypto";

export const TOKEN_HEADER = "x-parkit-token";

// Open access when PARKIT_TOKEN is unset; otherwise the request header must match it.
export const isAuthorized = (request: Request, expected = process.env.PARKIT_TOKEN) => {
  if (!expected) return true;
  const provided = Buffer.from(request.headers.get(TOKEN_HEADER) ?? "");
  const target = Buffer.from(expected);
  return provided.length === target.length && timingSafeEqual(provided, target);
};
