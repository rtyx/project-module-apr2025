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
 * 
 * Refactored to provide more granular, semantically coherent chunks:
 * - Facts are split into physical, identifiers, collection, and classification
 * - Provenance is split into timeline and status
 * - Literature provides both individual entries and consolidated overview
 */
export interface ArtworkSections {
  /** Artwork description and additional title information */
  description: string;
  
  // Refactored facts sections - more granular and semantically coherent
  /** Physical characteristics: date, material, dimensions, inscriptions */
  factsPhysical?: string;
  /** Identifiers: object numbers, inventory numbers, encoded IDs */
  factsIdentifiers?: string;
  /** Collection info: creditline, location, work counts */
  factsCollection?: string;
  /** Classification: style, subject, type, place descriptors */
  factsClassification?: string;
  
  // Refactored provenance sections
  /** Historical ownership timeline with names and dates */
  provenanceTimeline?: string;
  /** Curatorial status, review notes, provenance category */
  provenanceStatus?: string;
  /** Entities extracted from provenance text */
  provEntities?: string[];
  
  // Literature sections
  /** Individual literature entries (for individual chunking) */
  literature?: string;
  /** Consolidated literature overview (all entries joined) */
  literatureAll?: string;
  
  /** Content description: artistic style, keywords, subjects */
  contentDescription?: string;
  /** Current location and exhibition information */
  currentLocation?: string;
  /** Object group and related artworks */
  objectGroup?: string;
  
  // Additional metadata fields (from previous refactoring)
  /** List of all provenance sources */
  provenanceSources?: string[];
  /** Combined inventoryNumber, encodedId, otherNumber */
  identifiers?: string;
  /** Summary of artist(s) from personRef/personMultipleRef */
  people?: string;
  /** Photocredit + internetVoc.label + usage flag */
  mediaRights?: string;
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
  sourceType?: 'wikipedia' | 'gnd' | 'ulan' | 'other' | 'sikart';
  sourceUrl?: string;
  extractedAt?: Date;
}

// ============================================================================
// Re-exports for Convenience
// ============================================================================

/** Re-export common types from the main types module */
export type { ChunkDoc, Lang, SourceType } from '../rag/types';

/** Re-export raw data types from their canonical locations */

export type { RawArtworkData } from "@/mongodb/types/artwork";
export type { RawPersonData } from "@/mongodb/types/person";

