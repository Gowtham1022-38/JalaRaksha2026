
import express from "express";

import { analyzeReading } from "../controllers/analysisController.js";
import { getAnalysisHistory } from "../controllers/analysisHistoryController.js";

const router = express.Router();

// POST /api/analysis/analyze
router.post("/analyze", analyzeReading);

// GET /api/analysis/history
router.get("/history", getAnalysisHistory);

export default router;
