import { NextRequest, NextResponse } from 'next/server';
import { solrClient } from '@/app/lib/solr';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');
    const search = searchParams.get('search') || '';
    const limit = parseInt(searchParams.get('limit') || '20');

    // Build Solr search parameters for artists
    const solrParams = {
      query: search || undefined,
      pageSize: limit || pageSize,
      start: (page - 1) * (limit || pageSize),
    };

    // Search artists using Solr
    const result = await solrClient.searchArtists(solrParams);

    // Transform Solr artists to match our existing Artist interface
    const artists = result.artworks.map((solrArtist: any) => ({
      id: parseInt(solrArtist.oid) || 0,
      name: solrArtist.name || '',
      date: solrArtist.date || null,
      birthYear: solrArtist.birthYear || null,
      sortName: solrArtist.name || '',
      objectReferences: solrArtist.objects || []
    }));

    return NextResponse.json({
      data: artists,
      pagination: {
        page,
        limit: limit || pageSize,
        total: result.total,
        totalPages: Math.ceil(result.total / (limit || pageSize))
      }
    });
    
  } catch (error) {
    console.error('Error fetching artists from Solr:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artists' },
      { status: 500 }
    );
  }
} 