import type { NextFunction, Request, Response } from "express";

import { authService } from "../services/authService.js";
import type { LoginRequestBody, SignupRequestBody } from "../types/api.js";
import { sendSuccess } from "../utils/http.js";
import { validateLoginRequestBody, validateSignupRequestBody } from "../utils/validation.js";

export async function registerStudent(
  req: Request<unknown, unknown, SignupRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await authService.signup(validateSignupRequestBody(req.body));
    sendSuccess(res, 201, payload);
  } catch (error) {
    next(error);
  }
}

export async function loginStudent(
  req: Request<unknown, unknown, LoginRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await authService.login(validateLoginRequestBody(req.body));
    sendSuccess(res, 200, payload);
  } catch (error) {
    next(error);
  }
}

export async function getCurrentStudent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await authService.getCurrentUser(req.auth!.userId);
    sendSuccess(res, 200, payload);
  } catch (error) {
    next(error);
  }
}
