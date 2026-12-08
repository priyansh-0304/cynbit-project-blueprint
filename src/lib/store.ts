import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Blueprint } from "./engine";
import type { BlueprintSubmission } from "./schema";

/**
 * Lead persistence.
 *
 * Production path: PostgreSQL via Prisma 7 (@prisma/adapter-pg) when
 * DATABASE_URL is a postgres URL. Demo/fallback path: JSON file under
 * data/ locally, in-memory store on serverless — so the deployed demo
 * never fails just because a database has not been provisioned yet.
 */

export interface LeadRecord {
  reference: string;
  name: string;
  email: string;
  company?: string;
  industry?: string;
  service: string;
  goal: string;
  companySize: string;
  budget: string;
  timeline: string;
  details: string;
  blueprint: Blueprint;
  createdAt: string;
}

type NewLead = Omit<LeadRecord, "reference" | "createdAt"> & { reference: string };

function makeReference(): string {
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
  return `CYB-${suffix}`;
}

// ---------- Fallback store (file locally, memory on serverless) ----------

declare global {
  var __cynbitLeads: LeadRecord[] | undefined;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "leads.json");

function loadFallback(): LeadRecord[] {
  if (globalThis.__cynbitLeads) return globalThis.__cynbitLeads;
  let loaded: LeadRecord[] = [];
  try {
    if (existsSync(DATA_FILE)) {
      loaded = JSON.parse(readFileSync(DATA_FILE, "utf8")) as LeadRecord[];
    }
  } catch {
    loaded = [];
  }
  globalThis.__cynbitLeads = loaded;
  return loaded;
}

function saveFallback(leads: LeadRecord[]) {
  globalThis.__cynbitLeads = leads;
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(DATA_FILE, JSON.stringify(leads, null, 2), "utf8");
  } catch {
    // Read-only filesystem (serverless) — in-memory copy above still works.
  }
}

// ---------- Prisma store (lazy, only when DATABASE_URL is postgres) ----------

type PrismaClientLike = {
  lead: {
    create: (args: unknown) => Promise<Record<string, unknown>>;
    findUnique: (args: unknown) => Promise<Record<string, unknown> | null>;
    findMany: (args: unknown) => Promise<Array<Record<string, unknown>>>;
  };
};

let prismaPromise: Promise<PrismaClientLike> | null = null;

async function getPrisma(): Promise<PrismaClientLike | null> {
  const url = process.env.DATABASE_URL ?? "";
  if (!url.startsWith("postgres")) return null;
  prismaPromise ??= (async () => {
    const [{ PrismaClient }, { PrismaPg }, { Pool }] = await Promise.all([
      import("@prisma/client"),
      import("@prisma/adapter-pg"),
      import("pg"),
    ]);
    const pool = new Pool({ connectionString: url });
    const adapter = new PrismaPg(pool);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return new (PrismaClient as any)({ adapter }) as PrismaClientLike;
  })();
  return prismaPromise;
}

function toRecord(row: Record<string, unknown>): LeadRecord {
  return {
    reference: String(row.reference),
    name: String(row.name),
    email: String(row.email),
    company: (row.company as string | null) ?? undefined,
    industry: (row.industry as string | null) ?? undefined,
    service: String(row.service),
    goal: String(row.goal),
    companySize: String(row.companySize),
    budget: String(row.budget),
    timeline: String(row.timeline),
    details: String(row.details),
    blueprint: row.blueprint as Blueprint,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
  };
}

// ---------- Public API ----------

export async function createLead(input: Omit<BlueprintSubmission, "website">, blueprint: Blueprint): Promise<LeadRecord> {
  const lead: NewLead = {
    reference: makeReference(),
    name: input.name,
    email: input.email,
    company: input.company || undefined,
    industry: input.industry || undefined,
    service: input.service,
    goal: input.goal,
    companySize: input.companySize,
    budget: input.budget,
    timeline: input.timeline,
    details: input.details,
    blueprint,
  };

  try {
    const prisma = await getPrisma();
    if (prisma) {
      const row = await prisma.lead.create({
        data: { ...lead, blueprint: blueprint as unknown as object },
      });
      return toRecord(row);
    }
  } catch (err) {
    console.error("[store] Prisma create failed, falling back:", err);
  }

  const record: LeadRecord = { ...lead, createdAt: new Date().toISOString() };
  const leads = loadFallback();
  leads.push(record);
  saveFallback(leads);
  return record;
}

export async function getLead(reference: string): Promise<LeadRecord | null> {
  try {
    const prisma = await getPrisma();
    if (prisma) {
      const row = await prisma.lead.findUnique({ where: { reference } });
      if (row) return toRecord(row);
    }
  } catch (err) {
    console.error("[store] Prisma lookup failed, falling back:", err);
  }
  return loadFallback().find((l) => l.reference === reference) ?? null;
}

export async function listLeads(): Promise<LeadRecord[]> {
  try {
    const prisma = await getPrisma();
    if (prisma) {
      const rows = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
      if (rows.length) return rows.map(toRecord);
    }
  } catch (err) {
    console.error("[store] Prisma list failed, falling back:", err);
  }
  return [...loadFallback()].reverse();
}
