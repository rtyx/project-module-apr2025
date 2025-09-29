/**
 * Artworks Controller
 *
 * Handles HTTP requests for artwork-related endpoints including individual artwork
 * lookup. Provides consistent error handling and response formatting across all
 * artwork endpoints.
 */

import { type ArtworkSearchParams } from '@/app/lib/search-service';
import { ArtworksService } from '@/app/lib/services/artworks-service';
import { validateLanguage } from '@/app/lib/validators';
import { Lang } from '@/rag/types';
import { NextRequest, NextResponse } from 'next/server';
import { BaseController } from './base-controller';

/**
 * Controller for artwork-related operations
 */
export class ArtworksController extends BaseController {
  constructor(private readonly artworksService: ArtworksService) {
    super();
  }

  /**
   * Get artwork by ID
   */
  async getArtworkById(id: string, lang: string): Promise<NextResponse> {
    try {
      // Validate the ID parameter
      if (!id) {
        return this.badRequest('Artwork ID is required');
      }

      // Parse the ID to number
      const artworkId = parseInt(id);
      if (isNaN(artworkId)) {
        return this.badRequest('Invalid artwork ID format');
      }

      // Use the artwork service to find the artwork (with caching)
      const result = await this.artworksService.getArtworkById({
        id: artworkId,
        lang: lang as Lang,
      });

      if (!result.found) {
        return this.notFound(
          'Artwork not found',
          `Artwork with ID ${id} does not exist in the database`
        );
      }

      return this.success({
        data: result.artwork,
      });
    } catch (error) {
      return this.handleServiceError(error, 'getArtworkById', { artworkId: id, lang });
    }
  }

  /**
   * Search artworks with filters and pagination
   */
  async searchArtworks(request: NextRequest, lang: string): Promise<NextResponse> {
    try {
      const languageError = validateLanguage(lang);
      if (languageError) return languageError;

      const { searchParams } = new URL(request.url);
      const idsParam = searchParams.get('ids');

      // Handle bulk artwork retrieval by IDs
      if (idsParam !== null) {
        const ids = this.parseIds(idsParam);
        return this.getArtworksByIds(ids);
      }

      // Handle search request
      const params = this.parseSearchParams(searchParams, lang as Lang);
      const result = await this.artworksService.searchArtworks(params);

      return this.success({
        artworks: result.artworks,
        total: result.total,
        facets: result.facets,
        pagination: result.pagination,
      });
    } catch (error) {
      return this.handleServiceError(error, 'searchArtworks', { lang });
    }
  }

  /**
   * Get multiple artworks by IDs
   */
  private async getArtworksByIds(ids: number[]): Promise<NextResponse> {
    try {
      const result = await this.artworksService.getArtworksByIds(ids);
      return this.success(result);
    } catch (error) {
      return this.handleServiceError(error, 'getArtworksByIds', { ids });
    }
  }

  /**
   * Parse comma-separated IDs from query parameter
   */
  private parseIds(idsParam: string): number[] {
    return idsParam
      .split(',')
      .map(id => id.trim())
      .filter(id => id.length > 0)
      .map(id => parseInt(id))
      .filter(id => !isNaN(id));
  }

  /**
   * Parse search parameters from URL
   */
  private parseSearchParams(searchParams: URLSearchParams, lang: Lang): ArtworkSearchParams {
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
}
