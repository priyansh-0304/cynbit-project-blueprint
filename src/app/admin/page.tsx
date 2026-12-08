"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { LeadRecord } from "@/lib/store";
import { BUDGET_LABELS, SERVICE_LABELS, type Budget, type Service } from "@/lib/schema";

export default function AdminPage() {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [storage, setStorage] = useState<string>("…");
  const [error, setError] = useState<string | null>(null);
  const [adminKey, setAdminKey] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (key: string) => {
    try {
      const res = await fetch("/api/blueprint", {
        headers: key ? { "x-admin-key": key } : {},
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load leads.");
      setLeads(data.leads ?? []);
      setStorage(data.storage ?? "unknown");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load leads.");
      setLeads([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/blueprint");
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) throw new Error(data.error ?? "Failed to load leads.");
        setLeads(data.leads ?? []);
        setStorage(data.storage ?? "unknown");
      } catch (e: unknown) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load leads.");
          setLeads([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="font-mono text-xs tracking-widest text-amber-400 uppercase">Demo admin</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Qualified leads inbox</h1>
      <p className="mt-2 max-w-2xl text-[#aebad2]">
        Every blueprint submission lands here already scored and scoped — the value the current
        cynbit.in contact form cannot provide. Storage: <span className="font-mono text-amber-300">{storage}</span>
        {storage === "demo-file" && " (set DATABASE_URL to Postgres in production)"}.
      </p>

      <form
        className="mt-5 flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setLoading(true);
          setError(null);
          load(adminKey);
        }}
      >
        <label htmlFor="admin-key" className="sr-only">Admin key (only if ADMIN_KEY is configured)</label>
        <input
          id="admin-key"
          type="password"
          placeholder="Admin key (if configured)"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
          className="w-full rounded-md border border-[#33477a] bg-[#0d1526] px-3 py-2 text-sm placeholder:text-[#64748f]"
        />
        <button type="submit" className="shrink-0 rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-[#0b1120] hover:bg-amber-300">
          Reload
        </button>
      </form>

      {loading && <p className="mt-8 text-[#94a3c0]" role="status">Loading leads…</p>}
      {error && (
        <p role="alert" className="mt-8 rounded-md border border-red-400/50 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error} — if ADMIN_KEY is set on the server, enter it above.
        </p>
      )}

      {!loading && !error && leads.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-[#33477a] bg-[#111a2e] p-8 text-center">
          <p className="text-[#aebad2]">No leads yet — be the first to generate a blueprint.</p>
          <Link href="/blueprint" className="mt-4 inline-block rounded-md bg-amber-400 px-5 py-2.5 font-semibold text-[#0b1120] hover:bg-amber-300">
            Generate a test blueprint
          </Link>
        </div>
      )}

      {leads.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#263355]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#111a2e] text-[#94a3c0]">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Reference</th>
                <th scope="col" className="px-4 py-3 font-medium">Contact</th>
                <th scope="col" className="px-4 py-3 font-medium">Service</th>
                <th scope="col" className="px-4 py-3 font-medium">Budget</th>
                <th scope="col" className="px-4 py-3 font-medium">Tier / Score</th>
                <th scope="col" className="px-4 py-3 font-medium">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263355] bg-[#0d1526]">
              {leads.map((l) => (
                <tr key={l.reference} className="hover:bg-[#111a2e]">
                  <td className="px-4 py-3">
                    <Link href={`/success/${l.reference}`} className="font-mono font-semibold text-amber-300 hover:underline">
                      {l.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block font-medium">{l.name}</span>
                    <span className="block text-xs text-[#94a3c0]">{l.email}</span>
                  </td>
                  <td className="px-4 py-3">{SERVICE_LABELS[l.service as Service] ?? l.service}</td>
                  <td className="px-4 py-3">{BUDGET_LABELS[l.budget as Budget] ?? l.budget}</td>
                  <td className="px-4 py-3">
                    {l.blueprint.tier} · {l.blueprint.complexityScore}/100
                    <span className="block text-xs text-[#94a3c0]">{l.blueprint.priority} priority</span>
                  </td>
                  <td className="px-4 py-3 text-[#94a3c0]">{new Date(l.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
