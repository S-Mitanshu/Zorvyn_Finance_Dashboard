require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");

// Load model associations before anything else
require("./models/index");

const routes = require("./routes");
const { errorHandler } = require("./middleware/errorHandler");
const { connectDB } = require("./config/database");

const app = express();

// ── Security & Parsing ────────────────────────────────────────────────────────
// Relax CSP for the root API explorer page (Google Fonts + inline styles/scripts)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc:   ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc:    ["'self'", "https://fonts.gstatic.com"],
        scriptSrc:  ["'self'", "'unsafe-inline'"],
        imgSrc:     ["'self'", "data:"],
      },
    },
  })
);
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// ── Logging ───────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// ── Rate Limiting ─────────────────────────────────────────────────────────────
app.use(
  "/api",
  rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Please try again later." },
  })
);

// ── Root — API Explorer ───────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "api-explorer.html"));
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api", routes);

// ── Health Check ──────────────────────────────────────────────────────────────
app.get("/health", (req, res) =>
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() })
);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = { app, connectDB };
