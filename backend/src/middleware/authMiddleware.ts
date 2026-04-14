import type { NextFunction, Request, Response } from "express";

import { authService } from "../services/authService.js";
import { unauthorized } from "../utils/errors.js";

declare module "express-serve-static-core" {
  interface Request {
    auth?: {
      userId: string;
    };
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authorizationHeader = req.headers.authorization;
    const token = authorizationHeader?.startsWith("Bearer ")
      ? authorizationHeader.slice("Bearer ".length)
      : undefined;

    if (!token) {
      throw unauthorized();
    }

    req.auth = authService.verifyToken(token);
    next();
  } catch (error) {
    next(error);
  }
}
