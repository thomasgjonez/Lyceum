import { Router } from "express";

import {
  createSession,
  getSession,
  listSessions,
  postChatMessage
} from "../controllers/chatController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

export const chatRoutes = Router();

chatRoutes.use(requireAuth);
chatRoutes.post("/", postChatMessage);
chatRoutes.post("/sessions", createSession);
chatRoutes.get("/sessions", listSessions);
chatRoutes.get("/sessions/:sessionId", getSession);
