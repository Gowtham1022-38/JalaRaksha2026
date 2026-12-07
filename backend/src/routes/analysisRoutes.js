
import express from "express";
import authMiddleware from "../../middleware/authMiddleware.js";
import roleMiddleware from "../../middleware/roleMiddleware.js";

import { analyzeReading } from "../controllers/analysisController.js";
import { getAnalysisHistory } from "../controllers/analysisHistoryController.js";

const router = express.Router();

router.use(authMiddleware);
router.post("/analyze", roleMiddleware("ADMIN", "OPERATOR"), analyzeReading);
router.get(
  "/history",
  roleMiddleware("ADMIN", "OPERATOR", "REVIEWER", "VIEWER"),
  getAnalysisHistory
);

export default router;
