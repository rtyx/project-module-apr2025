/**
 * @fileoverview Main orchestrator for RAG document building.
 *
 * This module serves as the primary entry point for building searchable document
 * chunks from raw data. It coordinates all the specialized modules to provide
 * a clean, simple API for the RAG system while maintaining all the sophisticated
 * functionality that was previously in this monolithic file.
 *
 * All heavy lifting is now delegated to specialized modules:
 * - index.ts: TypeScript interfaces and types
 * - config.ts: Configuration constants and patterns
 * - validation.ts: Input validation utilities
 * - string-collection.ts: String extraction utilities
 * - entity-extraction.ts: Entity extraction utilities
 * - section-builders.ts: Section building functions
 * - index.ts: Main document building functions
 */

import { ragLogger } from '@/app/lib/logger';
import { transformArtwork } from '@/app/lib/mappers/artwork-mapper';
import { transformPerson } from '@/app/lib/mappers/person-mapper';
import type { ChunkDoc, Lang } from '@/rag/types';

// Import the specialized document builders
import { optimizeChunks } from '@/transform/builders';
import { buildArtworkDocument } from '@/transform/builders/artwork-document';
import { buildPersonDocument } from '@/transform/builders/person-document';
import type { InternalChunkDoc } from '@/transform/types';

// ============================================================================
// Utility Functions
// ============================================================================

// Conversion functions removed - we now work directly with transformed data
// and pass it to the document builders which expect the transformed format

/**
 * Converts internal chunk documents to the final ChunkDoc format.
 * This function bridges the gap between our internal chunk format and
 * the format expected by the RAG system.
 *
 * @param internalChunks - Array of internal chunks
 * @param sourceData - Source data for metadata
 * @param type - Type of source data
 * @param lang - Language code
 * @returns Array of properly formatted ChunkDoc objects
 */
function convertToChunkDocs(
  internalChunks: InternalChunkDoc[],
  sourceData: any,
  type: 'artwork' | 'person' | 'external',
  lang: Lang
): ChunkDoc[] {
  return internalChunks.map((internalChunk, index) => {
    const chunkDoc: ChunkDoc = {
      id: `${type}-${sourceData.id || 'unknown'}-${lang}-${internalChunk.section || 'content'}-${index}`,
      type: type as 'artwork' | 'person' | 'external',
      lang,
      chunk: internalChunk.content,
      priority: internalChunk.priority || 1,
      section: internalChunk.section,
      entities: internalChunk.entities,
      // Optional: add boost as a custom property if needed
      ...(internalChunk.boost ? { boost: internalChunk.boost } : {}),
    };

    // Add artwork-specific fields when type is artwork
    if (type === 'artwork') {
      // Extract person IDs from personRef (ObjPersonRef in raw data)
      const personIds =
        sourceData.personRef?.items
          ?.map((item: any) => item.referencedId)
          .filter((id: any) => id != null) || [];

      Object.assign(chunkDoc, {
        // Entity-specific IDs (replaces ambiguous sourceId)
        artworkIds: [sourceData.id].filter(id => id != null),
        ...(personIds.length > 0 ? { personIds } : {}),

        // Artwork metadata
        ...(sourceData.title ? { title: sourceData.title } : {}),
        ...(sourceData.date ? { yearFrom: sourceData.date } : {}),
        ...(typeof sourceData.onView === 'boolean' ? { onView: sourceData.onView } : {}),
        ...(sourceData.materialTechnique
          ? { materialTechnique: sourceData.materialTechnique }
          : {}),
        ...(sourceData.dimensions ? { dimensions: sourceData.dimensions } : {}),
        ...(sourceData.date ? { date: sourceData.date } : {}),
        ...(sourceData.titleDate ? { titleDate: sourceData.titleDate } : {}),
        ...(sourceData.currentLocation?.location
          ? { currentLocation: sourceData.currentLocation.location }
          : {}),
        ...(sourceData.creditline ? { creditline: sourceData.creditline } : {}),
      });
    }

    // Add person-specific fields when type is person
    if (type === 'person') {
      // Extract artwork IDs from objectRef (PerObjectRef in raw data)
      const artworkIds =
        sourceData.objectRef?.items
          ?.map((item: any) => item.referencedId)
          .filter((id: any) => id != null) || [];

      Object.assign(chunkDoc, {
        // Entity-specific IDs (replaces ambiguous sourceId)
        personIds: [sourceData.id].filter(id => id != null),
        ...(artworkIds.length > 0 ? { artworkIds } : {}),

        // Person metadata
        ...(sourceData.nameSort ? { personSort: sourceData.nameSort } : {}),
      });
    }

    // Add external-specific fields when type is external
    if (type === 'external') {
      // External documents inherit person relationships
      // Extract artwork IDs from person's objectRef (PerObjectRef in raw data)
      const artworkIds =
        sourceData.objectRef?.items
          ?.map((item: any) => item.referencedId)
          .filter((id: any) => id != null) || [];

      Object.assign(chunkDoc, {
        // Entity-specific IDs (external docs about this person)
        personIds: [sourceData.id].filter(id => id != null),
        ...(artworkIds.length > 0 ? { artworkIds } : {}),

        // External metadata
        ...(internalChunk.sourceType ? { sourceType: internalChunk.sourceType } : {}),
        ...(internalChunk.sourceUrl ? { sourceUrl: internalChunk.sourceUrl } : {}),
        ...(internalChunk.extractedAt ? { extractedAt: internalChunk.extractedAt } : {}),
      });
    }

    return chunkDoc;
  });
}

// ============================================================================
// Main Entry Points
// ============================================================================

/**
 * Builds document chunks for an artwork.
 *
 * This is the main public API function for artwork document building.
 * It mappers the raw data and delegates to the specialized document builder.
 *
 * @param raw - Raw artwork data from the database
 * @param lang - Language code for content extraction
 * @returns Array of ChunkDoc objects ready for indexing
 *
 * @example
 * ```typescript
 * const chunks = await buildArtworkDoc(artworkData, 'en');
 * // Returns optimized array of searchable chunks
 * ```
 */
export async function buildArtworkDoc(raw: unknown, lang: Lang): Promise<ChunkDoc[]> {
  try {
    // Transform raw data to clean Artwork interface
    const artwork = transformArtwork(raw as any, lang);

    // Build document chunks using the modular system with LangChain
    const internalChunks = await buildArtworkDocument(artwork);

    // Optimize chunks for indexing
    const optimizedInternalChunks = optimizeChunks(internalChunks);

    // Convert to final ChunkDoc format
    const finalChunks = convertToChunkDocs(optimizedInternalChunks, artwork, 'artwork', lang);

    ragLogger.debug(
      {
        artworkId: artwork.id,
        lang,
        chunksGenerated: finalChunks.length,
        sections: [...new Set(finalChunks.map(c => c.section))],
        sampleChunkIds: finalChunks.slice(0, 3).map(c => c.id), // Show first 3 chunk IDs
      },
      'Artwork chunks generated with language-specific IDs'
    );

    return finalChunks;
  } catch (error) {
    const e = error as any;
    ragLogger.error(
      {
        error: e?.message || e,
        stack: e?.stack,
        rawId: (raw as any)?.Id,
        lang,
      },
      'Error building artwork document'
    );
    return [];
  }
}

/**
 * Builds document chunks for a person.
 *
 * This is the main public API function for person document building.
 * It mappers the raw data and delegates to the specialized document builder.
 *
 * @param raw - Raw person data from the database
 * @param lang - Language code for content extraction
 * @returns Array of ChunkDoc objects ready for indexing
 *
 * @example
 * ```typescript
 * const chunks = await buildPersonDoc(personData, 'en');
 * // Returns optimized array of searchable chunks
 * ```
 */
export async function buildPersonDoc(raw: unknown, lang: Lang): Promise<ChunkDoc[]> {
  try {
    // Transform raw data to expected format
    const personData = transformPerson(raw as any, lang);

    // Build document chunks using the modular system with LangChain
    const internalChunks = await buildPersonDocument(personData, lang);

    // Optimize chunks for indexing
    const optimizedInternalChunks = optimizeChunks(internalChunks);

    // Convert to final ChunkDoc format
    const finalChunks = convertToChunkDocs(optimizedInternalChunks, personData, 'person', lang);

    ragLogger.debug(
      {
        personId: personData.id,
        lang,
        chunksGenerated: finalChunks.length,
        sections: [...new Set(finalChunks.map(c => c.section))],
        sampleChunkIds: finalChunks.slice(0, 3).map(c => c.id), // Show first 3 chunk IDs
      },
      'Person chunks generated with language-specific IDs'
    );

    return finalChunks;
  } catch (error) {
    const e = error as any;
    ragLogger.error(
      {
        error: e?.message || e,
        stack: e?.stack,
        rawId: (raw as any)?.Id,
        lang,
      },
      'Error building person document'
    );
    return [];
  }
}

/**
 * Builds document chunks for an external person.
 *
 * This function is a wrapper around the internal person document builder
 * to provide a consistent API for external data sources.
 *
 * @param raw - Raw external person data
 * @param lang - Language code for content extraction
 * @returns Array of ChunkDoc objects ready for indexing
 */
export async function buildExternalPersonDoc(raw: unknown, lang: Lang): Promise<ChunkDoc[]> {
  try {
    // Transform raw data to expected format
    const personData = transformPerson(raw as any, lang);

    // Extract external URLs from person data (assuming they exist)
    const externalUrls = (personData as any).externalUrls || [];
    const personName = (personData as any).name || 'Unknown Person';
    const personId = (personData as any).id || 0;

    ragLogger.debug(
      {
        personId,
        personName,
        externalUrlsCount: externalUrls.length,
        externalUrls: externalUrls.map((url: any) => ({
          url: url.url,
          label: url.label,
        })),
      },
      'Building external person document'
    );

    // Build external document chunks using the modular system
    // Lazy-load heavy dependency to avoid importing LangChain in unrelated tests
    const { buildExternalPersonChunks } = await import('@/transform/builders/external-document');
    const internalChunks = await buildExternalPersonChunks(
      personId,
      personName,
      externalUrls,
      lang
    );

    ragLogger.debug(
      {
        personId,
        personName,
        internalChunksCount: internalChunks.length,
      },
      'Generated internal chunks for external document'
    );

    // Optimize chunks for indexing
    const optimizedInternalChunks = optimizeChunks(internalChunks);

    // Convert to final ChunkDoc format with external type
    const finalChunks = convertToChunkDocs(optimizedInternalChunks, personData, 'external', lang);

    // Create a useful summary instead of massive arrays
    const chunkTypeCounts = finalChunks.reduce(
      (acc, chunk) => {
        acc[chunk.type] = (acc[chunk.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    ragLogger.debug(
      {
        personId,
        personName,
        finalChunksCount: finalChunks.length,
        chunkTypeCounts,
      },
      'Generated final external chunks'
    );

    return finalChunks;
  } catch (error) {
    const e = error as any;
    ragLogger.error(
      {
        error: e?.message || e,
        stack: e?.stack,
        rawId: (raw as any)?.Id,
        lang,
      },
      'Error building external person document'
    );
    return [];
  }
}

// ============================================================================
// Debugging and Development Utilities
// ============================================================================

/**
 * Development utility to analyze a document building operation.
 * Only available in non-production environments.
 *
 * @param raw - Raw data to analyze
 * @param lang - Language code
 * @param type - Data type ('artwork' or 'person')
 * @returns Analysis information
 */
export async function analyzeDocumentBuilding(
  raw: unknown,
  lang: Lang,
  type: 'artwork' | 'person'
): Promise<Record<string, unknown> | null> {
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  try {
    const startTime = Date.now();

    const chunks =
      type === 'artwork' ? await buildArtworkDoc(raw, lang) : await buildPersonDoc(raw, lang);

    const processingTime = Date.now() - startTime;

    return {
      processingTime,
      chunksCreated: chunks.length,
      chunkSections: [...new Set(chunks.map(c => c.section))],
      averageChunkSize: chunks.reduce((sum, c) => sum + c.chunk.length, 0) / chunks.length || 0,
      totalContentLength: chunks.reduce((sum, c) => sum + c.chunk.length, 0),
      chunksWithEntities: chunks.filter(c => c.entities && c.entities.length > 0).length,
      priorityDistribution: chunks.reduce(
        (dist, c) => {
          const priority = c.priority || 0;
          dist[priority] = (dist[priority] || 0) + 1;
          return dist;
        },
        {} as Record<number, number>
      ),
    };
  } catch (error) {
    return {
      error: (error as Error).message,
    };
  }
}
