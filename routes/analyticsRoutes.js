import express from "express";
import {
  getDashboardAnalytics,
  getBookingStats,
  getEventPerformance,
} from "../controllers/analyticsController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All analytics routes require authentication and admin role validation
router.use(authenticateToken);
router.use(authorizeRole("admin"));
router.get("/dashboard", getDashboardAnalytics);
router.get("/bookings", getBookingStats);
router.get("/events", getEventPerformance);

export default router;
