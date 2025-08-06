import { NextRequest, NextResponse } from 'next/server';
import { getMovements } from '@/app/lib/movements';

export async function GET(request: NextRequest) {
  try {
    const movements = await getMovements();
    return NextResponse.json(movements);
  } catch (error) {
    console.error('Error fetching movements:', error);
    return NextResponse.json(
      { error: 'Failed to fetch movements' },
      { status: 500 }
    );
  }
} 