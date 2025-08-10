import { NextRequest, NextResponse } from 'next/server';
import { getSignedCloudBackgroundUrl } from '@/app/util/s3';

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

    // Get signed URL for cloud background
    const cloudBackgroundUrl = await getSignedCloudBackgroundUrl(id);
    
    return NextResponse.json({ 
      cloudBackgroundUrl,
      artworkId: id 
    });
  } catch (error) {
    console.error('Error fetching cloud background:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cloud background URL' },
      { status: 500 }
    );
  }
}
