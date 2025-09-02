import { NextRequest } from 'next/server';
import { createPersonContext, handleRAGRequest } from '../../base-handler';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string; lang: string }> }
) {
  const { id, lang } = await ctx.params;
  const context = await createPersonContext(id, lang);
  return handleRAGRequest(req, context);
}
