export const TOKEN_HEADER = "x-parkit-token";

const TOKEN = process.env.PARKIT_TOKEN ?? "";

// Constant-time comparison without allocating buffers or loading node:crypto.
const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

// Fails closed: requests are rejected when PARKIT_TOKEN is not configured.
export const isAuthorized = (request: Request) => {
  const provided = request.headers.get(TOKEN_HEADER);
  return TOKEN !== "" && provided !== null && safeEqual(provided, TOKEN);
};
