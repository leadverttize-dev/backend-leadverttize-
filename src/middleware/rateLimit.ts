import rateLimit from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many requests. Please wait a few minutes before trying again.",
    },
  },
});

export const formSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: "SUBMISSION_RATE_LIMITED",
      message: "Too many submissions from this connection. Please try again shortly.",
    },
  },
});

// Separate budget for the landing assistant so chatting never consumes
// the visitor's demo-request / pilot-update submission allowance.
export const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 40,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: "CHAT_RATE_LIMITED",
      message: "You're sending messages quickly. Please wait a moment and try again.",
    },
  },
});
