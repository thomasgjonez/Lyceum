import type { Request, Response, NextFunction } from "express";

import { orchestratorService } from "../services/orchestratorService.js";
import type { ChatRequestBody } from "../types/api.js";
import { sendSuccess } from "../utils/http.js";
import { assertValidChatResponseData, validateChatRequestBody } from "../utils/validation.js";

export async function postChatMessage(
  req: Request<unknown, unknown, ChatRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { studentId, sessionId, message } = validateChatRequestBody(req.body);

    const chatResult = await orchestratorService.handleChatTurn({
      studentId,
      sessionId,
      message
    });

    sendSuccess(res, 200, assertValidChatResponseData(chatResult));
  } catch (error) {
    next(error);
  }
}
