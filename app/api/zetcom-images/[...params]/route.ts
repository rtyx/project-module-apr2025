import { NextRequest, NextResponse } from 'next/server';
import { apiLogger } from '@/app/lib/logger';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ params: string[] }> }
) {
  let pathParams: string[] | undefined;
  try {
    // Reconstruct the Zetcom URL path
    const resolvedParams = await params;
    pathParams = resolvedParams.params;
    const zetcomPath = pathParams.join('/');

    // Get Zetcom credentials from environment
    const zetcomUsername = process.env.ZETCOM_USERNAME;
    const zetcomPassword = process.env.ZETCOM_PASSWORD;
    const zetcomHost = process.env.ZETCOM_HOST;

    if (!zetcomUsername || !zetcomPassword || !zetcomHost) {
      return NextResponse.json(
        { error: 'Zetcom credentials not configured' },
        { status: 500 }
      );
    }

    // Construct the full Zetcom URL
    const zetcomUrl = `${zetcomHost}/${zetcomPath}`;

    // Get query parameters from the request
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const fullUrl = queryString ? `${zetcomUrl}?${queryString}` : zetcomUrl;

    // Fetch the image from Zetcom with authentication
    const response = await fetch(fullUrl, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${zetcomUsername}:${zetcomPassword}`).toString('base64')}`,
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error: `Failed to fetch image: ${response.status} ${response.statusText}`,
        },
        { status: response.status }
      );
    }

    // Get the image data and content type
    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    // Return the image with appropriate headers
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    apiLogger.error(
      { error, zetcomPath: pathParams?.join('/') },
      'Error proxying Zetcom image'
    );
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
