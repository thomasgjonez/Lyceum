import type { NextFunction, Request, Response } from "express";

import type { ApiErrorResponse } from "../types/api.js";
import { AppError } from "../utils/errors.js";

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isKnownError = error instanceof AppError;

  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code: isKnownError ? error.code : "INTERNAL_SERVER_ERROR",
      message: error instanceof Error ? error.message : "Unexpected server error.",
      details: isKnownError ? error.details : undefined
    },
    meta: {
      timestamp: new Date().toISOString()
    }
  };

  res.status(isKnownError ? error.statusCode : 500).json(payload);
}
