
import express from "express";

import {
  getAllAlerts,
  getAlertById,
  updateAlertStatus,
 addInspectionNote,
 getInspectionNotes,
 addCorrectiveAction,
 getCorrectiveActions,
 updateCorrectiveActionStatus       
} from "./alert.controller.js";

const router = express.Router();
console.log("ALERT ROUTES LOADED SUCCESSFULLY");

// GET all alerts

router.get("/", getAllAlerts);


// GET alert by ID
router.get("/:id", getAlertById);

// updateAlertStatus
router.patch("/:id/status", updateAlertStatus);

// addInspectionNote
router.post("/:id/inspection-note", addInspectionNote);

// getInspectionNotes
router.get("/:id/inspection-notes", getInspectionNotes);

// addCorrectiveAction
router.post("/:id/corrective-action", addCorrectiveAction); 

// getCorrectiveActions
router.get("/:id/corrective-actions", getCorrectiveActions);    

// updateCorrectiveActionStatus
router.patch("/:id/corrective-action/:actionId/status", updateCorrectiveActionStatus);

export default router;
