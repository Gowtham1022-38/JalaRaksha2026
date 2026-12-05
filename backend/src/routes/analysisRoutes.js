
import express from "express";
import { analyzeReading } from "../controllers/analysisController.js";

const router = express.Router();

// Analyze water quality
router.post("/analyze", analyzeReading);

export default router;
