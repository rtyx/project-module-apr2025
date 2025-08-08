import { NextRequest, NextResponse } from 'next/server';
import { getCategories } from '@/app/lib/categories';

export async function GET(request: NextRequest) {
  try {
    const categories = await getCategories();
    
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