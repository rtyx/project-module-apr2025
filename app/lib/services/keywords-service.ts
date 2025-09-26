/**
 * Keywords Service
 *
 * Business logic for handling keyword-related operations including
 * retrieval and artwork count calculations. Abstracts database operations
 * and provides a clean interface for keyword management.
 */
import { apiLogger } from '@/app/lib/logger';
import { getDb } from '@/ingest/mongodb/config';
import { unstable_cache } from 'next/cache';

export interface KeywordWithCount {
  id: string;
  name: string;
  count: number;
}

interface KeywordDocument {
  _id?: string;
  name_en: string;
  name_de: string;
  nodeId?: string;
}

/**
 * Service class for keyword-related operations
 */
export class KeywordsService {
  private readonly keywordsCollectionName = 'keywords';
  private readonly artworksCollectionName = 'artworks';

  /**
   * Retrieves all keywords with their associated artwork counts
   * Uses an efficient aggregation pipeline to avoid N+1 queries
   * Results are cached for improved performance using Next.js unstable_cache
   *
   * @returns Promise<KeywordWithCount[]> Keywords sorted by count (desc) then name (asc)
   */
  async getKeywordsWithCounts(): Promise<KeywordWithCount[]> {
    // Create a cached function for keywords
    const getCachedKeywords = unstable_cache(() => this.fetchKeywordsFromDatabase(), ['keywords'], {
      tags: ['keywords'],
      revalidate: 3600, // 1 hour
    });

    return getCachedKeywords();
  }

  /**
   * Internal method to fetch keywords from a database
   */
  private async fetchKeywordsFromDatabase(): Promise<KeywordWithCount[]> {
    try {
      const db = await getDb();
      const keywordsCollection = db.collection<KeywordDocument>(this.keywordsCollectionName);
      const artworksCollection = db.collection(this.artworksCollectionName);

      // Get all keywords
      const keywords = await keywordsCollection.find({}).toArray();

      if (!keywords.length) {
        return [];
      }

      // Get counts for all keywords in a single aggregation query
      const keywordCounts = await artworksCollection
        .aggregate([
          {
            $unwind: '$ObjContentDescriptionGrp',
          },
          {
            $match: {
              'ObjContentDescriptionGrp.ObjKeyWordVoc.LabelTxt_de': {
                $in: keywords.map(k => k.name_de).filter(Boolean),
              },
            },
          },
          {
            $group: {
              _id: '$ObjContentDescriptionGrp.ObjKeyWordVoc.LabelTxt_de',
              count: { $sum: 1 },
            },
          },
        ])
        .toArray();

      // Create a count map for efficient lookup
      const countMap = new Map(keywordCounts.map(item => [item._id, item.count]));

      // Combine keywords with their counts
      const keywordsWithCounts = keywords.map(keyword => ({
        id: keyword.nodeId || keyword.name_de,
        name: keyword.name_de || keyword.name_en,
        count: countMap.get(keyword.name_de) || 0,
      }));

      // Sort by count descending, then by name ascending
      keywordsWithCounts.sort((a, b) => {
        if (b.count !== a.count) {
          return b.count - a.count;
        }
        return a.name.localeCompare(b.name);
      });

      return keywordsWithCounts;
    } catch (error) {
      apiLogger.error({ error }, 'Error in KeywordsService.getKeywordsWithCounts');
      throw new Error('Failed to fetch keywords with counts');
    }
  }
}
