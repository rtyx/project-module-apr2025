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
import { Document } from 'langchain/document';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import type { Artwork } from '../../../../app/types/artwork';
import { DOC_BUILD_CONFIG, SECTION_BOOST_CONFIG } from '../../config';
import type { InternalChunkDoc } from '../../types';
import { buildArtworkSections } from './artwork-section';

// ============================================================================
// Global Text Splitter Configuration
// ============================================================================

/**
 * Global RecursiveCharacterTextSplitter instance for consistent chunking.
 * Uses configuration values from DOC_BUILD_CONFIG for standardized splitting.
 */
const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: DOC_BUILD_CONFIG.TEXT_SPLITTER.CHUNK_SIZE,
  chunkOverlap: DOC_BUILD_CONFIG.TEXT_SPLITTER.CHUNK_OVERLAP,
  separators: DOC_BUILD_CONFIG.TEXT_SPLITTER.SEPARATORS,
});

// ============================================================================
// Chunk Creation Utilities
// ============================================================================

/**
 * Creates chunks from text using LangChain Document wrapper and splitter.
 * Handles text splitting, metadata preservation, and chunk optimization.
 *
 * @param text - Text content to chunk
 * @param section - Section type for metadata
 * @param artworkId - Artwork ID for metadata
 * @param objectNumber - Object number for metadata
 * @param entities - Extracted entities to include in chunks
 * @param priority - Priority level for search ranking
 * @returns Array of InternalChunkDoc objects
 */
async function createTextChunks(
  text: string,
  section: InternalChunkDoc['section'],
  artworkId: string,
  objectNumber?: string,
  entities?: string[],
  priority?: number
): Promise<InternalChunkDoc[]> {
  if (!text || text.trim().length === 0) {
    return [];
  }

  // Create LangChain Document with metadata
  const document = new Document({
    pageContent: text.trim(),
    metadata: {
      section,
      artworkId,
      objectNumber,
      entities: entities || [],
      priority: priority || DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
    },
  });

  // Split using LangChain's RecursiveCharacterTextSplitter
  const splitDocs = await textSplitter.splitDocuments([document]);

  // Convert split documents back to InternalChunkDoc format
  return splitDocs.map(doc => ({
    section: doc.metadata.section,
    content: doc.pageContent,
    entities: doc.metadata.entities,
    priority: doc.metadata.priority,
  }));
}

/**
 * Creates an overview chunk for an artwork with high priority and boost.
 * This serves as the primary search entry point for the artwork.
 *
 * @param text - Description text for the overview
 * @returns Overview chunk or null if creation fails
 */
async function createArtworkOverviewChunk(
  text: string
): Promise<InternalChunkDoc | null> {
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
 * Now uses LangChain's Document and RecursiveCharacterTextSplitter for consistent chunking.
 *
 * @param artwork - Transformed artwork data
 * @returns Promise resolving to array of InternalChunkDoc objects ready for processing
 *
 * @example
 * ```typescript
 * const chunks = await buildArtworkDocument(artworkData);
 * // Returns array of chunks like:
 * // [
 * //   { section: 'overview', content: '...', priority: 3, boost: 1.8 },
 * //   { section: 'description', content: '...', priority: 2, boost: 1.5 }
 * // ]
 * ```
 */
export async function buildArtworkDocument(
  artwork: Artwork
): Promise<InternalChunkDoc[]> {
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
      const overviewChunk = await createArtworkOverviewChunk(
        sections.description
      );
      if (overviewChunk) {
        chunks.push(overviewChunk);
      }
    }

    // Create description chunks using LangChain splitter
    if (sections.description) {
      const descriptionChunks = await createTextChunks(
        sections.description,
        'description',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...descriptionChunks);
    }

    // Create granular facts chunks using LangChain splitter
    if (sections.factsPhysical) {
      const factsPhysicalChunks = await createTextChunks(
        sections.factsPhysical,
        'facts-physical',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...factsPhysicalChunks);
    }

    if (sections.factsIdentifiers) {
      const factsIdentifiersChunks = await createTextChunks(
        sections.factsIdentifiers,
        'facts-identifiers',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...factsIdentifiersChunks);
    }

    if (sections.factsCollection) {
      const factsCollectionChunks = await createTextChunks(
        sections.factsCollection,
        'facts-collection',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...factsCollectionChunks);
    }

    if (sections.factsClassification) {
      const factsClassificationChunks = await createTextChunks(
        sections.factsClassification,
        'facts-classification',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...factsClassificationChunks);
    }

    // Create granular provenance chunks using LangChain splitter
    if (sections.provenanceTimeline) {
      const provenanceTimelineChunks = await createTextChunks(
        sections.provenanceTimeline,
        'provenance-timeline',
        artwork.id.toString(),
        artwork.objectNumber,
        sections.provEntities,
        DOC_BUILD_CONFIG.PRIORITIES.PROVENANCE
      );
      chunks.push(...provenanceTimelineChunks);
    }

    if (sections.provenanceStatus) {
      const provenanceStatusChunks = await createTextChunks(
        sections.provenanceStatus,
        'provenance-status',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.PROVENANCE
      );
      chunks.push(...provenanceStatusChunks);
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

    // Create literature chunks using LangChain splitter
    if (sections.literature) {
      const literatureChunks = await createTextChunks(
        sections.literature,
        'literature',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...literatureChunks);
    }

    // Create consolidated literature overview chunk
    if (sections.literatureAll) {
      const literatureAllChunks = await createTextChunks(
        sections.literatureAll,
        'literature-all',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...literatureAllChunks);
    }

    // Create content description chunks using LangChain splitter
    if (sections.contentDescription) {
      const contentDescChunks = await createTextChunks(
        sections.contentDescription,
        'content-description',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...contentDescChunks);
    }

    // Create current location chunks using LangChain splitter
    if (sections.currentLocation) {
      const locationChunks = await createTextChunks(
        sections.currentLocation,
        'current-location',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...locationChunks);
    }

    // Create object group chunks using LangChain splitter
    if (sections.objectGroup) {
      const objectGroupChunks = await createTextChunks(
        sections.objectGroup,
        'object-group',
        artwork.id.toString(),
        artwork.objectNumber,
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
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
      { error: (error as Error).message, artworkId: artwork?.id },
      'Document building failed'
    );
    return [];
  }
}
