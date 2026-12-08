import { z } from "zod";

export const SERVICES = ["ai-automation", "software", "cloud", "seo"] as const;
export const GOALS = ["automate", "launch", "scale", "leads"] as const;
export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "200+"] as const;
export const BUDGETS = ["under-50k", "50k-2L", "2L-5L", "5L+"] as const;
export const TIMELINES = ["urgent", "standard", "flexible"] as const;

export type Service = (typeof SERVICES)[number];
export type Goal = (typeof GOALS)[number];
export type CompanySize = (typeof COMPANY_SIZES)[number];
export type Budget = (typeof BUDGETS)[number];
export type Timeline = (typeof TIMELINES)[number];

export const SERVICE_LABELS: Record<Service, string> = {
  "ai-automation": "AI Automation & Agents",
  software: "Custom Software Development",
  cloud: "Cloud Infrastructure",
  seo: "Technical SEO & Growth",
};

export const GOAL_LABELS: Record<Goal, string> = {
  automate: "Automate repeated operations",
  launch: "Launch a new product / platform",
  scale: "Scale or modernise an existing system",
  leads: "Generate more qualified leads",
};

export const BUDGET_LABELS: Record<Budget, string> = {
  "under-50k": "Under ₹50k",
  "50k-2L": "₹50k – ₹2L",
  "2L-5L": "₹2L – ₹5L",
  "5L+": "₹5L+",
};

export const TIMELINE_LABELS: Record<Timeline, string> = {
  urgent: "Urgent — under 4 weeks",
  standard: "Standard — 6 to 10 weeks",
  flexible: "Flexible — 3+ months",
};

/** Full submission — validated identically on client and server. */
export const blueprintSubmissionSchema = z.object({
  service: z.enum(SERVICES),
  goal: z.enum(GOALS),
  companySize: z.enum(COMPANY_SIZES),
  budget: z.enum(BUDGETS),
  timeline: z.enum(TIMELINES),
  details: z
    .string()
    .trim()
    .min(20, "Tell us a little more (at least 20 characters).")
    .max(2000, "Please keep this under 2000 characters."),
  name: z.string().trim().min(2, "Please enter your full name.").max(80),
  email: z.string().trim().email("Please enter a valid email address.").max(120),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  industry: z.string().trim().max(80).optional().or(z.literal("")),
  /** Honeypot — real users never see/fill this field. */
  website: z.string().max(0).optional(),
});

export type BlueprintSubmission = z.infer<typeof blueprintSubmissionSchema>;

/** Per-step schemas so the wizard can validate one step at a time. */
export const stepSchemas = [
  blueprintSubmissionSchema.pick({ service: true, goal: true }),
  blueprintSubmissionSchema.pick({ companySize: true, budget: true, timeline: true }),
  blueprintSubmissionSchema.pick({
    details: true,
    name: true,
    email: true,
    company: true,
    industry: true,
  }),
];

export function isService(value: string | undefined): value is Service {
  return !!value && (SERVICES as readonly string[]).includes(value);
}
