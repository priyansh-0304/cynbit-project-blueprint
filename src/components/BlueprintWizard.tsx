"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BUDGETS,
  BUDGET_LABELS,
  COMPANY_SIZES,
  GOALS,
  GOAL_LABELS,
  SERVICES,
  SERVICE_LABELS,
  TIMELINES,
  TIMELINE_LABELS,
  stepSchemas,
  type BlueprintSubmission,
  type Service,
} from "@/lib/schema";

const STEP_TITLES = ["Your project", "Company & constraints", "Details & contact", "Review & generate"];
const STEP_HINTS = [
  "Pick the service you are enquiring about — this pre-fills your blueprint.",
  "Budget and timeline only shape the estimate; nothing is charged.",
  "A few sentences help us score complexity honestly. Company is optional.",
  "Check everything, then generate your instant blueprint.",
];

type FormState = {
  service: Service | "";
  goal: BlueprintSubmission["goal"] | "";
  companySize: BlueprintSubmission["companySize"] | "";
  budget: BlueprintSubmission["budget"] | "";
  timeline: BlueprintSubmission["timeline"] | "";
  details: string;
  name: string;
  email: string;
  company: string;
  industry: string;
  website: string;
};

const emptyForm = (service: Service | ""): FormState => ({
  service,
  goal: "",
  companySize: "",
  budget: "",
  timeline: "",
  details: "",
  name: "",
  email: "",
  company: "",
  industry: "",
  website: "",
});

function PillGroup<T extends string>({
  name,
  legend,
  options,
  labels,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: readonly T[];
  labels: Partial<Record<T, string>>;
  value: string;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-[#2f3a3b]">{legend}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={legend}>
        {options.map((opt) => {
          const active = value === opt;
          return (
            <label key={opt} className="cursor-pointer">
              <input
                type="radio"
                name={name}
                value={opt}
                checked={active}
                onChange={() => onChange(opt)}
                className="peer sr-only"
              />
              <span
                className={`inline-block rounded-full border px-4 py-2 text-sm transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-[#006067] ${
                  active
                    ? "border-[#006067] bg-[#e9f4f4] font-semibold text-[#004d53]"
                    : "border-[#aebfbf] bg-white text-[#2f3a3b] hover:border-[#007b83]/60 hover:text-[#006067]"
                }`}
              >
                {labels[opt] ?? opt}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function BlueprintWizard({ initialService }: { initialService: Service | "" }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(() => emptyForm(initialService));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  function validateStep(n: number): boolean {
    // Zod pick() schemas only check that step's fields.
    const parsed = stepSchemas[n].safeParse(form);
    if (parsed.success) {
      setErrors({});
      return true;
    }
    const map: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!map[key]) map[key] = issue.message;
    }
    setErrors(map);
    return false;
  }

  function next() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(3, s + 1));
  }
  function back() {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  }

  async function submit() {
    if (!validateStep(2)) {
      setStep(2);
      return;
    }
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      if (data.reference === "CYB-RECEIVED") {
        router.push("/?submitted=1");
        return;
      }
      router.push(`/success/${data.reference}`);
    } catch {
      setServerError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls =
    "mt-1 w-full rounded-md border border-[#aebfbf] bg-[#eef3f3] px-3 py-2.5 text-[#181c1d] placeholder:text-[#6e797a] focus:border-[#006067]";
  const errCls = "mt-1 text-sm text-red-700";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="font-mono text-xs tracking-widest text-[#986400] uppercase">Guided scoping — replaces the generic contact form</p>
      <h1 ref={headingRef} tabIndex={-1} className="mt-2 text-3xl font-bold tracking-tight outline-none sm:text-4xl">
        Build your project blueprint
      </h1>
      <p className="mt-3 text-[#3e494a]">
        Four short steps. You get an instant, realistic blueprint — recommended approach, timeline
        range and next steps — instead of a blank “we will get back to you” form.
      </p>

      {/* Step progress */}
      <ol className="mt-8 flex flex-wrap gap-2" aria-label="Progress">
        {STEP_TITLES.map((title, i) => (
          <li
            key={title}
            aria-current={i === step ? "step" : undefined}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
              i === step
                ? "border-[#006067] bg-[#e9f4f4] font-semibold text-[#004d53]"
                : i < step
                  ? "border-[#007b83]/60 text-[#007b83]"
                  : "border-[#aebfbf] text-[#3e494a]"
            }`}
          >
            {i + 1}. {title}
          </li>
        ))}
      </ol>

      <div className="mt-6 rounded-2xl border border-[#d3dede] bg-white p-5 sm:p-8" aria-live="polite">
        <h2 tabIndex={-1} ref={step === 0 ? undefined : undefined} className="text-xl font-semibold outline-none">
          {STEP_TITLES[step]}
        </h2>
        <p className="mt-1 text-sm text-[#3e494a]">{STEP_HINTS[step]}</p>

        <div className="mt-6 space-y-6">
          {step === 0 && (
            <>
              <fieldset>
                <legend className="mb-3 text-sm font-medium text-[#2f3a3b]">Which service best fits your project?</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {SERVICES.map((s) => {
                    const active = form.service === s;
                    return (
                      <label key={s} className="cursor-pointer">
                        <input
                          type="radio"
                          name="service"
                          value={s}
                          checked={active}
                          onChange={() => set("service", s)}
                          className="peer sr-only"
                        />
                        <span
                          className={`relative block h-full rounded-xl border p-4 pr-10 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-[#006067] ${
                            active
                              ? "border-[#006067] bg-[#e9f4f4] ring-1 ring-[#006067]"
                              : "border-[#aebfbf] bg-white hover:border-[#007b83]/60"
                          }`}
                        >
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#006067] text-[11px] font-bold text-white"
                            >
                              ✓
                            </span>
                          )}
                          <span className={`font-semibold ${active ? "text-[#004d53]" : ""}`}>{SERVICE_LABELS[s]}</span>
                          <span className="mt-1 block text-sm text-[#3e494a]">
                            {s === "ai-automation" && "Autonomous agents, LLM automation, voice agents"}
                            {s === "software" && "Web & mobile platforms, backend systems, migrations"}
                            {s === "cloud" && "AWS/Azure foundations, zero-trust, 99.9% uptime"}
                            {s === "seo" && "Technical SEO, performance ads, funnel optimisation"}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                {errors.service && <p className={errCls}>{errors.service}</p>}
              </fieldset>

              <div>
                <label htmlFor="goal" className="text-sm font-medium text-[#2f3a3b]">What outcome are you aiming for?</label>
                <div className="relative mt-1 max-w-md">
                  <select
                    id="goal"
                    value={form.goal}
                    onChange={(e) => set("goal", e.target.value as FormState["goal"])}
                    className="w-full appearance-none rounded-md border border-[#aebfbf] bg-[#eef3f3] py-2.5 pr-10 pl-3 text-[#181c1d] focus:border-[#006067]"
                  >
                    <option value="">Select an outcome…</option>
                    {GOALS.map((g) => (
                      <option key={g} value={g}>{GOAL_LABELS[g]}</option>
                    ))}
                  </select>
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#006067]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                  </svg>
                </div>
                {errors.goal && <p className={errCls}>{errors.goal}</p>}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <PillGroup name="companySize" legend="Company size" options={COMPANY_SIZES} labels={{}} value={form.companySize} onChange={(v) => set("companySize", v)} />
              {errors.companySize && <p className={errCls}>{errors.companySize}</p>}
              <PillGroup name="budget" legend="Indicative budget (INR)" options={BUDGETS} labels={BUDGET_LABELS} value={form.budget} onChange={(v) => set("budget", v)} />
              {errors.budget && <p className={errCls}>{errors.budget}</p>}
              <PillGroup name="timeline" legend="Timeline" options={TIMELINES} labels={TIMELINE_LABELS} value={form.timeline} onChange={(v) => set("timeline", v)} />
              {errors.timeline && <p className={errCls}>{errors.timeline}</p>}
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label htmlFor="details" className="text-sm font-medium text-[#2f3a3b]">
                  Describe the project <span className="text-[#3e494a]">(minimum 20 characters)</span>
                </label>
                <textarea
                  id="details"
                  rows={4}
                  value={form.details}
                  onChange={(e) => set("details", e.target.value)}
                  placeholder="e.g. We run a Jaipur-based D2C brand and want an AI agent to handle order-tracking queries on WhatsApp…"
                  className={inputCls}
                  aria-describedby={errors.details ? "details-error" : "details-hint"}
                />
                <p id="details-hint" className="mt-1 text-xs text-[#6e797a]">{form.details.trim().length} / 20 minimum characters</p>
                {errors.details && <p id="details-error" className={errCls}>{errors.details}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="text-sm font-medium text-[#2f3a3b]">Full name *</label>
                  <input id="name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
                  {errors.name && <p className={errCls}>{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="email" className="text-sm font-medium text-[#2f3a3b]">Work email *</label>
                  <input id="email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} />
                  {errors.email && <p className={errCls}>{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="company" className="text-sm font-medium text-[#2f3a3b]">Company <span className="text-[#3e494a]">(optional)</span></label>
                  <input id="company" autoComplete="organization" value={form.company} onChange={(e) => set("company", e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="industry" className="text-sm font-medium text-[#2f3a3b]">Industry <span className="text-[#3e494a]">(optional)</span></label>
                  <input id="industry" value={form.industry} onChange={(e) => set("industry", e.target.value)} placeholder="Retail, EdTech, Healthcare…" className={inputCls} />
                </div>
              </div>

              {/* Honeypot: hidden from users and assistive tech */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  Website
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} />
                </label>
              </div>
            </>
          )}

          {step === 3 && (
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[
                ["Service", form.service ? SERVICE_LABELS[form.service] : "—"],
                ["Goal", form.goal ? GOAL_LABELS[form.goal] : "—"],
                ["Company size", form.companySize || "—"],
                ["Budget", form.budget ? BUDGET_LABELS[form.budget] : "—"],
                ["Timeline", form.timeline ? TIMELINE_LABELS[form.timeline] : "—"],
                ["Name", form.name || "—"],
                ["Email", form.email || "—"],
                ["Company", form.company || "—"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-[#d3dede] bg-[#eef3f3] px-4 py-3">
                  <dt className="text-xs tracking-wide text-[#6e797a] uppercase">{k}</dt>
                  <dd className="mt-0.5 font-medium">{v}</dd>
                </div>
              ))}
              <div className="rounded-lg border border-[#d3dede] bg-[#eef3f3] px-4 py-3 sm:col-span-2">
                <dt className="text-xs tracking-wide text-[#6e797a] uppercase">Project details</dt>
                <dd className="mt-0.5 whitespace-pre-line">{form.details}</dd>
              </div>
            </dl>
          )}
        </div>

        {serverError && (
          <p role="alert" className="mt-6 rounded-md border border-red-400/50 bg-red-50 px-4 py-3 text-sm text-red-800">
            {serverError}
          </p>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={back}
            disabled={step === 0 || submitting}
            className="rounded-md border border-[#aebfbf] px-5 py-2.5 text-sm font-medium text-[#2f3a3b] hover:border-[#007b83]/60 disabled:opacity-40"
          >
            ← Back
          </button>
          {step < 3 ? (
            <button
              type="button"
              onClick={next}
              className="rounded-md bg-[#006067] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#004d53]"
            >
              Continue →
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="rounded-md bg-[#006067] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#004d53] disabled:opacity-60"
            >
              {submitting ? "Generating your blueprint…" : "Generate my blueprint →"}
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-[#6e797a]">
        Demo prototype: submissions are stored for review in the leads inbox. No email is sent automatically.
      </p>
    </div>
  );
}
