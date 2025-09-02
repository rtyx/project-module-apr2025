import { NextRequest } from 'next/server';
import { createArtworkContext, handleRAGRequest } from '../../base-handler';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string; lang: string }> }
) {
  const { id, lang } = await ctx.params;
  const context = await createArtworkContext(id, lang);
  return handleRAGRequest(req, context);
}
