import { Router } from "express";

import {
  getDashboardData,
  getMyProfile,
  getStudentProfile,
  submitOnboarding
} from "../controllers/profileController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

export const profileRoutes = Router();

profileRoutes.use(requireAuth);
profileRoutes.post("/onboarding", submitOnboarding);
profileRoutes.get("/me", getMyProfile);
profileRoutes.get("/:studentId/dashboard", getDashboardData);
profileRoutes.get("/:studentId", getStudentProfile);
