import { Router } from "express";

const router = Router();

/**
 * GET /api/v1/landing/config
 * Public landing page configuration (pilot availability, demo time slots, markets).
 */
router.get("/config", (_req, res) => {
  res.status(200).json({
    ok: true,
    data: {
      brand: "Leadvertize",
      tagline: "Turn Missed Opportunities Into Revenue.",
      contactEmail: "muradbutt256@gmail.com",
      pilot: {
        activeMarket: "Dubai, UAE",
        cohortLabel: "Dubai Real Estate Pilot — Accepting Agencies & Developers",
        upcomingMarkets: ["United Kingdom", "Pakistan"],
      },
      demoSlots: [
        "09:00 – 10:00",
        "11:00 – 12:00",
        "14:00 – 15:00",
        "16:00 – 17:00",
        "18:00 – 19:00",
      ],
      databaseSizes: [
        "Under 1,000 leads",
        "1,000 – 5,000 leads",
        "5,000 – 25,000 leads",
        "25,000+ leads",
      ],
    },
  });
});

export default router;
