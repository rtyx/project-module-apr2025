import { NextRequest, NextResponse } from 'next/server';
import { getKeywords } from '@/app/lib/keywords';
import type { Keyword } from '@/app/lib/types';

export async function GET(request: NextRequest) {
  try {
    const keywords = await getKeywords();
    
    const response = NextResponse.json(keywords);
    
    // Add caching headers since keywords rarely change
    response.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=7200'); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `keywords-${Date.now()}`);
    
    return response;
  } catch (error) {
    console.error('Error fetching keywords:', error);
    return NextResponse.json(
      { error: 'Failed to fetch keywords' },
      { status: 500 }
    );
  }
} 