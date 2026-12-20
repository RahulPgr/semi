import server from "../backend/server.js";

const { app } = server;

// Vercel serverless entrypoint: Express app as the request handler.
// DB connect + seed run lazily inside the app before /api requests.
export default function handler(req, res) {
  return app(req, res);
}
