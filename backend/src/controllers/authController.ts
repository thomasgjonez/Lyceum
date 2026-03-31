import type { Request, Response } from "express";

export async function registerStudent(_req: Request, res: Response): Promise<void> {
  res.status(501).json({
    error: "Authentication is not implemented yet.",
    message: "Use this controller as the future entry point for signup and login flows."
  });
}

