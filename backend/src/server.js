
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import pool from "./config/db.js";

import authRoutes from "../routes/authRoutes.js";
import userRoutes from "../routes/userRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Create initial ADMIN account if it does not exist
const ensureAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("ADMIN details are missing in backend/.env");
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
    console.error("DATABASE ERROR DETAILS:", error);

    res.status(503).json({
      success: false,
      message: "Database connection failed",
      database: "DISCONNECTED",
    });
  }
});

// Start server only after ADMIN setup
const startServer = async () => {
  try {
    await ensureAdmin();

    const PORT = process.env.PORT || 5000;

    const server = app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("JalaRaksha Backend Server Started");
      console.log(`Server URL: http://localhost:${PORT}`);
      console.log("-----------------------------------");
    });

    server.on("close", () => {
      console.log("SERVER CLOSED!");
    });

    server.on("error", (error) => {
      console.error("SERVER ERROR:", error.message);
    });
  } catch (error) {
    console.error("STARTUP ERROR:", error.message);
  }
};

startServer();
