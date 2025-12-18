import express from "express";
import { getSeatAvailability } from "../controllers/seatController.js";

const router = express.Router();
router.get("/:eventId/availability", getSeatAvailability);

export default router;
