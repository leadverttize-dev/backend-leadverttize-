import dotenv from "dotenv";

dotenv.config();

const parseOrigins = (raw: string | undefined): string[] => {
  if (!raw) return ["http://localhost:3000", "http://127.0.0.1:3000"];
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  adminApiKey: process.env.ADMIN_API_KEY || "leadvertize-dev-admin-key",
  dataDir: process.env.DATA_DIR || "./data",
} as const;
