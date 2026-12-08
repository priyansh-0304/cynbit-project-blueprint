import { NextResponse } from "next/server";
import { z } from "zod";
import { generateBlueprint } from "@/lib/engine";
import { blueprintSubmissionSchema } from "@/lib/schema";
import { createLead, listLeads } from "@/lib/store";

/**
 * POST /api/blueprint — validate, score and store a qualified lead.
 * Returns the stored record including its generated blueprint + reference.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = blueprintSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fix the highlighted fields.", issues: z.treeifyError(parsed.error) },
      { status: 422 },
    );
  }

  // Honeypot tripped -> pretend success, store nothing.
  if (parsed.data.website) {
    return NextResponse.json({ reference: "CYB-RECEIVED", blueprint: null }, { status: 201 });
  }

  const blueprint = generateBlueprint(parsed.data);
  const lead = await createLead(parsed.data, blueprint);
  return NextResponse.json(lead, { status: 201 });
}

/**
 * GET /api/blueprint — list leads for the demo admin view.
 * If ADMIN_KEY is set, requests must send it as the `x-admin-key` header.
 */
export async function GET(request: Request) {
  const adminKey = process.env.ADMIN_KEY;
  if (adminKey && request.headers.get("x-admin-key") !== adminKey) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const leads = await listLeads();
  return NextResponse.json({ leads, storage: process.env.DATABASE_URL?.startsWith("postgres") ? "postgres" : "demo-file" });
}
