import { NextRequest } from 'next/server';
import { createArtworkContext, handleRAGRequest } from '../../base-handler';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string; lang: string }> }
) {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const lang = body?.lang === 'de' || body?.lang === 'en' ? body.lang : 'en';
  const context = await createArtworkContext(id, lang);
  
  // Create a new request with the parsed body to avoid double parsing
  const newReq = new NextRequest(req.url, {
    method: req.method,
    headers: req.headers,
    body: JSON.stringify(body),
  });
  
  return handleRAGRequest(newReq, context);
}
