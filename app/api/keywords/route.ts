import { NextRequest, NextResponse } from 'next/server';
import { getKeywords } from '@/app/lib/keywords';

export async function GET(request: NextRequest) {
  try {
    const keywords = await getKeywords();
    return NextResponse.json({ keywords: keywords.map((k: any) => k.name) });
  } catch (error) {
    console.error('Error fetching keywords:', error);
    return NextResponse.json(
      { error: 'Failed to fetch keywords' },
      { status: 500 }
    );
  }
} 