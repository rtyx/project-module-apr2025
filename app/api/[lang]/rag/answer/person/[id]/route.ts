import { NextRequest } from 'next/server';
import { createPersonContext, handleRAGRequest } from '../../base-handler';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const context = await createPersonContext(id);
  return handleRAGRequest(req, context);
}
