/**
 * @fileoverview TypeScript interfaces and types for RAG document building.
 *
 * This module contains all the type definitions used throughout the document
 * building pipeline, providing type safety and clear contracts between modules.
 *
 * @module types
 */

import type { ChunkDoc as BaseChunkDoc } from '../rag/types';

// ============================================================================
// Raw Data Interfaces
// ============================================================================

// Raw data interfaces are now imported from their respective type files
// No need to redefine them here - we use the canonical definitions

/**
 * Interface for raw ownership/provenance group data.
 * This represents nested ownership information from the source system.
 */
export interface RawOwnershipGroup {
  /** Allow any fields as ownership data structure varies */
  [key: string]: unknown;
}

// ============================================================================
// Processing Result Types
// ============================================================================

/**
 * Generic result type for operations that can succeed or fail.
 * Provides consistent error handling and optional warnings across the system.
 *
 * @template T The type of data returned on success
 */
export interface ProcessingResult<T> {
  /** Whether the operation succeeded */
  success: boolean;
  /** The result data (only present on success) */
  data?: T;
  /** Error messages (only present on failure) */
  errors?: string[];
  /** Warning messages (present on both success and failure) */
  warnings?: string[];
}

// ============================================================================
// Document Section Types
// ============================================================================

/**
 * Result of processing provenance information.
 * Contains extracted text and identified entities.
 */
export interface ProvenanceResult {
  /** The processed provenance text */
  text?: string;
  /** Extracted entity names from the provenance */
  entities?: string[];
}

/**
 * All sections extracted from an artwork for document chunking.
 * Each section represents a different aspect of the artwork information.
 */
export interface ArtworkSections {
  /** Artwork description and additional title information */
  description: string;
  /** Technical facts: medium, dimensions, dates, etc. */
  facts: string;
  /** Provenance/ownership history text */
  provenance?: string;
  /** Entities extracted from provenance text */
  provEntities?: string[];
  /** Literature and bibliography */
  literature?: string;
  /** Content description: artistic style, keywords, subjects */
  contentDescription?: string;
  /** Current location and exhibition information */
  currentLocation?: string;
  /** Object group and related artworks */
  objectGroup?: string;
}

/**
 * All sections extracted from a person for document chunking.
 * Contains biographical and works information.
 */
export interface PersonSections {
  /** Biographical information: name, dates, addresses, etc. */
  bio: string;
  /** List of associated artworks and exhibitions */
  works: string;
}

// ============================================================================
// Utility Configuration Types
// ============================================================================

/**
 * Configuration options for string collection operations.
 * Controls how strings are extracted from nested object structures.
 */
export interface StringCollectionOptions {
  /** Regular expressions to filter which object keys to include */
  keyFilters?: RegExp[];
  /** Maximum length of collected text before truncation */
  maxLength?: number;
  /** Whether to deduplicate collected strings */
  deduplicate?: boolean;
}

/**
 * Options for configuring chunk creation.
 * Controls how text content is broken into search-optimized chunks.
 */
export interface ChunkCreationOptions {
  /** The section type for the chunks */
  section: InternalChunkDoc['section'];
  /** Text content to be chunked */
  text?: string;
  /** Extracted entities to include in chunks */
  entities?: string[];
  /** Priority level for search ranking */
  priority?: number;
  /** Custom chunk size (overrides default) */
  chunkSize?: number;
  /** Custom overlap size (overrides default) */
  overlap?: number;
}

// ============================================================================
// Error Types
// ============================================================================

/**
 * Specialized error class for document processing operations.
 * Includes additional context information for debugging.
 */
export class DocumentProcessingError extends Error {
  constructor(
    message: string,
    /** Additional context information about the error */
    public context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'DocumentProcessingError';
  }
}

// ============================================================================
// Chunk Document Types
// ============================================================================

/**
 * Internal chunk document interface for building operations.
 * This is converted to the final ChunkDoc format by the orchestrator.
 */
export interface InternalChunkDoc {
  /** Section type for the chunk */
  section?: BaseChunkDoc['section'];
  /** Text content of the chunk */
  content: string;
  /** Extracted entities in this chunk */
  entities?: string[];
  /** Priority level for search ranking */
  priority?: number;
  /** Boost factor for search relevance */
  boost?: number;
  // External content specific fields
  sourceType?: 'wikipedia' | 'gnd' | 'ulan' | 'other';
  sourceUrl?: string;
  extractedAt?: Date;
}

// ============================================================================
// Re-exports for Convenience
// ============================================================================

/** Re-export common types from the main types module */
export type { ChunkDoc, Lang, SourceType } from '../rag/types';

/** Re-export raw data types from their canonical locations */
export type { RawArtworkData } from '../../app/types/artwork';
export type { RawPersonData } from '../../app/types/person';

