/**
 * @fileoverview Artwork-specific document building functions.
 *
 * This module handles the creation of searchable document chunks specifically
 * from artwork data. It processes artwork descriptions, technical facts, and
 * provenance information into optimized chunks for RAG search operations.
 *
 * @module artwork-document-builder
 */

import { artworkLogger } from '@/app/lib/logger';
import type { Artwork } from '../../../../app/types/artwork';
import { buildArtworkSections } from './artwork-section';
import { DOC_BUILD_CONFIG, SECTION_BOOST_CONFIG } from '../../config';
import type { ChunkCreationOptions, InternalChunkDoc } from '../../types';

// ============================================================================
// Chunk Creation Utilities
// ============================================================================

/**
 * Creates an overview chunk for an artwork with high priority and boost.
 * This serves as the primary search entry point for the artwork.
 *
 * @param text - Description text for the overview
 * @param metadata - Additional metadata for context
 * @returns Overview chunk or null if creation fails
 */
function createArtworkOverviewChunk(text: string): InternalChunkDoc | null {
  if (!text || text.trim().length === 0) {
    return null;
  }

  return {
    section: 'overview',
    content: text.trim(),
    priority: DOC_BUILD_CONFIG.PRIORITIES.OVERVIEW,
    boost: SECTION_BOOST_CONFIG.overview || 1.8,
  };
}

/**
 * Creates text chunks with specified configuration.
 * Handles text splitting and chunk optimization for search.
 *
 * @param options - Chunk creation options
 * @returns Array of text chunks
 */
function createArtworkTextChunks({
  text,
  section,
  entities,
  priority,
  chunkSize,
}: ChunkCreationOptions): InternalChunkDoc[] {
  const chunks: InternalChunkDoc[] = [];

  if (!text || text.trim().length === 0) {
    return chunks;
  }

  text = text.trim();
  chunkSize = chunkSize || DOC_BUILD_CONFIG.CHUNK.DEFAULT_SIZE;

  // For now, create single chunks - could be enhanced with text splitting
  if (text.length <= chunkSize * 1.5) {
    chunks.push({
      section,
      content: text,
      entities: entities || [],
      priority: priority || DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
    });
  } else {
    // Split large text into smaller chunks
    const words = text.split(/\s+/);
    let currentChunk = '';

    for (const word of words) {
      if (`${currentChunk} ${word}`.length > chunkSize && currentChunk) {
        chunks.push({
          section,
          content: currentChunk.trim(),
          entities: entities || [],
          priority: priority || DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
        });
        currentChunk = word;
      } else {
        currentChunk = currentChunk ? `${currentChunk} ${word}` : word;
      }
    }

    if (currentChunk) {
      chunks.push({
        section,
        content: currentChunk.trim(),
        entities: entities || [],
        priority: priority || DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
    }
  }

  return chunks;
}

/**
 * Creates a chunk from entity list (e.g., provenance actors).
 *
 * @param entities - List of entity names
 * @param section - Section type for the chunk
 * @returns Entities chunk or null if no entities
 */
function createArtworkEntitiesChunk(
  entities: string[],
  section: InternalChunkDoc['section']
): InternalChunkDoc | null {
  if (!entities || entities.length === 0) {
    return null;
  }

  return {
    section,
    content: entities.join(', '),
    entities,
    priority: DOC_BUILD_CONFIG.PRIORITIES.PROVENANCE,
    boost: SECTION_BOOST_CONFIG['provenance-actors'] || 1.4,
  };
}

// ============================================================================
// Main Document Building Function
// ============================================================================

/**
 * Builds complete document chunks from transformed artwork data.
 *
 * This is the primary function for converting artwork data into searchable chunks.
 * It coordinates section building, chunk creation, and optimization for the RAG system.
 *
 * @param artwork - Transformed artwork data
 * @returns Array of InternalChunkDoc objects ready for processing
 *
 * @example
 * ```typescript
 * const chunks = buildArtworkDocument(artworkData, 'en');
 * // Returns array of chunks like:
 * // [
 * //   { section: 'overview', content: '...', priority: 3, boost: 1.8 },
 * //   { section: 'description', content: '...', priority: 2, boost: 1.5 }
 * // ]
 * ```
 */
export function buildArtworkDocument(artwork: Artwork): InternalChunkDoc[] {
  try {
    // Basic validation
    if (!artwork || !artwork.id) {
      artworkLogger.warn(
        { artworkId: artwork.id },
        'Validation failed: Invalid artwork object'
      );
      return [];
    }

    // Build all sections from transformed artwork data
    const sectionsResult = buildArtworkSections(artwork);
    if (!sectionsResult.success) {
      artworkLogger.error(
        { errors: sectionsResult.errors, artworkId: artwork.id },
        'Sections building failed'
      );
      return [];
    }

    const sections = sectionsResult.data!;
    const chunks: InternalChunkDoc[] = [];

    // Create overview chunk (highest priority)
    if (sections.description) {
      const overviewChunk = createArtworkOverviewChunk(sections.description);
      if (overviewChunk) {
        chunks.push(overviewChunk);
      }
    }

    // Create description chunks
    if (sections.description) {
      const descriptionChunks = createArtworkTextChunks({
        section: 'description',
        text: sections.description,
        priority: DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
      chunks.push(...descriptionChunks);
    }

    // Create facts chunks
    if (sections.facts) {
      const factsChunks = createArtworkTextChunks({
        section: 'facts',
        text: sections.facts,
        priority: DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
      chunks.push(...factsChunks);
    }

    // Create provenance chunks
    if (sections.provenance) {
      const provenanceChunks = createArtworkTextChunks({
        section: 'provenance',
        text: sections.provenance,
        priority: DOC_BUILD_CONFIG.PRIORITIES.PROVENANCE,
      });
      chunks.push(...provenanceChunks);
    }

    // Create provenance actors chunk
    if (sections.provEntities && sections.provEntities.length > 0) {
      const actorsChunk = createArtworkEntitiesChunk(
        sections.provEntities,
        'provenance-actors'
      );
      if (actorsChunk) {
        chunks.push(actorsChunk);
      }
    }

    // Create literature chunks
    if (sections.literature) {
      const literatureChunks = createArtworkTextChunks({
        section: 'literature',
        text: sections.literature,
        priority: DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
      chunks.push(...literatureChunks);
    }

    // Create content description chunks
    if (sections.contentDescription) {
      const contentDescChunks = createArtworkTextChunks({
        section: 'content-description',
        text: sections.contentDescription,
        priority: DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
      chunks.push(...contentDescChunks);
    }

    // Create current location chunks
    if (sections.currentLocation) {
      const locationChunks = createArtworkTextChunks({
        section: 'current-location',
        text: sections.currentLocation,
        priority: DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
      chunks.push(...locationChunks);
    }

    // Create object group chunks
    if (sections.objectGroup) {
      const objectGroupChunks = createArtworkTextChunks({
        section: 'object-group',
        text: sections.objectGroup,
        priority: DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
      chunks.push(...objectGroupChunks);
    }

    // Apply boost factors to all chunks
    chunks.forEach(chunk => {
      if (chunk.section && chunk.section in SECTION_BOOST_CONFIG) {
        chunk.boost =
          SECTION_BOOST_CONFIG[
            chunk.section as keyof typeof SECTION_BOOST_CONFIG
          ];
      }
    });

    artworkLogger.debug(
      {
        artworkId: artwork.id,
        chunksCreated: chunks.length,
        chunkTypes: [...new Set(chunks.map(c => c.section))],
      },
      'Document building completed'
    );

    return chunks;
  } catch (error) {
    artworkLogger.error(
      { error: (error as Error).message, artworkId: artwork.id },
      'Document building failed'
    );
    return [];
  }
}
