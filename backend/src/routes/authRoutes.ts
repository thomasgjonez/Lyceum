import { Router } from "express";

import { registerStudent } from "../controllers/authController.js";

export const authRoutes = Router();

authRoutes.post("/register", registerStudent);
