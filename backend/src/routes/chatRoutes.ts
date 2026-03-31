import { Router } from "express";

import { postChatMessage } from "../controllers/chatController.js";

export const chatRoutes = Router();

chatRoutes.post("/", postChatMessage);

