import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { requestLogger } from "./middleware/requestLogger.js";
import apiV1Routes from "./routes/index.js";

export const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);

  // Security headers
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow server-to-server / curl / same-origin requests with no Origin header
        if (!origin) return callback(null, true);
        if (env.corsOrigins.includes(origin) || env.corsOrigins.includes("*")) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS`));
      },
      credentials: true,
    })
  );

  // Body parsing with sane size limit
  app.use(express.json({ limit: "64kb" }));

  // Structured logging & request IDs
  app.use(requestLogger);

  // Global API rate limit
  app.use("/api", apiLimiter);

  // Root banner
  app.get("/", (_req, res) => {
    res.status(200).json({
      ok: true,
      service: "Leadvertize Backend API",
      version: "1.0.0",
      docs: {
        health: "/api/v1/health",
        landingConfig: "/api/v1/landing/config",
        demoRequests: "/api/v1/demo-requests",
        pilotUpdates: "/api/v1/pilot-updates",
      },
    });
  });

  // Versioned API routes (easy for team members to extend with auth, leads, campaigns, etc.)
  app.use("/api/v1", apiV1Routes);

  // 404 & Error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
