import type { Budget, CompanySize, Goal, Service, Timeline } from "./schema";
import { SERVICE_LABELS } from "./schema";

/**
 * Deterministic blueprint engine.
 *
 * Pure function: same input -> same blueprint. No external AI/API calls,
 * so results are testable, explainable to the client, and free to run.
 */

export interface BlueprintInput {
  service: Service;
  goal: Goal;
  companySize: CompanySize;
  budget: Budget;
  timeline: Timeline;
  details: string;
}

export interface BlueprintPhase {
  name: string;
  weeks: number;
  deliverables: string[];
}

export interface Blueprint {
  service: Service;
  serviceLabel: string;
  tier: "Starter" | "Growth" | "Enterprise";
  priority: "High" | "Medium" | "Standard";
  complexityScore: number; // 1–100
  estimatedWeeks: { min: number; max: number };
  recommendedStack: string[];
  phases: BlueprintPhase[];
  discoveryAgenda: string[];
  summary: string;
}

const BASE_COMPLEXITY: Record<Service, number> = {
  "ai-automation": 35,
  software: 30,
  cloud: 28,
  seo: 20,
};

const SIZE_POINTS: Record<CompanySize, number> = {
  "1-10": 0,
  "11-50": 8,
  "51-200": 16,
  "200+": 24,
};

const BUDGET_POINTS: Record<Budget, number> = {
  "under-50k": 0,
  "50k-2L": 8,
  "2L-5L": 16,
  "5L+": 24,
};

const TIMELINE_POINTS: Record<Timeline, number> = {
  urgent: 12,
  standard: 4,
  flexible: 0,
};

const BASE_WEEKS: Record<Service, number> = {
  "ai-automation": 8,
  software: 10,
  cloud: 8,
  seo: 6,
};

const STACKS: Record<Service, string[]> = {
  "ai-automation": ["LLM agent orchestration", "Workflow automation", "Vector search (Pinecone)", "CRM / SaaS integrations", "Human-in-the-loop review queue"],
  software: ["Next.js + React", "Node / FastAPI APIs", "PostgreSQL + Prisma", "Auth & RBAC", "Docker + CI/CD"],
  cloud: ["AWS / Azure landing zone", "Zero-trust networking", "Infrastructure as Code", "Observability & alerts", "Backup & disaster recovery"],
  seo: ["Technical SEO audit", "Core Web Vitals optimisation", "Structured data", "Content funnel mapping", "Analytics & rank tracking"],
};

const PHASE_NAMES = [
  "Discovery & audit",
  "Strategy & blueprinting",
  "High-fidelity design",
  "Technical implementation",
  "Quality & integrity check",
  "Deployment & evolution",
] as const;

/** Share of total effort per phase — implementation-heavy, mirrors Cynbit's lifecycle. */
const PHASE_WEIGHTS = [0.12, 0.16, 0.28, 0.24, 0.1, 0.1];

const AGENDAS: Record<Service, string[]> = {
  "ai-automation": [
    "Walk through the manual workflow you want to automate, step by step",
    "Identify data sources, documents and tools the agent must connect to",
    "Agree accuracy targets and where a human should stay in the loop",
    "Decide rollout: pilot group, success metrics, then scale",
  ],
  software: [
    "Confirm core user journeys and the must-have features for v1",
    "Review integrations (payments, email, third-party APIs) and data model",
    "Agree roles/permissions and hosting approach",
    "Lock scope, milestones and acceptance criteria for the blueprint",
  ],
  cloud: [
    "Inventory current infrastructure, costs and pain points",
    "Confirm compliance, region and uptime requirements",
    "Map migration sequence with zero/low-downtime options",
    "Agree monitoring, backup and handover/documentation plan",
  ],
  seo: [
    "Share analytics/search-console access for a technical audit",
    "Agree target pages, keywords and conversion goals",
    "Prioritise fixes: crawlability, speed, structured data, content gaps",
    "Set reporting cadence and the 90-day growth target",
  ],
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function generateBlueprint(input: BlueprintInput): Blueprint {
  const detailPoints = clamp(Math.floor(input.details.trim().length / 100), 0, 10);
  const complexityScore = clamp(
    BASE_COMPLEXITY[input.service] +
      SIZE_POINTS[input.companySize] +
      BUDGET_POINTS[input.budget] +
      TIMELINE_POINTS[input.timeline] +
      detailPoints,
    1,
    100,
  );

  const tier = complexityScore >= 70 ? "Enterprise" : complexityScore >= 40 ? "Growth" : "Starter";
  const priority =
    complexityScore >= 70 || (input.timeline === "urgent" && input.budget === "5L+")
      ? "High"
      : complexityScore >= 40
        ? "Medium"
        : "Standard";

  const sizeAdj: Record<CompanySize, number> = { "1-10": -1, "11-50": 0, "51-200": 2, "200+": 4 };
  const budgetAdj: Record<Budget, number> = { "under-50k": 0, "50k-2L": 1, "2L-5L": 2, "5L+": 3 };
  const timelineFactor: Record<Timeline, number> = { urgent: 0.7, standard: 1, flexible: 1.2 };

  const midpoint = Math.max(
    3,
    Math.round((BASE_WEEKS[input.service] + sizeAdj[input.companySize] + budgetAdj[input.budget]) * timelineFactor[input.timeline]),
  );
  const estimatedWeeks = {
    min: Math.max(2, Math.round(midpoint * 0.8)),
    max: Math.max(3, Math.round(midpoint * 1.25)),
  };

  const phases: BlueprintPhase[] = PHASE_NAMES.map((name, i) => ({
    name,
    weeks: Math.max(0, Math.round(midpoint * PHASE_WEIGHTS[i])),
    deliverables: PHASE_DELIVERABLES[i](input.service),
  }));
  // Rounding can leave a phase at 0 weeks for small projects — keep the plan honest.
  for (const phase of phases) {
    if (phase.weeks < 1) phase.weeks = 1;
  }

  return {
    service: input.service,
    serviceLabel: SERVICE_LABELS[input.service],
    tier,
    priority,
    complexityScore,
    estimatedWeeks,
    recommendedStack: STACKS[input.service],
    phases,
    discoveryAgenda: AGENDAS[input.service],
    summary: `${SERVICE_LABELS[input.service]} engagement scoped as a ${tier} blueprint — estimated ${estimatedWeeks.min}–${estimatedWeeks.max} weeks, complexity ${complexityScore}/100.`,
  };
}

const PHASE_DELIVERABLES: Record<number, (service: Service) => string[]> = {
  0: (s) => [`Audit of current workflows and technical debt for ${SERVICE_LABELS[s].toLowerCase()}`],
  1: () => ["Architectural roadmap, scope and success metrics signed off"],
  2: () => ["High-fidelity concepts / clickable prototype for review"],
  3: () => ["Core build in weekly, reviewable increments"],
  4: () => ["Testing, security checks and performance validation"],
  5: () => ["Launch support, handover docs and optimisation backlog"],
};
