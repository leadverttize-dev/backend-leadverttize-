import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { env } from "../config/env.js";
import type {
  DemoRequestRecord,
  DemoRequestStatus,
  PilotUpdateSubscriber,
  StoreSchema,
} from "../types/landing.js";

const DEFAULT_STORE: StoreSchema = {
  demoRequests: [],
  pilotSubscribers: [],
};

/**
 * File-backed repository with atomic writes.
 * Abstracted so engineers can swap in PostgreSQL / Prisma later
 * without changing any Express routes or controller logic.
 */
class LandingStoreRepository {
  private readonly storePath: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(dataDir: string) {
    this.storePath = path.resolve(process.cwd(), dataDir, "landing-store.json");
  }

  private async ensureStore(): Promise<void> {
    const dir = path.dirname(this.storePath);
    await fs.mkdir(dir, { recursive: true });
    try {
      await fs.access(this.storePath);
    } catch {
      await fs.writeFile(this.storePath, JSON.stringify(DEFAULT_STORE, null, 2), "utf8");
    }
  }

  private async readStore(): Promise<StoreSchema> {
    await this.ensureStore();
    const raw = await fs.readFile(this.storePath, "utf8");
    try {
      const parsed = JSON.parse(raw) as Partial<StoreSchema>;
      return {
        demoRequests: Array.isArray(parsed.demoRequests) ? parsed.demoRequests : [],
        pilotSubscribers: Array.isArray(parsed.pilotSubscribers) ? parsed.pilotSubscribers : [],
      };
    } catch {
      return { ...DEFAULT_STORE };
    }
  }

  private async writeStore(data: StoreSchema): Promise<void> {
    const tmpPath = `${this.storePath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmpPath, this.storePath);
  }

  private runSerialized<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.writeQueue.then(fn, fn);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  async createDemoRequest(
    payload: Omit<DemoRequestRecord, "id" | "referenceCode" | "status" | "createdAt" | "updatedAt">
  ): Promise<{ record: DemoRequestRecord; isRecentDuplicate: boolean }> {
    return this.runSerialized(async () => {
      const store = await this.readStore();
      const now = new Date();
      const tenMinutesAgo = now.getTime() - 10 * 60 * 1000;

      // Prevent accidental double-submits within 10 minutes for the same email & company
      const existingRecent = store.demoRequests.find(
        (item) =>
          item.email === payload.email &&
          item.companyName.toLowerCase() === payload.companyName.toLowerCase() &&
          new Date(item.createdAt).getTime() >= tenMinutesAgo
      );

      if (existingRecent) {
        return { record: existingRecent, isRecentDuplicate: true };
      }

      const referenceCode = `LDV-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      const record: DemoRequestRecord = {
        ...payload,
        id: crypto.randomUUID(),
        referenceCode,
        status: "new",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };

      store.demoRequests.unshift(record);
      await this.writeStore(store);
      return { record, isRecentDuplicate: false };
    });
  }

  async listDemoRequests(options?: {
    status?: DemoRequestStatus;
    limit?: number;
    offset?: number;
  }): Promise<{ items: DemoRequestRecord[]; total: number }> {
    const store = await this.readStore();
    const filtered = options?.status
      ? store.demoRequests.filter((r) => r.status === options.status)
      : store.demoRequests;

    const offset = Math.max(0, options?.offset ?? 0);
    const limit = Math.min(100, Math.max(1, options?.limit ?? 25));

    return {
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
    };
  }

  async updateDemoStatus(id: string, status: DemoRequestStatus): Promise<DemoRequestRecord | null> {
    return this.runSerialized(async () => {
      const store = await this.readStore();
      const target = store.demoRequests.find((r) => r.id === id);
      if (!target) return null;

      target.status = status;
      target.updatedAt = new Date().toISOString();
      await this.writeStore(store);
      return target;
    });
  }

  async upsertPilotSubscriber(
    email: string,
    market: PilotUpdateSubscriber["market"]
  ): Promise<{ subscriber: PilotUpdateSubscriber; alreadySubscribed: boolean }> {
    return this.runSerialized(async () => {
      const store = await this.readStore();
      const existing = store.pilotSubscribers.find((s) => s.email === email);
      if (existing) {
        return { subscriber: existing, alreadySubscribed: true };
      }

      const now = new Date().toISOString();
      const subscriber: PilotUpdateSubscriber = {
        id: crypto.randomUUID(),
        email,
        market,
        consentAcceptedAt: now,
        createdAt: now,
      };
      store.pilotSubscribers.unshift(subscriber);
      await this.writeStore(store);
      return { subscriber, alreadySubscribed: false };
    });
  }

  async getStats(): Promise<{ totalDemoRequests: number; totalPilotSubscribers: number }> {
    const store = await this.readStore();
    return {
      totalDemoRequests: store.demoRequests.length,
      totalPilotSubscribers: store.pilotSubscribers.length,
    };
  }
}

export const landingStore = new LandingStoreRepository(env.dataDir);
