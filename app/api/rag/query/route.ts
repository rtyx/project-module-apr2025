import { NextRequest } from "next/server";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { q = "", k = 8 } = await req.json().catch(() => ({}));
  if (!String(q).trim()) {
    return new Response(JSON.stringify({ error: "Empty query" }), { status: 400 });
  }
  // Placeholder response; real hybrid retrieval added later.
  return Response.json({
    results: [],
    debug: { message: "RAG query endpoint stub", k }
  });
}
