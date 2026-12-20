import server from "../backend/server.js";

const { app } = server;

// Vercel serverless entrypoint: Express app as the request handler.
// DB connect + seed run lazily inside the app before /api requests.
// vercel.json rewrites /api/(.*) -> /api?__path=$1 because the
// api/[...path].js catch-all only matches a single segment, so nested
// routes like /api/auth/login 404'd. Reconstruct the original URL here.
export default function handler(req, res) {
  try {
    const url = new URL(req.url, "http://localhost");
    const path = url.searchParams.get("__path");
    if (path !== null) {
      url.searchParams.delete("__path");
      const qs = url.searchParams.toString();
      req.url = `/api/${path}${qs ? `?${qs}` : ""}`;
    }
  } catch {
    // Keep original URL.
  }
  return app(req, res);
}
