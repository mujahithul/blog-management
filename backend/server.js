// server.js
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

dotenv.config();

const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");

const app = express();
const userRoutes = require("./routes/userRoutes");

app.use("/api/users", userRoutes);


// Core middleware
app.use(cors());
app.use(express.json());
app.use(helmet());       // <-- now after app created
app.use(morgan("dev"));  // <-- here too

// Mount routes (AFTER express.json)
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

// Quick health (no DB)
app.get("/health", (_req, res) => res.json({ ok: true }));

// Home
app.get("/", (_req, res) => {
  res.send("🚀 Blog Management System Backend Running...");
});

// DB test (with timeout + logs)
app.get("/db-test", async (_req, res) => {
  try {
    console.log("DB test hit");
    const result = await pool.query({ text: "SELECT NOW()", statement_timeout: 5000 });
    console.log("DB test success:", result.rows[0]);
    res.json({ time: result.rows[0].now });
  } catch (err) {
    console.error("DB test error:", err);
    res.status(500).json({ error: String(err.message || err) });
  }
});

const PORT = process.env.PORT || 5000;

// Start after a quick DB ping so we see errors early
(async () => {
  try {
    const r = await pool.query({ text: "SELECT 1", statement_timeout: 5000 });
    console.log("✅ DB ping ok:", r.rows[0]);
  } catch (e) {
    console.error("❌ DB ping failed:", e.message);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
})();

console.log("JWT_SECRET present?", !!process.env.JWT_SECRET);
