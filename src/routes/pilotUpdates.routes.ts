import { Router } from "express";
import { formSubmissionLimiter } from "../middleware/rateLimit.js";
import { landingStore } from "../repositories/store.repository.js";
import { pilotUpdateSchema } from "../validators/landing.validator.js";

const router = Router();

/**
 * POST /api/v1/pilot-updates
 * Subscribe to Leadvertize pilot rollout updates with consent logging.
 */
router.post("/", formSubmissionLimiter, async (req, res, next) => {
  try {
    const parsed = pilotUpdateSchema.parse(req.body);
    const { subscriber, alreadySubscribed } = await landingStore.upsertPilotSubscriber(
      parsed.email,
      parsed.market
    );

    res.status(alreadySubscribed ? 200 : 201).json({
      ok: true,
      alreadySubscribed,
      message: alreadySubscribed
        ? "You are already on the Leadvertize pilot updates list."
        : "Thanks — you'll receive pilot launch updates as we roll out.",
      data: {
        id: subscriber.id,
        email: subscriber.email,
        market: subscriber.market,
        createdAt: subscriber.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
