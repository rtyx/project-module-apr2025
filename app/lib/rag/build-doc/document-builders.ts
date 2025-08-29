/**
 * @fileoverview Shared document building utilities.
 * 
 * This module provides shared utilities for document chunk optimization and quality
 * assessment that are used by both artwork and person document builders.
 * 
 * @module document-builders
 */

import type { InternalChunkDoc } from './types';

// ============================================================================
// Chunk Optimization Functions
// ============================================================================

/**
 * Optimizes an array of chunks by removing duplicates and sorting by importance.
 * 
 * This function performs optimization passes:
 * - Removes duplicate chunks (same content)
 * - Sorts by priority and boost factors for better search ranking
 * 
 * @param chunks - Array of chunks to optimize
 * @returns Optimized array of unique chunks, sorted by importance
 * 
 * @example
 * ```typescript
 * const optimized = optimizeChunks(rawChunks);
 * // Returns deduplicated array sorted by priority/boost
 * ```
 */
export function optimizeChunks(chunks: InternalChunkDoc[]): InternalChunkDoc[] {
  if (!chunks || chunks.length === 0) {
    return [];
  }

  // Remove duplicates based on content
  const seen = new Set<string>();
  const uniqueChunks = chunks.filter(chunk => {
    const content = chunk.content.trim().toLowerCase();
    if (seen.has(content)) {
      return false;
    }
    seen.add(content);
    return true;
  });

  // Sort by priority (higher first), then by boost factor
  // Keep ALL unique chunks - let the RAG system decide relevance
  return uniqueChunks.sort((a, b) => {
    const priorityDiff = (b.priority || 0) - (a.priority || 0);
    if (priorityDiff !== 0) {
      return priorityDiff;
    }
    return (b.boost || 1) - (a.boost || 1);
  });
}

