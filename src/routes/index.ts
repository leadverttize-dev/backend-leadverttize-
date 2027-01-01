import { Router } from "express";
import demoRoutes from "./demo.routes.js";
import healthRoutes from "./health.routes.js";
import landingRoutes from "./landing.routes.js";
import pilotUpdatesRoutes from "./pilotUpdates.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/landing", landingRoutes);
router.use("/demo-requests", demoRoutes);
router.use("/pilot-updates", pilotUpdatesRoutes);

export default router;
