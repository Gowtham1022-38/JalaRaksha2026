
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  getUsers,
  createManagedUser,
  updateUser,
  deactivateUser,
} from "../controllers/userController.js";

const router = express.Router();

// All routes require login and ADMIN role
router.use(authMiddleware);
router.use(roleMiddleware("ADMIN"));

// Get all users
router.get("/", getUsers);

// Create new user
router.post("/", createManagedUser);

// Update user
router.put("/:id", updateUser);

// Deactivate user
router.patch("/:id/deactivate", deactivateUser);

export default router;
