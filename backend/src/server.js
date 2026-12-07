
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/db.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to JalaRaksha Backend API",
    module: "Gowtham - Backend & Water Quality Analysis",
  });
});
// Database Health Check API
app.get("/api/db-health", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database"
    );

    res.status(200).json({
      success: true,
      message: "PostgreSQL Database Connected Successfully",
      database: result.rows[0].database,
      status: "CONNECTED",
    });

  } catch (error) {
    console.error("Database Health Check Failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database Connection Failed",
      status: "DISCONNECTED",
    });
  }
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log("-----------------------------------");
  console.log("JalaRaksha Backend Server Started");
  console.log(`Server URL: http://localhost:${PORT}`);
  console.log("-----------------------------------");
});
