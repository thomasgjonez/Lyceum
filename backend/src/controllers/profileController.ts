import type { Request, Response, NextFunction } from "express";

import { studentProfileModel } from "../models/studentProfileModel.js";
import type {
  OnboardingRequestBody,
  StudentProfileResponseData
} from "../types/api.js";
import { notFound } from "../utils/errors.js";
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
    const { name, email, goals, skillLevel, learningStyle } = validateOnboardingRequestBody(req.body);

    const profile = studentProfileModel.createOrUpdate({
      name,
      email,
      goals,
      skillLevel,
      learningStyle
    });

    sendSuccess(
      res,
      201,
      assertValidOnboardingResponseData({
        profile
      })
    );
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
    const studentId = validateStudentIdParam(req.params.studentId);
    const profile = studentProfileModel.getById(studentId);

    if (!profile) {
      throw notFound("Student profile not found.");
    }

    const payload: StudentProfileResponseData = {
      profile
    };

    sendSuccess(res, 200, assertValidStudentProfileResponseData(payload));
  } catch (error) {
    next(error);
  }
}
