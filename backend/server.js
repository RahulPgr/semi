const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { connectDatabase } = require("./config/database");
const { router, seedDatabase } = require("./routes");

dotenv.config({ path: path.resolve(__dirname, "..", ".env"), quiet: true });
dotenv.config({ path: path.resolve(__dirname, ".env"), quiet: true });

const app = express();
app.disable("x-powered-by");

const PORT = Number(process.env.PORT || 3001);

const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set([
  ...configuredOrigins,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
]);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload",
  );
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  next();
});

app.use(
  "/api",
  cors((req, callback) => {
    const origin = req.headers.origin;
    let sameOrigin = false;
    try {
      sameOrigin = Boolean(origin) && new URL(origin).host === req.headers.host;
    } catch {
      sameOrigin = false;
    }
    if (!origin || sameOrigin || allowedOrigins.has(origin)) {
      callback(null, {
        origin: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "X-Auth-Token"],
        credentials: true,
      });
      return;
    }
    const error = new Error("CORS policy denied");
    error.statusCode = 403;
    callback(error);
  }),
);
app.use(express.json({ limit: "1mb" }));
// Auth responses carry session tokens: never cache them.
app.use("/api/auth", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

// Serverless (Vercel) imports the app without calling startServer(), so
// connect + seed lazily before the first API request. Locally startServer()
// awaits the same promise, so behaviour is unchanged.
let initializationPromise = null;
function ensureInitialized() {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      await connectDatabase();
      await seedDatabase();
    })().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }
  return initializationPromise;
}

app.use("/api", async (_req, _res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (error) {
    next(error);
  }
});
app.use("/api", router);

const frontendDistPath = path.resolve(__dirname, "..", "frontend", "dist");
const rootDistPath = path.resolve(__dirname, "..", "dist");
const distPath = fs.existsSync(path.join(frontendDistPath, "index.html"))
  ? frontendDistPath
  : rootDistPath;

if (fs.existsSync(path.join(distPath, "index.html"))) {
  app.use(
    express.static(distPath, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    }),
  );

  app.use((req, res, next) => {
    if (
      req.method !== "GET" ||
      req.path.startsWith("/api/") ||
      req.path === "/api" ||
      path.extname(req.path)
    ) {
      return next();
    }
    res.setHeader("Cache-Control", "no-cache");
    return res.sendFile(path.join(distPath, "index.html"));
  });
}

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

app.use((error, _req, res, _next) => {
  const statusCode =
    error.statusCode ||
    error.status ||
    (error.type === "entity.parse.failed"
      ? 400
      : error.type === "entity.too.large"
        ? 413
        : 500);
  if (statusCode >= 500) console.error("Request failed:", error);
  res.status(statusCode).json({
    message:
      statusCode >= 500
        ? "Something went wrong. Please try again."
        : error.type === "entity.parse.failed"
          ? "Request body must be valid JSON."
          : error.type === "entity.too.large"
            ? "Request body is too large."
            : error.message,
  });
});

async function startServer() {
  if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    console.error("PORT must be an integer between 1 and 65535.");
    process.exit(1);
  }
  await ensureInitialized();

  const server = app.listen(PORT, () => {
    console.log(`QuickCourt backend running on http://localhost:${PORT}`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `Port ${PORT} is already in use. Stop the other process or set a different PORT.`,
      );
    } else {
      console.error("Server startup failed:", error.message);
    }
    process.exit(1);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Closing QuickCourt backend...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  return server;
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("QuickCourt startup failed:", error.message);
    process.exit(1);
  });
}

module.exports = { app, ensureInitialized, startServer };
