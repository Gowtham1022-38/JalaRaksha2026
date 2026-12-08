
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcrypt";

import pool, { testDatabaseConnection } from "./config/db.js";
import { getJwtSecret } from "./config/jwt.js";

import authRoutes from "../routes/authRoutes.js";
import userRoutes from "../routes/userRoutes.js";
import analysisRoutes from "./routes/analysisRoutes.js";
import moduleRoutes from "./routes/moduleRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || (
  process.env.NODE_ENV === "production" ? "" : "http://localhost:3000"
))
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(null, false);
  },
}));
app.use(express.json());

// Module Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
// Public Health Route
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      success: true,
      message: "JalaRaksha Backend is running successfully",
      database: "CONNECTED",
      status: "ACTIVE",
    });
  } catch (error) {
    console.error("DATABASE ERROR:", error.message);

    res.status(503).json({
      success: false,
      message: "Database connection failed",
      database: "DISCONNECTED",
    });
  }
});

// Protected API Routes
app.use("/api/analysis", analysisRoutes);
app.use("/api", moduleRoutes);
// Create initial ADMIN account if it does not exist
const ensureAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn("ADMIN details are missing in backend/.env");
    return;
  }

  const usersTable = await pool.query("SELECT to_regclass('public.users') AS table_name");
  if (!usersTable.rows[0].table_name) {
    console.warn("The users table is missing. Run backend/database/neon_schema.sql on a fresh database.");
    return;
  }

  const existing = await pool.query(
    "SELECT id, role FROM users WHERE email = $1",
    [ADMIN_EMAIL]
  );

  if (existing.rows.length > 0) {
    if (existing.rows[0].role !== "ADMIN") {
      throw new Error(
        "ADMIN_EMAIL already belongs to a non-ADMIN user. Please check your database."
      );
    }

    console.log("Initial ADMIN account already exists.");
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role, is_active)
     VALUES ($1, $2, $3, 'ADMIN', TRUE)`,
    [ADMIN_NAME, ADMIN_EMAIL, passwordHash]
  );

  console.log("Initial ADMIN account created successfully!");
};

const validateProductionConfig = () => {
  if (process.env.NODE_ENV !== "production") return;

  const required = [
    "DATABASE_URL",
    "JWT_SECRET",
    "CORS_ORIGIN",
    "ADMIN_NAME",
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD",
  ];
  const missing = required.filter((name) => !process.env[name]);

  if (missing.length) {
    throw new Error(`Missing production environment variables: ${missing.join(", ")}`);
  }

  if (process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production.");
  }

  getJwtSecret();

  const origins = process.env.CORS_ORIGIN
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (!origins.length || origins.some((origin) => {
    try {
      const parsed = new URL(origin);
      return parsed.protocol !== "https:" || parsed.origin !== origin;
    } catch {
      return true;
    }
  })) {
    throw new Error("CORS_ORIGIN must contain exact HTTPS origins separated by commas.");
  }
};

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to JalaRaksha Backend API",
    module: "Gowtham - Backend & Water Quality Analysis",
  });
});

// Health route
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      success: true,
      message: "JalaRaksha Backend is running successfully",
      database: "CONNECTED",
      status: "ACTIVE",
    });


  } catch (error) {
    console.error("DATABASE ERROR:", error.message);

    res.status(503).json({
      success: false,
      message: "Database connection failed",
      database: "DISCONNECTED",
    });
  }
});

app.use(errorMiddleware);

// Start server only after ADMIN setup
const startServer = async () => {
  try {
    validateProductionConfig();
    await ensureAdmin();

    const PORT = process.env.PORT || 5000;

    const server = app.listen(PORT, async () => {
      console.log("-----------------------------------");
      console.log("JalaRaksha Backend Server Started");
      console.log(`Server URL: http://localhost:${PORT}`);
      console.log("-----------------------------------");

      await testDatabaseConnection();
    });

    server.on("close", () => {
      console.log("SERVER CLOSED!");
    });

    server.on("error", (error) => {
      console.error("SERVER ERROR:", error.message);
    });

  } catch (error) {
    console.error("STARTUP ERROR:", error.message);
    process.exitCode = 1;
  }
};

startServer();
