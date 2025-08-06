import { NextRequest, NextResponse } from 'next/server';
import { getKeywords } from '@/app/lib/keywords';
import type { Keyword } from '@/app/lib/types';

export async function GET(request: NextRequest) {
  try {
    const keywords = await getKeywords();
    return NextResponse.json({ keywords: keywords.map((k: Keyword) => k.name) });
  } catch (error) {
    console.error('Error fetching keywords:', error);
    return NextResponse.json(
      { error: 'Failed to fetch keywords' },
      { status: 500 }
    );
  }
} 