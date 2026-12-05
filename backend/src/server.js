
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { testDatabaseConnection } from "./config/db.js";
import analysisRoutes from "./routes/analysisRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/analysis", analysisRoutes);

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to JalaRaksha Backend API",
    module: "Gowtham - Backend & Water Quality Analysis",
  });
});

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "JalaRaksha Backend is running successfully",
    status: "ACTIVE",
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, async () => {
  console.log("-----------------------------------");
  console.log("JalaRaksha Backend Server Started");
  console.log(`Server URL: http://localhost:${PORT}`);
  console.log("-----------------------------------");

  await testDatabaseConnection();
});