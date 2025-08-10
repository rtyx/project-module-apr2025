import { createAwsOpenSearchClient } from './aws';
import { INDICES } from './search';

// Re-export the main functions for easier imports
export { searchArtworksWithFallback, searchArtistsWithFallback } from './fallback';
export { searchArtworks, searchArtists, INDICES } from './search';

// Create AWS OpenSearch client
const client = createAwsOpenSearchClient();

// Artwork mapping for Elasticsearch
export const ARTWORK_MAPPING = {
  properties: {
    id: { type: 'integer' },
    title: { 
      type: 'text',
      analyzer: 'standard',
      fielddata: true,
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    alternativeTitles: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    technique: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    dimensions: { type: 'text' },
    inventoryKey: { type: 'keyword' },
    credit: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
      }
    },
    editionNr: { type: 'text' },
    edition: { type: 'text' },
    acquisitionYear: { type: 'text' },
    category: { type: 'keyword' },
    systematics: { type: 'text' },
    dateFrom: { type: 'integer' },
    multimediaReference: { type: 'keyword' },
    hasImageInS3: { type: 'boolean' },
    duration: { type: 'text' },
    date: { type: 'text' },
    keywords: { type: 'keyword' },
    movements: { type: 'keyword' },
    place: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
      }
    },
    imageUrl: { type: 'keyword' },
    persons: { type: 'integer' },
    checked: { type: 'boolean' },
    personsDisplay: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    // Computed fields for better search
    searchText: {
      type: 'text',
      analyzer: 'standard',
      fields: {
        german: { type: 'text', analyzer: 'german' },
      }
    },
  }
};

// Artist mapping for Elasticsearch
export const ARTIST_MAPPING = {
  properties: {
    id: { type: 'integer' },
    first: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    name: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    birthPrefix: { type: 'text' },
    birthDate: { type: 'text' },
    birthPlace: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
      }
    },
    birthCountry: { type: 'keyword' },
    deathPrefix: { type: 'text' },
    deathDate: { type: 'text' },
    deathPlace: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
      }
    },
    deathCountry: { type: 'keyword' },
    lifeDataCombined: { type: 'text' },
    nationality: { type: 'keyword' },
    currentLocation: { type: 'text' },
    gender: { type: 'keyword' },
    type: { type: 'keyword' },
    // Computed fields for better search
    searchText: {
      type: 'text',
      analyzer: 'standard',
      fields: {
        german: { type: 'text', analyzer: 'german' },
      }
    },
  }
};

// Initialize Elasticsearch indices
export async function initializeIndices() {
  try {
    // Create artworks index
    const artworksIndexExists = await client.indexExists(INDICES.ARTWORKS);

    if (!artworksIndexExists) {
      await client.createIndex(INDICES.ARTWORKS, {
        mappings: ARTWORK_MAPPING,
        settings: {
          analysis: {
            analyzer: {
              german: {
                type: 'german'
              }
            }
          },
          // Increase max_result_window to allow pagination beyond 10,000 results
          index: {
            max_result_window: 50000
          }
        }
      });
      console.log('Created artworks index with increased max_result_window (50,000)');
    }

    // Create artists index
    const artistsIndexExists = await client.indexExists(INDICES.ARTISTS);

    if (!artistsIndexExists) {
      await client.createIndex(INDICES.ARTISTS, {
        mappings: ARTIST_MAPPING,
        settings: {
          analysis: {
            analyzer: {
              german: {
                type: 'german'
              }
            }
          },
          // Increase max_result_window to allow pagination beyond 10,000 results
          index: {
            max_result_window: 50000
          }
        }
      });
      console.log('Created artists index with increased max_result_window (50,000)');
    }
  } catch (error) {
    console.error('Error initializing Elasticsearch indices:', error);
    throw error;
  }
}

// Index all artworks
export async function indexArtworks(artworks: any[]) {
  try {
    const operations = artworks.flatMap((artwork) => [
      { index: { _index: INDICES.ARTWORKS, _id: artwork.id } },
      {
        ...artwork,
        searchText: [
          artwork.title,
          artwork.alternativeTitles,
          artwork.technique,
          artwork.credit,
          artwork.personsDisplay,
          artwork.place,
        ].filter(Boolean).join(' ')
      }
    ]);

    if (operations.length > 0) {
      const bulkBody = operations.map(op => JSON.stringify(op)).join('\n') + '\n';
      const result = await client.bulk(bulkBody);
      
      console.log(`Indexed ${artworks.length} artworks`);
      return result;
    }
  } catch (error) {
    console.error('Error indexing artworks:', error);
    throw error;
  }
}

// Index all artists
export async function indexArtists(artists: any[]) {
  try {
    const operations = artists.flatMap((artist) => [
      { index: { _index: INDICES.ARTISTS, _id: artist.id } },
      {
        ...artist,
        searchText: [
          artist.first,
          artist.name,
          artist.birthPlace,
          artist.birthCountry,
          artist.lifeDataCombined,
        ].filter(Boolean).join(' ')
      }
    ]);

    if (operations.length > 0) {
      const bulkBody = operations.map(op => JSON.stringify(op)).join('\n') + '\n';
      const result = await client.bulk(bulkBody);
      
      console.log(`Indexed ${artists.length} artists`);
      return result;
    }
  } catch (error) {
    console.error('Error indexing artists:', error);
    throw error;
  }
}

export { client };
