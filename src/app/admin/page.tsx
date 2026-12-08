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
      <p className="font-mono text-xs tracking-widest text-[#986400] uppercase">Demo admin</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Qualified leads inbox</h1>
      <p className="mt-2 max-w-2xl text-[#3e494a]">
        Every blueprint submission lands here already scored and scoped — the value the current
        cynbit.in contact form cannot provide. Storage: <span className="font-mono text-[#986400]">{storage}</span>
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
          className="w-full rounded-md border border-[#aebfbf] bg-[#eef3f3] px-3 py-2 text-sm placeholder:text-[#6e797a]"
        />
        <button type="submit" className="shrink-0 rounded-md bg-[#006067] px-4 py-2 text-sm font-semibold text-white hover:bg-[#004d53]">
          Reload
        </button>
      </form>

      {loading && <p className="mt-8 text-[#3e494a]" role="status">Loading leads…</p>}
      {error && (
        <p role="alert" className="mt-8 rounded-md border border-red-400/50 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error} — if ADMIN_KEY is set on the server, enter it above.
        </p>
      )}

      {!loading && !error && leads.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-[#aebfbf] bg-white p-8 text-center">
          <p className="text-[#3e494a]">No leads yet — be the first to generate a blueprint.</p>
          <Link href="/blueprint" className="mt-4 inline-block rounded-md bg-[#006067] px-5 py-2.5 font-semibold text-white hover:bg-[#004d53]">
            Generate a test blueprint
          </Link>
        </div>
      )}

      {leads.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#d3dede]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#eef3f3] text-[#3e494a]">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Reference</th>
                <th scope="col" className="px-4 py-3 font-medium">Contact</th>
                <th scope="col" className="px-4 py-3 font-medium">Service</th>
                <th scope="col" className="px-4 py-3 font-medium">Budget</th>
                <th scope="col" className="px-4 py-3 font-medium">Tier / Score</th>
                <th scope="col" className="px-4 py-3 font-medium">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d3dede] bg-white">
              {leads.map((l) => (
                <tr key={l.reference} className="hover:bg-[#eef3f3]">
                  <td className="px-4 py-3">
                    <Link href={`/success/${l.reference}`} className="font-mono font-semibold text-[#986400] hover:underline">
                      {l.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block font-medium">{l.name}</span>
                    <span className="block text-xs text-[#3e494a]">{l.email}</span>
                  </td>
                  <td className="px-4 py-3">{SERVICE_LABELS[l.service as Service] ?? l.service}</td>
                  <td className="px-4 py-3">{BUDGET_LABELS[l.budget as Budget] ?? l.budget}</td>
                  <td className="px-4 py-3">
                    {l.blueprint.tier} · {l.blueprint.complexityScore}/100
                    <span className="block text-xs text-[#3e494a]">{l.blueprint.priority} priority</span>
                  </td>
                  <td className="px-4 py-3 text-[#3e494a]">{new Date(l.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
