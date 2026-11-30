import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getSearchSuggestions } from "@/lib/queries/search";

/** `q`: trimmed, 2–64 characters (SPEC §2: /api/search/suggest). */
const querySchema = z.object({
  q: z.string().trim().min(2, "Type at least 2 characters").max(64, "Keep it under 64 characters"),
});

/** GET /api/search/suggest?q=power → { products (5), categories (3), brands (3) } */
export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse({ q: request.nextUrl.searchParams.get("q") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query", issues: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }
  const suggestions = await getSearchSuggestions(parsed.data.q);
  return NextResponse.json(suggestions, {
    headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
  });
}
