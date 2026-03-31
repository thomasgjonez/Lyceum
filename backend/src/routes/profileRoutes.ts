import { Router } from "express";

import { submitOnboarding } from "../controllers/profileController.js";

export const profileRoutes = Router();

profileRoutes.post("/onboarding", submitOnboarding);

