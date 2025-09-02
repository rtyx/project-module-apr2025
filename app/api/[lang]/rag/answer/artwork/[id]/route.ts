import { NextRequest } from 'next/server';
import { createArtworkContext, handleRAGRequest } from '../../base-handler';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const context = await createArtworkContext(id);
  return handleRAGRequest(req, context);
}
