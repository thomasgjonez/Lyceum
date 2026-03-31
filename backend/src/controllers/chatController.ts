import type { Request, Response, NextFunction } from "express";

import { orchestratorService } from "../services/orchestratorService.js";
import type { ChatRequestBody } from "../types/domain.js";

export async function postChatMessage(
  req: Request<unknown, unknown, ChatRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { studentId, sessionId, message } = req.body;

    if (!studentId || !sessionId || !message?.trim()) {
      res.status(400).json({
        error: "studentId, sessionId, and message are required."
      });
      return;
    }

    const chatResult = await orchestratorService.handleChatTurn({
      studentId,
      sessionId,
      message
    });

    res.status(200).json(chatResult);
  } catch (error) {
    next(error);
  }
}

