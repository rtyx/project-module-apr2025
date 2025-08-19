import { NextRequest, NextResponse } from 'next/server';
import { existsSync } from 'fs';
import { join } from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Artwork ID is required' },
        { status: 400 }
      );
    }

    // Check if cloud background image exists in public directory
    const cloudBackgroundPath = join(
      process.cwd(),
      'public',
      'cloud-overlays',
      `${id}.webp`
    );

    if (existsSync(cloudBackgroundPath)) {
      // Return the cloud background URL
      return NextResponse.json({
        cloudBackgroundUrl: `/cloud-overlays/${id}.webp`,
      });
    }

    // If no cloud background exists, return 404
    return NextResponse.json(
      { error: 'Cloud background not found' },
      { status: 404 }
    );
  } catch (error) {
    console.error('Error fetching cloud background:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cloud background URL' },
      { status: 500 }
    );
  }
}
