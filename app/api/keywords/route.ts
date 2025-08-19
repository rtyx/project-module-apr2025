import { NextRequest, NextResponse } from 'next/server';
import type { Keyword } from '@/app/lib/types';

export async function GET(request: NextRequest) {
  try {
    // TODO: Replace with Zetcom API call
    // For now, return empty array until Zetcom integration is implemented
    const keywords = { data: [] };
    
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