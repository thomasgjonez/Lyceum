import { Router } from "express";

import { getStudentProfile, submitOnboarding } from "../controllers/profileController.js";

export const profileRoutes = Router();

profileRoutes.post("/onboarding", submitOnboarding);
profileRoutes.get("/:studentId", getStudentProfile);
