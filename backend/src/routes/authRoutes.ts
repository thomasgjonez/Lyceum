import { Router } from "express";

import { getCurrentStudent, loginStudent, registerStudent } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

export const authRoutes = Router();

authRoutes.post("/register", registerStudent);
authRoutes.post("/login", loginStudent);
authRoutes.get("/me", requireAuth, getCurrentStudent);
