/**
 * @fileoverview Zetcom image proxy API endpoint.
 *
 * This API route serves as a proxy for accessing images from the Zetcom system.
 * It handles authentication with Zetcom using Basic Auth and forwards image requests
 * with appropriate caching headers. The route uses catch-all parameters to handle
 * arbitrary Zetcom image paths.
 *
 * @example
 * ```
 * // Fetch an image through the proxy
 * GET /api/zetcom-images/path/to/image.jpg?size=medium
 * // Proxies to: https://zetcom-host/path/to/image.jpg?size=medium
 * ```
 */
import { apiLogger } from '@/app/lib/logger';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Proxies image requests to the Zetcom system with authentication.
 *
 * Handles dynamic paths through catch-all parameters, authenticates with Zetcom
 * using Basic Auth, and returns images with appropriate caching headers.
 * Includes error handling and logging for debugging proxy issues.
 *
 * @param request - Next.js request object with URL and headers
 * @param params - Route parameters containing the Zetcom image path
 * @returns Image response with appropriate headers or error response
 *
 * @example
 * // URL: /api/zetcom-images/folder/subfolder/image.jpg
 * // Constructs: https://zetcom-host/folder/subfolder/image.jpg
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ params: string[] }> }
) {
  let pathParams: string[] | undefined;
  try {
    // Reconstruct the Zetcom URL path from catch-all parameters
    const resolvedParams = await params;
    pathParams = resolvedParams.params;
    const zetcomPath = pathParams.join('/');

    // Validate Zetcom credentials from environment variables
    const zetcomUsername = process.env.ZETCOM_USERNAME;
    const zetcomPassword = process.env.ZETCOM_PASSWORD;
    const zetcomHost = process.env.ZETCOM_HOST;

    if (!zetcomUsername || !zetcomPassword || !zetcomHost) {
      return NextResponse.json({ error: 'Zetcom credentials not configured' }, { status: 500 });
    }

    // Construct the full Zetcom URL with path
    const zetcomUrl = `${zetcomHost}/${zetcomPath}`;

    // Preserve query parameters from the original request
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const fullUrl = queryString ? `${zetcomUrl}?${queryString}` : zetcomUrl;

    // Fetch the image from Zetcom with Basic Authentication and Next.js caching
    const credentials = `${zetcomUsername}:${zetcomPassword}`;
    const response = await fetch(fullUrl, {
      headers: {
        Authorization: `Basic ${Buffer.from(credentials).toString('base64')}`,
      },
      next: {
        revalidate: 86400, // Cache for 24 hours
        tags: ['zetcom-images'],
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

    // Extract image data and preserve content type
    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    // Return the proxied image with caching and CORS headers
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400', // Cache for 24 hours
        'Access-Control-Allow-Origin': '*', // Allow cross-origin requests
      },
    });
  } catch (error) {
    // Log proxy errors for debugging
    apiLogger.error({ error, zetcomPath: pathParams?.join('/') }, 'Error proxying Zetcom image');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
