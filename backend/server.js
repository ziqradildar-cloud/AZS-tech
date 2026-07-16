require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { initDb } = require("./db");
const { apiLimiter } = require("./middleware/rateLimiter");
const authRoutes = require("./routes/auth");
const complaintsRoutes = require("./routes/complaints");

const app = express();

// Security headers
app.use(helmet());

// Restrict CORS to configured origins only (set FRONTEND_ORIGIN in production)
const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:3000").split(",");
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: "100kb" }));
app.use(apiLimiter);

initDb().catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});

app.get("/", (req, res) => {
  res.send("Citizen Portal API is running securely");
});

app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintsRoutes);

// Generic error handler (avoid leaking stack traces to clients)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
