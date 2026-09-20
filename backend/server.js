const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { connectDatabase } = require("./config/database");
const { router, seedDatabase } = require("./routes");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const app = express();
const PORT = Number(process.env.PORT || 3001);
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const allowedOrigins = [
  clientOrigin,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5175",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("CORS policy denied"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);
app.options("*", cors());
app.use(express.json());
app.use("/api", router);

const frontendDistPath = path.resolve(__dirname, "..", "frontend", "dist");
const rootDistPath = path.resolve(__dirname, "..", "dist");
const distPath = fs.existsSync(frontendDistPath) ? frontendDistPath : rootDistPath;

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  app.get(/^(?!\/api).*/, (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

async function startServer(port = PORT) {
  try {
    await connectDatabase();
    await seedDatabase();

    const server = app.listen(port, () => {
      console.log(
        `QuickCourt MongoDB backend running on http://localhost:${port}`,
      );
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        const nextPort = port + 1;
        console.warn(
          `Port ${port} is already in use. Retrying the backend on ${nextPort}...`,
        );
        startServer(nextPort);
        return;
      }

      console.error("Server startup failed:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("MongoDB startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
