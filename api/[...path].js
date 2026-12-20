import handler from "./index.js";

// Catch-all so /api/health, /api/venues, ... reach the Express router
// with their original path intact.
export default handler;
