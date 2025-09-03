/**
 * @fileoverview Person-specific document building functions.
 *
 * This module handles the creation of searchable document chunks specifically
 * from person data. It processes biographical information, works associations,
 * and related person connections into optimized chunks for RAG search operations.
 *
 * @module person-document-builder
 */

import { Document } from 'langchain/document';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import type { Lang, InternalChunkDoc } from '../../types';
import type { Person } from '../../../../app/types/person';
import { DOC_BUILD_CONFIG, SECTION_BOOST_CONFIG } from '../../config';
import { buildPersonSections } from './person-section';
import { personLogger } from '@/app/lib/logger';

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
 * @param personId - Person ID for metadata
 * @param entities - Extracted entities to include in chunks
 * @param priority - Priority level for search ranking
 * @returns Array of InternalChunkDoc objects
 */
async function createTextChunks(
  text: string,
  section: InternalChunkDoc['section'],
  personId: string,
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
      personId,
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
 * Creates an overview chunk for a person with high priority and boost.
 * This serves as the primary search entry point for the person.
 *
 * @param text - Biographical text for the overview
 * @returns Overview chunk or null if creation fails
 */
async function createPersonOverviewChunk(
  text: string
): Promise<InternalChunkDoc | null> {
  if (!text || text.trim().length < 50) {
    return null;
  }

  // For overview, take first portion or summarize
  const overviewText =
    text.length > 600 ? text.slice(0, 580).trim() + '...' : text.trim();

  return {
    section: 'overview',
    content: overviewText,
    priority: DOC_BUILD_CONFIG.PRIORITIES.OVERVIEW,
    boost: SECTION_BOOST_CONFIG.overview || 1.8,
  };
}

/**
 * Creates a chunk from works information with special formatting.
 * Now uses LangChain splitter for consistency.
 *
 * @param text - Works text content
 * @param section - Section type for the chunk
 * @param personId - Person ID for metadata
 * @returns Works chunks optimized for search
 */
async function createPersonWorksChunk(
  text: string,
  section: InternalChunkDoc['section'],
  personId: string
): Promise<InternalChunkDoc[]> {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const chunks = await createTextChunks(
    text,
    section,
    personId,
    undefined,
    DOC_BUILD_CONFIG.PRIORITIES.CONTENT
  );

  // Apply works-specific boost
  chunks.forEach(chunk => {
    chunk.boost = SECTION_BOOST_CONFIG.works || 1.2;
  });

  return chunks;
}

// ============================================================================
// Main Document Building Function
// ============================================================================

/**
 * Builds complete document chunks from transformed person data.
 *
 * This is the primary function for converting person data into searchable chunks.
 * It coordinates biographical section building and work associations.
 * Now uses LangChain's Document and RecursiveCharacterTextSplitter for consistent chunking.
 *
 * @param person - Transformed person data
 * @param lang - Language code for content extraction
 * @returns Promise resolving to array of InternalChunkDoc objects ready for processing
 *
 * @example
 * ```typescript
 * const chunks = await buildPersonDocument(personData, 'en');
 * // Returns array of chunks like:
 * // [
 * //   { section: 'overview', content: '...', priority: 3, boost: 1.8 },
 * //   { section: 'bio', content: '...', priority: 2, boost: 1.3 }
 * // ]
 * ```
 */
export async function buildPersonDocument(
  person: Person,
  lang: Lang
): Promise<InternalChunkDoc[]> {
  try {
    // Basic validation
    if (!person || !person.id) {
      personLogger.warn(
        { personId: person?.id },
        'Validation failed: Invalid person object'
      );
      return [];
    }

    // Build all sections
    const sectionsResult = buildPersonSections(person);
    if (!sectionsResult.success) {
      personLogger.error(
        { errors: sectionsResult.errors, personId: person.id },
        'Sections building failed'
      );
      return [];
    }

    const sections = sectionsResult.data!;
    const chunks: InternalChunkDoc[] = [];

    // Create overview chunk from biography (highest priority)
    if (sections.bio) {
      const overviewChunk = await createPersonOverviewChunk(sections.bio);
      if (overviewChunk) {
        chunks.push(overviewChunk);
      }
    }

    // Create biographical chunks using LangChain splitter
    if (sections.bio) {
      const bioChunks = await createTextChunks(
        sections.bio,
        'bio',
        person.id.toString(),
        undefined,
        DOC_BUILD_CONFIG.PRIORITIES.CONTENT
      );
      chunks.push(...bioChunks);
    }

    // Create works chunks using LangChain splitter
    if (sections.works) {
      const worksChunks = await createPersonWorksChunk(
        sections.works,
        'works',
        person.id.toString()
      );
      chunks.push(...worksChunks);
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

    personLogger.debug(
      {
        personId: person.id,
        language: lang,
        chunksCreated: chunks.length,
        chunkTypes: [...new Set(chunks.map(c => c.section))],
      },
      'Document building completed'
    );

    return chunks;
  } catch (error) {
    personLogger.error(
      { error: (error as Error).message, personId: person.id },
      'Document building failed'
    );
    return [];
  }
}
