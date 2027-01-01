import { Router } from "express";
import { requireAdminKey } from "../middleware/adminAuth.js";
import { AppError } from "../middleware/errorHandler.js";
import { formSubmissionLimiter } from "../middleware/rateLimit.js";
import { landingStore } from "../repositories/store.repository.js";
import type { DemoRequestStatus } from "../types/landing.js";
import {
  createDemoRequestSchema,
  updateDemoStatusSchema,
} from "../validators/landing.validator.js";

const router = Router();

/**
 * POST /api/v1/demo-requests
 * Public endpoint for booking a Leadvertize demo from the landing page.
 */
router.post("/", formSubmissionLimiter, async (req, res, next) => {
  try {
    const parsed = createDemoRequestSchema.parse(req.body);

    const { record, isRecentDuplicate } = await landingStore.createDemoRequest({
      fullName: parsed.fullName,
      email: parsed.email,
      phone: parsed.phone,
      companyName: parsed.companyName,
      companyType: parsed.companyType,
      market: parsed.market,
      planInterest: parsed.planInterest,
      databaseSize: parsed.databaseSize || undefined,
      preferredDate: parsed.preferredDate || undefined,
      preferredTimeSlot: parsed.preferredTimeSlot || undefined,
      timezone: parsed.timezone,
      notes: parsed.notes || undefined,
      consent: {
        accepted: true,
        source: parsed.sourcePage,
        acceptedAt: new Date().toISOString(),
      },
      metadata: {
        userAgent: req.header("user-agent")?.slice(0, 240),
        sourcePage: parsed.sourcePage,
      },
    });

    res.status(isRecentDuplicate ? 200 : 201).json({
      ok: true,
      duplicate: isRecentDuplicate,
      message: isRecentDuplicate
        ? "We already received your demo request a moment ago — our team has your details."
        : "Your demo request has been received. Murad and the Leadvertize team will confirm your session shortly.",
      data: {
        id: record.id,
        referenceCode: record.referenceCode,
        fullName: record.fullName,
        email: record.email,
        companyName: record.companyName,
        planInterest: record.planInterest,
        preferredDate: record.preferredDate ?? null,
        preferredTimeSlot: record.preferredTimeSlot ?? null,
        timezone: record.timezone,
        status: record.status,
        createdAt: record.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/v1/demo-requests
 * Admin-only listing of demo bookings (requires x-admin-api-key header).
 */
router.get("/", requireAdminKey, async (req, res, next) => {
  try {
    const rawStatus = typeof req.query.status === "string" ? req.query.status : undefined;
    const allowedStatuses: DemoRequestStatus[] = [
      "new",
      "contacted",
      "scheduled",
      "completed",
      "archived",
    ];
    const status =
      rawStatus && allowedStatuses.includes(rawStatus as DemoRequestStatus)
        ? (rawStatus as DemoRequestStatus)
        : undefined;

    const limit = req.query.limit ? Number(req.query.limit) : 25;
    const offset = req.query.offset ? Number(req.query.offset) : 0;

    const result = await landingStore.listDemoRequests({ status, limit, offset });

    res.status(200).json({
      ok: true,
      data: result.items,
      pagination: {
        total: result.total,
        limit: Math.min(100, Math.max(1, Number.isFinite(limit) ? limit : 25)),
        offset: Math.max(0, Number.isFinite(offset) ? offset : 0),
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/v1/demo-requests/:id/status
 * Admin-only status update for demo requests.
 */
router.patch("/:id/status", requireAdminKey, async (req, res, next) => {
  try {
    const { status } = updateDemoStatusSchema.parse(req.body);
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError("Demo request ID is required.", 400, "INVALID_ID");
    }

    const updated = await landingStore.updateDemoStatus(id, status);
    if (!updated) {
      throw new AppError("Demo request not found.", 404, "DEMO_REQUEST_NOT_FOUND");
    }

    res.status(200).json({
      ok: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
