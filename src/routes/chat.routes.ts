import { Router } from "express";
import { z } from "zod";
import { chatLimiter } from "../middleware/rateLimit.js";

const router = Router();

const chatMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please enter a message.")
    .max(500, "Message must be 500 characters or fewer."),
});

interface ChatAnswer {
  reply: string;
  suggestDemo: boolean;
  quickReplies: string[];
}

/**
 * Guardrailed knowledge responder grounded strictly in approved Leadvertize PRD facts.
 * Never invents pricing guarantees, ROI promises, or unapproved claims.
 */
function buildApprovedReply(raw: string): ChatAnswer {
  const q = raw.toLowerCase();

  if (/\b(demo|demos|book|booking|call|calls|meeting|meetings|schedule|walkthrough|talk)\b/.test(q)) {
    return {
      reply:
        "You can book a 20-minute walkthrough directly on this page — pick your market and preferred timezone in the Book a Demo section, or email muradbutt256@gmail.com.",
      suggestDemo: true,
      quickReplies: [
        "How does lead reactivation work?",
        "Is the Dubai pilot open?",
      ],
    };
  }

  if (/\b(price|prices|pricing|cost|costs|plan|plans|fee|fees|subscription|subscriptions)\b|\$/.test(q)) {
    return {
      reply:
        "Subscription plans are currently being validated with our Dubai pilot agencies, with assisted onboarding and implementation tailored to your database size. We confirm exact terms during your demo walkthrough.",
      suggestDemo: true,
      quickReplies: [
        "Is the Dubai pilot open?",
        "How does AI human takeover work?",
      ],
    };
  }

  if (/\b(dubai|uae|pilot|uk|united kingdom|pakistan|market|markets|region|country|where)\b/.test(q)) {
    return {
      reply:
        "Yes — Leadvertize is launching first with real estate agencies and property developers in Dubai, UAE, with planned expansion into the United Kingdom and Pakistan next.",
      suggestDemo: true,
      quickReplies: [
        "How does lead reactivation work?",
        "How does AI human takeover work?",
      ],
    };
  }

  if (/\b(reactivate|reactivation|reactivating|dormant|cold|csv|crm|import|database|databases|spreadsheet|spreadsheets)\b/.test(q)) {
    return {
      reply:
        "Leadvertize imports past enquiries from your CRM or CSV spreadsheets, deduplicates records, verifies consent eligibility, and drafts personalised follow-ups that your team approves before sending.",
      suggestDemo: false,
      quickReplies: [
        "How does AI human takeover work?",
        "What are the 5 AI engines?",
        "Book a live demo",
      ],
    };
  }

  if (
    !/\bengines?\b/.test(q) &&
    /\b(guardrail|guardrails|human|takeover|safe|safety|hallucinate|hallucination|consent|opt-out|opt out|privacy|trust|ai)\b/.test(
      q
    )
  ) {
    return {
      reply:
        "Your team stays in full control: outbound campaigns require human approval before launch, AI replies strictly from your approved property knowledge (never inventing prices or yields), opt-outs pause automation immediately, and advisors can take over any conversation in one click.",
      suggestDemo: false,
      quickReplies: [
        "How does lead reactivation work?",
        "Is the Dubai pilot open?",
        "Book a live demo",
      ],
    };
  }

  if (/\b(engine|engines|platform|feature|features|workflow|workflows)\b/.test(q)) {
    return {
      reply:
        "Leadvertize connects five engines in one workflow: Lead Reactivation, Authority & Content, Prospecting & Outreach, AI Sales Agent, and Revenue Operations reporting — turning cold CRM enquiries into calendar-booked advisor calls.",
      suggestDemo: false,
      quickReplies: [
        "How does AI human takeover work?",
        "Is the Dubai pilot open?",
        "Book a live demo",
      ],
    };
  }

  if (/\b(founder|murad|who|team|experience|about)\b/.test(q)) {
    return {
      reply:
        "Leadvertize was founded by Murad Butt, drawing on 8 years of marketing and Revenue Operations experience working hands-on with 50 real estate companies across the UAE, UK, and Pakistan.",
      suggestDemo: false,
      quickReplies: [
        "How does lead reactivation work?",
        "Book a live demo",
      ],
    };
  }

  return {
    reply:
      "Leadvertize helps real estate agencies and property developers reactivate dormant CRM leads, qualify buyers using approved knowledge, and book confirmed advisor meetings. Would you like to explore how reactivation works or schedule a quick walkthrough?",
    suggestDemo: true,
    quickReplies: [
      "How does lead reactivation work?",
      "How does AI human takeover work?",
      "Is the Dubai pilot open?",
    ],
  };
}

/**
 * POST /api/v1/chat
 * Guardrailed landing page assistant powered by approved Leadvertize knowledge.
 */
router.post("/", chatLimiter, (req, res, next) => {
  try {
    const { message } = chatMessageSchema.parse(req.body);
    const answer = buildApprovedReply(message);

    res.status(200).json({
      ok: true,
      data: {
        reply: answer.reply,
        suggestDemo: answer.suggestDemo,
        quickReplies: answer.quickReplies,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
