import Link from "next/link";
import { SERVICES, SERVICE_LABELS, type Service } from "@/lib/schema";

const SERVICE_BLURBS: Record<Service, string> = {
  "ai-automation": "Autonomous agents, LLM automation, voice agents — the homepage hero service on cynbit.in.",
  software: "Scalable web/mobile platforms, backend systems and legacy migration.",
  cloud: "AWS & Azure foundations engineered for 99.9% uptime and zero-trust security.",
  seo: "Technical SEO and performance marketing engines built for measurable ROI.",
};

const LIFECYCLE = [
  "Discovery & audit",
  "Strategy & blueprinting",
  "High-fidelity design",
  "Technical implementation",
  "Quality & integrity check",
  "Deployment & evolution",
];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#263355] bg-[#0d1526]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="font-mono text-xs tracking-widest text-amber-400 uppercase">
            Prototype for cynbit.in — Full Stack Developer Intern assessment
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Cynbit sells architecture. Its contact form should too.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[#aebad2]">
            Today, every “Inquire” button on cynbit.in/services lands on the same generic form —
            name, email, an optional company, and a blank message box. The visitor gets nothing
            back. This prototype turns that dead end into a <strong className="text-white">guided blueprint</strong>:
            qualified answers in, an instant scoped plan out.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/blueprint" className="rounded-md bg-amber-400 px-6 py-3 font-semibold text-[#0b1120] hover:bg-amber-300">
              Build your blueprint →
            </Link>
            <a href="https://cynbit.in/contact" target="_blank" rel="noreferrer" className="rounded-md border border-[#33477a] px-6 py-3 font-medium hover:border-amber-400/60">
              See the current form ↗
            </a>
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["60 sec", "typical completion time"],
              ["4 steps", "service, constraints, details, review"],
              ["Instant", "tier, timeline and phased plan"],
              ["24h", "Cynbit's promised response window"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl border border-[#263355] bg-[#111a2e] px-4 py-3">
                <dt className="sr-only">{l}</dt>
                <dd className="text-xl font-bold text-amber-300">{v}</dd>
                <dd className="text-sm text-[#94a3c0]">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Problem / solution */}
      <section aria-labelledby="problem-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 id="problem-heading" className="text-3xl font-bold tracking-tight">Before → After</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#33477a] bg-[#0d1526] p-6">
            <h3 className="font-semibold text-red-300">Before — cynbit.in/contact today</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-[#aebad2]">
              <li>Same form for AI agents, cloud migration and SEO enquiries</li>
              <li>No budget, timeline or company-size qualification</li>
              <li>Service context from the “Inquire” click is thrown away</li>
              <li>Visitor receives no confirmation, estimate or next step</li>
              <li>Sales team re-asks everything on the discovery call</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-400/50 bg-[#111a2e] p-6">
            <h3 className="font-semibold text-teal-300">After — this prototype</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-[#aebad2]">
              <li>Service is pre-selected from the clicked “Inquire” card (<span className="font-mono text-amber-300">?service=…</span>)</li>
              <li>Budget, timeline and size qualify the lead before a human replies</li>
              <li>Instant blueprint: tier, complexity, timeline range, stack, phased plan</li>
              <li>Stored via API with a shareable reference (<span className="font-mono text-amber-300">CYB-XXXXXX</span>)</li>
              <li>Discovery call starts from the agenda in the blueprint, not from zero</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Services prefill */}
      <section aria-labelledby="services-heading" className="border-t border-[#263355] bg-[#0d1526]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 id="services-heading" className="text-3xl font-bold tracking-tight">Try it the way a visitor would</h2>
          <p className="mt-3 max-w-2xl text-[#aebad2]">
            Each card below mimics a services-page “Inquire” click carrying its context into the flow.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <Link
                key={s}
                href={`/blueprint?service=${s}`}
                className="group rounded-2xl border border-[#33477a] bg-[#111a2e] p-5 hover:border-amber-400"
              >
                <span className="font-semibold group-hover:text-amber-300">{SERVICE_LABELS[s]}</span>
                <span className="mt-2 block text-sm text-[#94a3c0]">{SERVICE_BLURBS[s]}</span>
                <span className="mt-4 block text-sm font-medium text-amber-300">Start with this service →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Lifecycle + how it works */}
      <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 id="how-heading" className="text-3xl font-bold tracking-tight">Grounded in Cynbit&apos;s own lifecycle</h2>
        <p className="mt-3 max-w-2xl text-[#aebad2]">
          The generated plan distributes effort across the same six phases cynbit.in already
          promises clients — so the estimate feels like Cynbit, because it is structured like Cynbit.
        </p>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LIFECYCLE.map((phase, i) => (
            <li key={phase} className="flex items-center gap-3 rounded-xl border border-[#263355] bg-[#111a2e] px-4 py-3">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 font-mono text-sm font-bold text-[#0b1120]">{i + 1}</span>
              <span className="font-medium">{phase}</span>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-2xl border border-[#263355] bg-[#111a2e] p-6 sm:p-8">
          <h3 className="text-xl font-semibold">Under the hood (full-stack loop)</h3>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-[#0d1526] p-4 font-mono text-xs leading-relaxed text-[#a5d6a7] sm:text-sm">
{`Wizard (client validation, a11y-first)
  → POST /api/blueprint  (server-side Zod validation + honeypot)
  → generateBlueprint()  (deterministic scoring engine, unit-tested)
  → LeadStore            (Postgres/Prisma in prod · file/in-memory demo fallback)
  → /success/CYB-XXXXXX  (shareable blueprint) + /admin leads inbox`}
          </pre>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/blueprint" className="rounded-md bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#0b1120] hover:bg-amber-300">
              Try the full flow
            </Link>
            <Link href="/admin" className="rounded-md border border-[#33477a] px-5 py-2.5 text-sm font-medium hover:border-amber-400/60">
              View leads inbox
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
