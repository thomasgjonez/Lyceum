import type { Request, Response } from "express";

import type { ApiErrorResponse } from "../types/api.js";

export function notFoundHandler(_req: Request, res: Response): void {
  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "Route not found."
    },
    meta: {
      timestamp: new Date().toISOString()
    }
  };

  res.status(404).json(payload);
}
