import type { NextFunction, Request, Response } from "express";

import { profileService } from "../services/profileService.js";
import type { OnboardingRequestBody } from "../types/api.js";
import { sendSuccess } from "../utils/http.js";
import {
  assertValidOnboardingResponseData,
  assertValidStudentProfileResponseData,
  validateOnboardingRequestBody,
  validateStudentIdParam
} from "../utils/validation.js";

export async function submitOnboarding(
  req: Request<unknown, unknown, OnboardingRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await profileService.saveProfile(req.auth!.userId, validateOnboardingRequestBody(req.body));
    sendSuccess(res, 201, assertValidOnboardingResponseData(payload));
  } catch (error) {
    next(error);
  }
}

export async function getStudentProfile(
  req: Request<{ studentId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await profileService.getProfile(req.auth!.userId, validateStudentIdParam(req.params.studentId));
    sendSuccess(res, 200, assertValidStudentProfileResponseData(payload));
  } catch (error) {
    next(error);
  }
}

export async function getMyProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await profileService.getMyProfile(req.auth!.userId);
    sendSuccess(res, 200, assertValidStudentProfileResponseData(payload));
  } catch (error) {
    next(error);
  }
}

export async function getDashboardData(
  req: Request<{ studentId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const studentId = validateStudentIdParam(req.params.studentId);
    const payload = await profileService.getDashboard(req.auth!.userId, studentId);
    sendSuccess(res, 200, payload);
  } catch (error) {
    next(error);
  }
}
