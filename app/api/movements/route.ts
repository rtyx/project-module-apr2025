import { NextRequest, NextResponse } from 'next/server';
import { getMovements } from '@/app/lib/movements';

export async function GET(request: NextRequest) {
  try {
    const movements = await getMovements();
    
    const response = NextResponse.json(movements);
    
    // Add caching headers since movements rarely change
    response.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=7200'); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `movements-${Date.now()}`);
    
    return response;
  } catch (error) {
    console.error('Error fetching movements:', error);
    return NextResponse.json(
      { error: 'Failed to fetch movements' },
      { status: 500 }
    );
  }
} 