/**
 * @fileoverview Configuration constants for document building.
 *
 * This module centralizes configuration values used throughout the document building
 * pipeline, including chunk sizes, priorities, and boost factors for search ranking.
 *
 * @module config
 */

// ============================================================================
// Document Processing Configuration
// ============================================================================

/**
 * Core configuration constants for document building operations.
 * These values control chunking, text limits, and priority assignments.
 */
export const DOC_BUILD_CONFIG = {
  /** Chunk creation parameters */
  CHUNK: {
    /** Default size for text chunks in characters */
    DEFAULT_SIZE: 1200,
    /** Default overlap between chunks in characters */
    DEFAULT_OVERLAP: 80,
  },

  /** Text splitter configuration for LangChain */
  TEXT_SPLITTER: {
    /** Chunk size for RecursiveCharacterTextSplitter */
    CHUNK_SIZE: 1200,
    /** Overlap size for RecursiveCharacterTextSplitter */
    CHUNK_OVERLAP: 80,
    /** Separators for text splitting */
    SEPARATORS: ['\n\n', '\n', '. ', ' ', ''] as string[],
  },

  /** Various text processing limits */
  LIMITS: {
    /** Maximum characters for collected text operations */
    MAX_COLLECTED_TEXT: 8000,
  },

  /** Priority levels for search ranking (higher = more important) */
  PRIORITIES: {
    /** Overview sections - most important for search */
    OVERVIEW: 3,
    /** Standard content sections */
    CONTENT: 2,
    /** Provenance and specialized sections */
    PROVENANCE: 1,
  },
} as const;

/**
 * Configuration for section-specific boosting in search results.
 * Higher numbers indicate higher importance for search ranking.
 */
export const SECTION_BOOST_CONFIG = {
  /** Most important: concise overview information */
  overview: 1.8,
  /** Important: detailed descriptions */
  description: 1.5,
  
  // Refactored facts sections - more granular and semantically coherent
  /** Physical characteristics: date, material, dimensions, inscriptions */
  'facts-physical': 1.4,
  /** Identifiers: object numbers, inventory numbers, encoded IDs */
  'facts-identifiers': 1.3,
  /** Collection info: creditline, location, work counts */
  'facts-collection': 1.3,
  /** Classification: style, subject, type, place descriptors */
  'facts-classification': 1.4,
  
  // Refactored provenance sections
  /** Historical ownership timeline with names and dates */
  'provenance-timeline': 1.3,
  /** Curatorial status, review notes, provenance category */
  'provenance-status': 1.2,
  /** Specialized: extracted entities and actors */
  'provenance-actors': 1.2,
  
  // Literature sections
  /** Individual literature entries */
  literature: 1.4,
  /** Consolidated literature overview */
  'literature-all': 1.5,
  
  /** Content description and artistic analysis */
  'content-description': 1.3,
  /** Current location and exhibition info */
  'current-location': 1.2,
  /** Object group and related artworks */
  'object-group': 1.1,
  
  // Person-specific sections (kept for compatibility)
  /** Standard: biographical information */
  bio: 1.3,
  /** Standard: associated works */
  works: 1.1,
} as const;
