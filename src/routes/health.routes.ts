import { Router } from "express";
import { landingStore } from "../repositories/store.repository.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const stats = await landingStore.getStats();
    res.status(200).json({
      ok: true,
      service: "leadvertize-backend",
      status: "healthy",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      metrics: stats,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
