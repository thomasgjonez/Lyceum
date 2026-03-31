import type { Request, Response, NextFunction } from "express";

import { studentProfileModel } from "../models/studentProfileModel.js";
import type { OnboardingRequestBody } from "../types/domain.js";

export async function submitOnboarding(
  req: Request<unknown, unknown, OnboardingRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, email, goals, skillLevel, learningStyle } = req.body;

    if (!name || !goals?.length || !skillLevel || !learningStyle) {
      res.status(400).json({
        error: "name, goals, skillLevel, and learningStyle are required."
      });
      return;
    }

    const profile = studentProfileModel.createOrUpdate({
      name,
      email,
      goals,
      skillLevel,
      learningStyle
    });

    res.status(201).json({
      message: "Onboarding profile saved.",
      data: profile
    });
  } catch (error) {
    next(error);
  }
}

