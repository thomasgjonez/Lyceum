import type { NextFunction, Request, Response } from "express";

import { orchestratorService } from "../services/orchestratorService.js";
import { sessionService } from "../services/sessionService.js";
import type { ChatRequestBody, CreateSessionRequestBody } from "../types/api.js";
import { sendSuccess } from "../utils/http.js";
import {
  assertValidChatResponseData,
  validateChatRequestBody,
  validateCreateSessionRequestBody,
  validateSessionIdParam,
  validateStudentIdParam
} from "../utils/validation.js";

export async function postChatMessage(
  req: Request<unknown, unknown, ChatRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await orchestratorService.handleChatTurn(
      req.auth!.userId,
      validateChatRequestBody(req.body)
    );

    sendSuccess(res, 200, assertValidChatResponseData(payload));
  } catch (error) {
    next(error);
  }
}

export async function createSession(
  req: Request<unknown, unknown, CreateSessionRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await sessionService.createSession(
      req.auth!.userId,
      validateCreateSessionRequestBody(req.body)
    );
    sendSuccess(res, 201, payload);
  } catch (error) {
    next(error);
  }
}

export async function getSession(
  req: Request<{ sessionId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await sessionService.getSession(req.auth!.userId, validateSessionIdParam(req.params.sessionId));
    sendSuccess(res, 200, payload);
  } catch (error) {
    next(error);
  }
}

export async function listSessions(
  req: Request<unknown, unknown, unknown, { studentId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await sessionService.listSessions(
      req.auth!.userId,
      validateStudentIdParam(req.query.studentId)
    );
    sendSuccess(res, 200, payload);
  } catch (error) {
    next(error);
  }
}
