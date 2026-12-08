"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { LeadRecord } from "@/lib/store";
import { SERVICE_LABELS, type Service } from "@/lib/schema";

export default function BlueprintResult({ reference }: { reference: string }) {
  const [lead, setLead] = useState<LeadRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/blueprint/${encodeURIComponent(reference)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Blueprint not found. It may have been submitted on another instance — try generating a new one.");
        return r.json() as Promise<LeadRecord>;
      })
      .then((data) => !cancelled && setLead(data))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : "Could not load your blueprint."));
    return () => {
      cancelled = true;
    };
  }, [reference]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-bold">Blueprint not found</h1>
        <p role="alert" className="mt-3 text-[#3e494a]">{error}</p>
        <Link href="/blueprint" className="mt-6 inline-block rounded-md bg-[#006067] px-5 py-2.5 font-semibold text-white hover:bg-[#004d53]">
          Create a new blueprint
        </Link>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="text-[#3e494a]" role="status">Loading your blueprint…</p>
      </div>
    );
  }

  const b = lead.blueprint;

  async function copySummary() {
    const text = `${b.summary}\nReference: ${lead!.reference}\nStack: ${b.recommendedStack.join(", ")}\nTimeline: ${b.estimatedWeeks.min}–${b.estimatedWeeks.max} weeks`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="font-mono text-xs tracking-widest text-[#007b83] uppercase">Blueprint generated ✓</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Your {b.serviceLabel} blueprint</h1>
      <p className="mt-3 text-[#3e494a]">{b.summary}</p>
      <p className="mt-2 text-sm text-[#3e494a]">
        Reference <span className="font-mono font-semibold text-[#986400]">{lead.reference}</span> · Prepared for{" "}
        {lead.name}
        {lead.company ? `, ${lead.company}` : ""} · {SERVICE_LABELS[lead.service as Service] ?? lead.service}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        {[
          ["Tier", b.tier],
          ["Priority", b.priority],
          ["Complexity", `${b.complexityScore} / 100`],
          ["Estimated timeline", `${b.estimatedWeeks.min}–${b.estimatedWeeks.max} weeks`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-[#d3dede] bg-white p-4">
            <p className="text-xs tracking-wide text-[#6e797a] uppercase">{k}</p>
            <p className="mt-1 text-lg font-semibold">{v}</p>
          </div>
        ))}
      </div>

      {/* Complexity bar — text + bar, not colour alone */}
      <div className="mt-4 rounded-xl border border-[#d3dede] bg-white p-4">
        <div className="flex justify-between text-sm">
          <span className="text-[#3e494a]">Complexity score</span>
          <span className="font-mono">{b.complexityScore}/100</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#eef3f3]" role="img" aria-label={`Complexity ${b.complexityScore} out of 100`}>
          <div className="h-full rounded-full bg-[#006067]" style={{ width: `${b.complexityScore}%` }} />
        </div>
      </div>

      <section aria-labelledby="stack-heading" className="mt-8 rounded-2xl border border-[#d3dede] bg-white p-5 sm:p-7">
        <h2 id="stack-heading" className="text-xl font-semibold">Recommended approach</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {b.recommendedStack.map((s) => (
            <li key={s} className="rounded-full border border-[#007b83]/40 bg-[#eef3f3] px-3 py-1.5 text-sm text-[#00585f]">{s}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="phases-heading" className="mt-6 rounded-2xl border border-[#d3dede] bg-white p-5 sm:p-7">
        <h2 id="phases-heading" className="text-xl font-semibold">How Cynbit would build it — phased plan</h2>
        <ol className="mt-5 space-y-4">
          {b.phases.map((p, i) => (
            <li key={p.name} className="flex gap-4">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#006067] font-mono text-sm font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="font-medium">
                  {p.name} <span className="ml-2 text-sm font-normal text-[#3e494a]">≈ {p.weeks} week{p.weeks === 1 ? "" : "s"}</span>
                </p>
                <p className="text-sm text-[#3e494a]">{p.deliverables.join(" · ")}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="agenda-heading" className="mt-6 rounded-2xl border border-[#d3dede] bg-white p-5 sm:p-7">
        <h2 id="agenda-heading" className="text-xl font-semibold">Your discovery call agenda</h2>
        <p className="mt-1 text-sm text-[#3e494a]">
          Cynbit promises a response within 24 hours on cynbit.in — in production this blueprint
          would be emailed to you and attached to the lead automatically.
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-[#2f3a3b]">
          {b.discoveryAgenda.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={copySummary} className="rounded-md border border-[#aebfbf] px-5 py-2.5 text-sm font-medium hover:border-[#007b83]/60">
            {copied ? "Copied ✓" : "Copy summary"}
          </button>
          <a href="https://cynbit.in/contact" target="_blank" rel="noreferrer" className="rounded-md bg-[#006067] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004d53]">
            Continue on cynbit.in/contact ↗
          </a>
          <Link href="/blueprint" className="rounded-md border border-[#aebfbf] px-5 py-2.5 text-sm font-medium hover:border-[#007b83]/60">
            Build another blueprint
          </Link>
        </div>
      </section>

      <p className="mt-6 text-xs text-[#6e797a]">
        Estimate generated by deterministic scoping rules (see REPORT.md). Final scope and pricing follow a discovery call.
        Submitted {new Date(lead.createdAt).toLocaleString()}.
      </p>
    </div>
  );
}
