import { NextResponse } from "next/server";
import { getLead } from "@/lib/store";

/** GET /api/blueprint/[ref] — fetch one stored blueprint by reference. */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/blueprint/[ref]">,
) {
  const { ref } = await ctx.params;
  const lead = await getLead(ref);
  if (!lead) {
    return NextResponse.json({ error: "Blueprint not found." }, { status: 404 });
  }
  return NextResponse.json(lead);
}
