import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { AppError } from "./errorHandler.js";

export const requireAdminKey = (req: Request, _res: Response, next: NextFunction): void => {
  const provided = req.header("x-admin-api-key");
  if (!provided) {
    next(new AppError("Missing x-admin-api-key header.", 401, "UNAUTHORIZED"));
    return;
  }

  const expectedBuf = Buffer.from(env.adminApiKey, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    next(new AppError("Invalid admin API key.", 403, "FORBIDDEN"));
    return;
  }

  next();
};
