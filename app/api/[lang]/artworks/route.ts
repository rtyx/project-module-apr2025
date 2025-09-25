import { apiLogger } from '@/app/lib/logger';
import { type ArtworkSearchParams, searchArtworks } from '@/app/lib/search-service';
import { solrClient } from '@/app/lib/solr';
import { validateLanguage } from '@/app/lib/validators';
import type { ArtworksResponse, ErrorResponse } from '@/app/types/api-responses';
import { Lang } from '@/rag/types';
import { NextRequest, NextResponse } from 'next/server';

function parseIds(idsParam: string): number[] {
  return idsParam
    .split(',')
    .map(id => id.trim())
    .filter(id => id.length > 0)
    .map(id => parseInt(id))
    .filter(id => !isNaN(id));
}

async function handleArtworksByIds(ids: number[]): Promise<NextResponse> {
  if (ids.length === 0) {
    const response: ArtworksResponse = {
      artworks: [],
      total: 0,
    };
    return NextResponse.json(response);
  }

  try {
    const result = await solrClient.findArtworksByIds(ids);
    const response: ArtworksResponse = {
      artworks: result.artworks,
      total: result.total,
    };
    return NextResponse.json(response);
  } catch (error) {
    apiLogger.error(
      {
        error: error instanceof Error ? error.message : 'Unknown error',
        ids,
        stack: error instanceof Error ? error.stack : undefined,
      },
      'Error fetching artworks by IDs from Solr'
    );

    const errorResponse: ErrorResponse = {
      error: 'Failed to fetch artworks',
      message: 'An internal server error occurred while fetching artworks',
      details: { ids },
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

function parseSearchParams(searchParams: URLSearchParams, lang: Lang): ArtworkSearchParams {
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '12');
  const q = searchParams.get('q');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const withImages = searchParams.get('withImages');
  const person = searchParams.get('person');

  const artistId = person ? parseInt(person) : undefined;
  const categories: string[] = searchParams.get('categories')?.split(',') || [];
  const keywords: string[] = searchParams.get('keywords')?.split(',') || [];
  const artisticMovements: string[] = searchParams.get('artisticMovements')?.split(',') || [];
  const provenanceStatuses: string[] = searchParams.get('provenanceStatuses')?.split(',') || [];

  return {
    query: q || undefined,
    page,
    pageSize,
    lang,
    dateFrom: from ? parseInt(from) : undefined,
    dateTo: to ? parseInt(to) : undefined,
    withImages: withImages || undefined,
    artistId,
    categories: categories.length > 0 ? categories : undefined,
    keywords: keywords.length > 0 ? keywords : undefined,
    artisticMovements: artisticMovements.length > 0 ? artisticMovements : undefined,
    provenanceStatuses: provenanceStatuses.length > 0 ? provenanceStatuses : undefined,
  };
}

async function handleSearchRequest(
  searchParams: URLSearchParams,
  lang: Lang
): Promise<NextResponse> {
  try {
    const params = parseSearchParams(searchParams, lang);
    const result = await searchArtworks(params);

    return NextResponse.json({
      artworks: result.artworks,
      total: result.total,
      facets: result.facets,
      pagination: result.pagination,
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error searching artworks');
    return NextResponse.json({ error: 'Failed to search artworks' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ lang: string }> }
): Promise<NextResponse> {
  const { lang } = await params;

  const languageError = validateLanguage(lang);
  if (languageError) return languageError;

  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get('ids');

  if (idsParam !== null) {
    const ids = parseIds(idsParam);
    return handleArtworksByIds(ids);
  }

  return handleSearchRequest(searchParams, lang as Lang);
}
