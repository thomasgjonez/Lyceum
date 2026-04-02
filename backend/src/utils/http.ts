import type { Response } from "express";

import type { ApiSuccessResponse } from "../types/api.js";

export function sendSuccess<T>(res: Response, statusCode: number, data: T): void {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString()
    }
  };

  res.status(statusCode).json(payload);
}
