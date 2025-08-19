import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // TODO: Replace with Zetcom API call
    // For now, return empty array until Zetcom integration is implemented
    const categories = { data: [] };
    
    const response = NextResponse.json(categories);
    
    // Add caching headers since categories rarely change
    response.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=7200'); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `categories-${Date.now()}`);
    
    return response;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
} 