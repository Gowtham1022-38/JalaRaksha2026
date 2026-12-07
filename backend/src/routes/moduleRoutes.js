import express from "express";
import authMiddleware from "../../middleware/authMiddleware.js";
import roleMiddleware from "../../middleware/roleMiddleware.js";
import {
  dashboardStats,
  reportsExport,
  listAlerts,
  updateAlert,
  createInspectionNote,
  createCorrectiveAction,
  updateCorrectiveAction,
  listSources,
  createSource,
  updateSource,
  listReadings,
  createReading,
  updateReading,
} from "../controllers/moduleController.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/dashboard", dashboardStats);
router.get(
  "/reports/export",
  roleMiddleware("ADMIN", "REVIEWER", "VIEWER"),
  reportsExport
);

router.get("/sources", roleMiddleware("ADMIN", "OPERATOR", "VIEWER"), listSources);
router.post("/sources", roleMiddleware("ADMIN", "OPERATOR"), createSource);
router.put("/sources/:id", roleMiddleware("ADMIN", "OPERATOR"), updateSource);

router.get("/readings", roleMiddleware("ADMIN", "OPERATOR", "VIEWER"), listReadings);
router.post("/readings", roleMiddleware("ADMIN", "OPERATOR"), createReading);
router.put("/readings/:id", roleMiddleware("ADMIN", "OPERATOR"), updateReading);

router.get("/alerts", roleMiddleware("ADMIN", "OPERATOR", "REVIEWER"), listAlerts);
router.patch("/alerts/:id", roleMiddleware("ADMIN", "OPERATOR", "REVIEWER"), updateAlert);
router.post("/alerts/:id/notes", roleMiddleware("ADMIN", "OPERATOR", "REVIEWER"), createInspectionNote);
router.post("/alerts/:id/actions", roleMiddleware("ADMIN", "OPERATOR", "REVIEWER"), createCorrectiveAction);
router.patch("/actions/:id", roleMiddleware("ADMIN", "OPERATOR", "REVIEWER"), updateCorrectiveAction);

export default router;
