/**
 * Artwork Repository
 *
 * Handles MongoDB operations for artwork entities including retrieval and mapping.
 * This repository abstracts the data access layer for artworks, providing clean
 * methods for finding artworks by ID and transforming raw data into domain models.
 */

import { apiLogger } from '@/app/lib/logger';
import { transformArtwork } from '@/app/lib/mappers/artwork-mapper';
import type { Artwork } from '@/app/types/artwork';
import { getCollection } from '@/ingest/mongodb/config';
import { RawArtworkData } from '@/ingest/mongodb/types/artwork';
import { Lang } from '@/rag/types';

export interface ArtworkRepositoryOptions {
  /** Language for localized field transformation */
  lang: Lang;
}

export interface ArtworkFindByIdOptions extends ArtworkRepositoryOptions {
  /** The artwork ID to find */
  id: number;
}

export interface ArtworkFindByIdsOptions extends ArtworkRepositoryOptions {
  /** Array of artwork IDs to find */
  ids: number[];
}

export interface ArtworkFindResult {
  /** The transformed artwork or null if not found */
  artwork: Artwork | null;
  /** Whether the artwork was found */
  found: boolean;
}

export interface ArtworkFindByIdsResult {
  /** Array of transformed artworks */
  artworks: Artwork[];
  /** Total number of artworks found */
  total: number;
}

/**
 * Repository for managing artwork data operations
 */
export class ArtworkRepository {
  private collectionName = 'artworks';

  /**
   * Find a single artwork by ID
   * @param options - Find options including ID and language
   * @returns Promise with artwork result
   */
  async findById(options: ArtworkFindByIdOptions): Promise<ArtworkFindResult> {
    const { id, lang } = options;

    try {
      const collection = await getCollection(this.collectionName);

      const rawArtwork = (await collection.findOne({
        Id: id,
      })) as unknown as RawArtworkData | null;

      if (!rawArtwork) {
        return {
          artwork: null,
          found: false,
        };
      }

      const artwork = this.transformArtwork(rawArtwork, lang);

      return {
        artwork,
        found: true,
      };
    } catch (error) {
      apiLogger.error(
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          artworkId: id,
          stack: error instanceof Error ? error.stack : undefined,
        },
        'Error finding artwork by ID in repository'
      );
      throw error;
    }
  }

  /**
   * Find multiple artworks by IDs
   * @param options - Find options including IDs and language
   * @returns Promise with artworks result
   */
  async findByIds(
    options: ArtworkFindByIdsOptions
  ): Promise<ArtworkFindByIdsResult> {
    const { ids, lang } = options;

    if (ids.length === 0) {
      return {
        artworks: [],
        total: 0,
      };
    }

    try {
      const collection = await getCollection(this.collectionName);

      const rawArtworks = (await collection
        .find({ Id: { $in: ids } })
        .toArray()) as unknown as RawArtworkData[];

      const artworks = rawArtworks
        .map((rawArtwork): Artwork | null => {
          try {
            return this.transformArtwork(rawArtwork, lang);
          } catch (transformError) {
            apiLogger.warn(
              {
                error:
                  transformError instanceof Error
                    ? transformError.message
                    : 'Unknown error',
                artworkId: rawArtwork.Id,
              },
              `Failed to transform artwork ${rawArtwork.Id} in repository`
            );
            return null;
          }
        })
        .filter((artwork): artwork is Artwork => artwork !== null);

      return {
        artworks,
        total: artworks.length,
      };
    } catch (error) {
      apiLogger.error(
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          artworkIds: ids,
          stack: error instanceof Error ? error.stack : undefined,
        },
        'Error finding artworks by IDs in repository'
      );
      throw error;
    }
  }

  /**
   * Transform raw artwork data using the existing transformation system
   * @param rawArtwork - Raw artwork data from MongoDB
   * @param lang - Target language for transformation
   * @returns Transformed artwork
   */
  private transformArtwork(rawArtwork: RawArtworkData, lang: Lang): Artwork {
    try {
      // Convert MongoDB ObjectId to expected format for transformation
      const objData: RawArtworkData = {
        ...rawArtwork,
        _id: rawArtwork._id ? { $oid: rawArtwork._id.toString() } : undefined,
      };

      // Transform the data using the artwork transformation system
      return transformArtwork(objData, lang);
    } catch (error) {
      apiLogger.error(
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          artworkId: rawArtwork.Id,
        },
        'Error transforming artwork in repository'
      );
      throw error;
    }
  }
}
