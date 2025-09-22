/**
 * In-Memory Cache System for Kunsthaus Zürich Collection
 *
 * Provides a simple time-based caching mechanism for API responses and computed data.
 * Features TTL-based expiration, automatic cleanup, and server-side optimization.
 * Used primarily for caching search results, artwork data, and expensive computations.
 *
 * Key features:
 * - TTL-based expiration (default 5 minutes)
 * - Automatic cleanup of expired entries
 * - Type-safe generic interface
 * - Memory-efficient with automatic garbage collection
 * - Server-side only (disabled in browser)
 *
 * @fileoverview Simple in-memory cache with TTL support
 * @module lib/cache
 */

/**
 * Represents a cache entry with its data, creation timestamp, and time-to-live
 * @template T - The type of data being cached
 */
interface CacheEntry<T> {
  /** The cached data */
  data: T;
  /** Timestamp when the entry was created (in milliseconds) */
  timestamp: number;
  /** Time-to-live in milliseconds */
  ttl: number;
}

/**
 * Simple in-memory cache with TTL-based expiration.
 *
 * Provides basic cache operations with automatic cleanup of expired entries.
 * Optimized for server-side use with periodic cleanup processes.
 *
 * @class SimpleCache
 * @example
 * ```typescript
 * import { cache } from '@/app/lib/cache';
 *
 * // Store data with 10-minute TTL
 * cache.set('artworks:search:123', searchResults, 10 * 60 * 1000);
 *
 * // Retrieve cached data
 * const cached = cache.get<SearchResults>('artworks:search:123');
 * if (cached) {
 *   return cached; // Use cached data
 * }
 *
 * // Data not cached or expired, fetch fresh data
 * const fresh = await fetchSearchResults();
 * cache.set('artworks:search:123', fresh);
 * ```
 */
class SimpleCache {
  /** Internal Map storing cache entries */
  private cache = new Map<string, CacheEntry<any>>();

  /**
   * Store data in cache with specified TTL
   *
   * @template T - Type of data to cache
   * @param key - Unique cache key
   * @param data - Data to cache
   * @param ttl - Time-to-live in milliseconds (default: 5 minutes)
   *
   * @example
   * ```typescript
   * // Cache for 5 minutes (default)
   * cache.set('user:123', userData);
   *
   * // Cache for 1 hour
   * cache.set('config:global', config, 60 * 60 * 1000);
   * ```
   */
  set<T>(key: string, data: T, ttl: number = 5 * 60 * 1000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  /**
   * Retrieve data from cache if not expired
   *
   * Automatically removes expired entries when accessed.
   *
   * @template T - Expected type of cached data
   * @param key - Cache key to lookup
   * @returns Cached data if valid, null if not found or expired
   *
   * @example
   * ```typescript
   * const cachedResults = cache.get<SearchResults>('search:query:123');
   * if (cachedResults) {
   *   console.log('Cache hit!');
   *   return cachedResults;
   * }
   * console.log('Cache miss, fetching fresh data...');
   * ```
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const isExpired = Date.now() - entry.timestamp > entry.ttl;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  /**
   * Remove a specific entry from cache
   *
   * @param key - Cache key to remove
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Clear all cache entries
   *
   * Useful for cache invalidation or testing scenarios.
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Remove all expired entries from cache
   *
   * Called automatically every 5 minutes on server-side to prevent memory leaks.
   * Can also be called manually for immediate cleanup.
   *
   * @returns Number of entries cleaned up
   */
  cleanup(): number {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
        cleanedCount++;
      }
    }

    return cleanedCount;
  }

  /**
   * Get cache statistics for monitoring
   *
   * @returns Object with cache size and entry statistics
   */
  getStats(): {
    size: number;
    entries: { key: string; age: number; ttl: number; expired: boolean }[];
  } {
    const now = Date.now();
    const entries = Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      age: now - entry.timestamp,
      ttl: entry.ttl,
      expired: now - entry.timestamp > entry.ttl,
    }));

    return {
      size: this.cache.size,
      entries,
    };
  }
}

/**
 * Global cache instance for the application
 *
 * Use this singleton instance throughout the app for consistent caching behavior.
 * Automatic cleanup runs every 5 minutes on server-side only.
 */
export const cache = new SimpleCache();

/**
 * Server-side automatic cleanup process
 *
 * Runs every 5 minutes to remove expired entries and prevent memory leaks.
 * Only active on server-side (Node.js environment) and not during tests.
 */
if (typeof window === 'undefined' && process.env.NODE_ENV !== 'test') {
  setInterval(
    () => {
      const cleaned = cache.cleanup();
      if (cleaned > 0) {
        console.log(`Cache cleanup: removed ${cleaned} expired entries`);
      }
    },
    5 * 60 * 1000 // 5 minutes
  );
}
