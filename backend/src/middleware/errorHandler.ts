import type { NextFunction, Request, Response } from "express";

import type { ApiErrorResponse } from "../types/api.js";
import { AppError } from "../utils/errors.js";
import { logger } from "../utils/logger.js";

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isKnownError = error instanceof AppError;

  logger.error(isKnownError ? "application error" : "unhandled application error", {
    method: req.method,
    path: req.originalUrl,
    statusCode: isKnownError ? error.statusCode : 500,
    code: isKnownError ? error.code : "INTERNAL_SERVER_ERROR",
    message: error instanceof Error ? error.message : "Unexpected error",
    details: isKnownError ? error.details : undefined,
    stack: error instanceof Error ? error.stack : undefined
  });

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
