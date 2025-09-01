/**
 * @fileoverview Person-specific document building functions.
 *
 * This module handles the creation of searchable document chunks specifically
 * from person data. It processes biographical information, works associations,
 * and related person connections into optimized chunks for RAG search operations.
 *
 * @module person-document-builder
 */

import type { Lang, InternalChunkDoc, ChunkCreationOptions } from '../../types';
import type { Person } from '../../../../app/types/person';
import { DOC_BUILD_CONFIG, SECTION_BOOST_CONFIG } from '../../config';
import { buildPersonSections } from './person-section';
import { personLogger } from '@/app/lib/logger';

// ============================================================================
// Chunk Creation Utilities
// ============================================================================

/**
 * Creates an overview chunk for a person with high priority and boost.
 * This serves as the primary search entry point for the person.
 *
 * @param text - Biographical text for the overview
 * @param metadata - Additional metadata for context
 * @returns Overview chunk or null if creation fails
 */
function createPersonOverviewChunk(text: string): InternalChunkDoc | null {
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
 * Creates text chunks with specified configuration for person data.
 * Handles text splitting and chunk optimization for biographical content.
 *
 * @param options - Chunk creation options
 * @returns Array of text chunks
 */
function createPersonTextChunks(
  options: ChunkCreationOptions
): InternalChunkDoc[] {
  const chunks: InternalChunkDoc[] = [];

  if (!options.text || options.text.trim().length === 0) {
    return chunks;
  }

  const text = options.text.trim();
  const chunkSize = options.chunkSize || DOC_BUILD_CONFIG.CHUNK.DEFAULT_SIZE;

  // For biographical content, we often want to preserve paragraph structure
  if (text.length <= chunkSize * 1.5) {
    chunks.push({
      section: options.section,
      content: text,
      entities: options.entities || [],
      priority: options.priority || DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
    });
  } else {
    // Split on paragraphs first, then words if needed
    const paragraphs = text.split(/\n\s*\n/);
    let currentChunk = '';

    for (const paragraph of paragraphs) {
      if (
        (currentChunk + '\n\n' + paragraph).length > chunkSize &&
        currentChunk
      ) {
        chunks.push({
          section: options.section,
          content: currentChunk.trim(),
          entities: options.entities || [],
          priority: options.priority || DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
        });
        currentChunk = paragraph;
      } else {
        currentChunk = currentChunk
          ? currentChunk + '\n\n' + paragraph
          : paragraph;
      }
    }

    if (currentChunk) {
      chunks.push({
        section: options.section,
        content: currentChunk.trim(),
        entities: options.entities || [],
        priority: options.priority || DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
    }
  }

  return chunks;
}

/**
 * Creates a chunk from works information with special formatting.
 *
 * @param text - Works text content
 * @param section - Section type for the chunk
 * @returns Works chunk optimized for search
 */
function createPersonWorksChunk(
  text: string,
  section: InternalChunkDoc['section']
): InternalChunkDoc[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  return [
    {
      section,
      content: text.trim(),
      priority: DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      boost: SECTION_BOOST_CONFIG.works || 1.2,
    },
  ];
}

// ============================================================================
// Main Document Building Function
// ============================================================================

/**
 * Builds complete document chunks from transformed person data.
 *
 * This is the primary function for converting person data into searchable chunks.
 * It coordinates biographical section building and work associations.
 *
 * @param person - Transformed person data
 * @param lang - Language code for content extraction
 * @returns Array of InternalChunkDoc objects ready for processing
 *
 * @example
 * ```typescript
 * const chunks = buildPersonDocument(personData, 'en');
 * // Returns array of chunks like:
 * // [
 * //   { section: 'overview', content: '...', priority: 3, boost: 1.8 },
 * //   { section: 'bio', content: '...', priority: 2, boost: 1.3 }
 * // ]
 * ```
 */
export function buildPersonDocument(
  person: Person,
  lang: Lang
): InternalChunkDoc[] {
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
      const overviewChunk = createPersonOverviewChunk(sections.bio);
      if (overviewChunk) {
        chunks.push(overviewChunk);
      }
    }

    // Create biographical chunks
    if (sections.bio) {
      const bioChunks = createPersonTextChunks({
        section: 'bio',
        text: sections.bio,
        priority: DOC_BUILD_CONFIG.PRIORITIES.CONTENT,
      });
      chunks.push(...bioChunks);
    }

    // Create works chunks
    if (sections.works) {
      const worksChunks = createPersonWorksChunk(sections.works, 'works');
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
