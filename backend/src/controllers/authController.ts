import type { Request, Response, NextFunction } from "express";

import { notImplemented } from "../utils/errors.js";

export async function registerStudent(
  _req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  next(
    notImplemented(
      "Authentication is not implemented yet. Use this controller as the future entry point for signup and login flows."
    )
  );
}
