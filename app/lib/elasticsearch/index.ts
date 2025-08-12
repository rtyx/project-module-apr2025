import { createAwsOpenSearchClient } from './aws';
import { INDICES } from './search';

// Re-export the main functions for easier imports
export { searchArtworks, searchArtists, INDICES } from './search';

// Create AWS OpenSearch client
const client = createAwsOpenSearchClient();

// Object (Artwork) mapping for Elasticsearch - updated for new schema
export const OBJECT_MAPPING = {
  properties: {
    id: { type: 'integer' },
    // Core object information
    titleTxt: { 
      type: 'text',
      analyzer: 'standard',
      fielddata: true,
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    titleDateEn: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    titleDateDe: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    titleFurtherEn: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    titleFurtherDe: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    
    // Dates and chronology
    dateEn: { type: 'text' },
    dateDe: { type: 'text' },
    dateSort: { type: 'text' },
    
    // Descriptions
    briefDescriptionEn: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    briefDescriptionDe: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    
    // Technical details
    materialTechniqueEn: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    materialTechniqueDe: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    dimensionsEn: { type: 'text' },
    dimensionsDe: { type: 'text' },
    durationEn: { type: 'text' },
    durationDe: { type: 'text' },
    
    // Credits and inscriptions
    creditlineEn: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
      }
    },
    creditlineDe: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
      }
    },
    
    // Inventory and identification
    inventoryKey: { type: 'keyword' },
    objectNumber: { type: 'text' },
    acquisitionYear: { type: 'text' },
    
    // Artist and person information
    personSort: { type: 'text' },
    personListEn: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    personListDe: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    multiplePersons: { type: 'boolean' },
    
    // Category and systematic relationships
    categoryId: { type: 'integer' },
    systematicId: { type: 'integer' },
    
    // Multimedia information
    hasImageInS3: { type: 'boolean' },
    imageUrl: { type: 'keyword' },
    
    // Computed fields for backward compatibility and search
    title: { 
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
    credit: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
      }
    },
    date: { type: 'text' },
    duration: { type: 'text' },
    persons: { type: 'integer' },
    personsDisplay: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    keywords: { type: 'keyword' },
    movements: { type: 'keyword' },
    place: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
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

// Person (Artist) mapping for Elasticsearch - updated for new schema
export const PERSON_MAPPING = {
  properties: {
    id: { type: 'integer' },
    nameEn: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    nameDe: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    dateEn: { type: 'text' },
    dateDe: { type: 'text' },
    birthYear: { type: 'integer' },
    gndLink: { type: 'keyword' },
    sortName: { 
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' },
        german: { type: 'text', analyzer: 'german' },
      }
    },
    
    // Computed fields for backward compatibility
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
    // Create objects index (replaces artworks)
    const objectsIndexExists = await client.indexExists(INDICES.ARTWORKS);

    if (!objectsIndexExists) {
      await client.createIndex(INDICES.ARTWORKS, {
        mappings: OBJECT_MAPPING,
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
      console.log('Created objects index with increased max_result_window (50,000)');
    }

    // Create persons index (replaces artists)
    const personsIndexExists = await client.indexExists(INDICES.ARTISTS);

    if (!personsIndexExists) {
      await client.createIndex(INDICES.ARTISTS, {
        mappings: PERSON_MAPPING,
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
      console.log('Created persons index with increased max_result_window (50,000)');
    }
  } catch (error) {
    console.error('Error initializing Elasticsearch indices:', error);
    throw error;
  }
}

// Index all objects (artworks) - updated for new schema
export async function indexObjects(objects: any[]) {
  try {
    const operations = objects.flatMap((object) => [
      { index: { _index: INDICES.ARTWORKS, _id: object.id } },
      {
        ...object,
        // Computed fields for backward compatibility
        title: object.titleTxt || object.titleDateEn || object.titleDateDe,
        technique: object.materialTechniqueEn || object.materialTechniqueDe,
        dimensions: object.dimensionsEn || object.dimensionsDe,
        credit: object.creditlineEn || object.creditlineDe,
        date: object.dateEn || object.dateDe,
        duration: object.durationEn || object.durationDe,
        persons: object.personReferences?.map((pr: any) => pr.personId) || [],
        personsDisplay: object.personListEn || object.personListDe,
        keywords: object.contentDescriptions
          ?.filter((cd: any) => cd.keyword)
          .map((cd: any) => cd.keyword.nameEn || cd.keyword.nameDe) || [],
        movements: object.contentDescriptions
          ?.filter((cd: any) => cd.artisticMovement)
          .map((cd: any) => cd.artisticMovement.nameEn || cd.artisticMovement.nameDe) || [],
        place: object.contentDescriptions
          ?.find((cd: any) => cd.place)?.place?.nameEn || 
          object.contentDescriptions
            ?.find((cd: any) => cd.place)?.place?.nameDe || null,
        // Set hasImageInS3 based on multimediaItems (the reliable source)
        hasImageInS3: !!(object.multimediaItems && object.multimediaItems.length > 0),
        // Set multimediaReference to artwork ID (since S3 uses artwork ID)
        multimediaReference: object.multimediaItems && object.multimediaItems.length > 0 ? 
          `${object.id}.jpg` : null,
        // Computed search text
        searchText: [
          object.titleTxt,
          object.titleDateEn,
          object.titleDateDe,
          object.materialTechniqueEn,
          object.materialTechniqueDe,
          object.creditlineEn,
          object.creditlineDe,
          object.briefDescriptionEn,
          object.briefDescriptionDe,
          object.personListEn,
          object.personListDe,
        ].filter(Boolean).join(' ')
      }
    ]);

    if (operations.length > 0) {
      const bulkBody = operations.map(op => JSON.stringify(op)).join('\n') + '\n';
      const result = await client.bulk(bulkBody);
      
      console.log(`Indexed ${objects.length} objects`);
      return result;
    }
  } catch (error) {
    console.error('Error indexing objects:', error);
    throw error;
  }
}

// Index all persons (artists) - updated for new schema
export async function indexPersons(persons: any[]) {
  try {
    const operations = persons.flatMap((person) => [
      { index: { _index: INDICES.ARTISTS, _id: person.id } },
      {
        ...person,
        // Computed fields for backward compatibility
        first: person.nameEn?.split(' ')[0] || null,
        name: person.nameEn || person.nameDe,
        // Computed search text
        searchText: [
          person.nameEn,
          person.nameDe,
          person.sortName,
          person.dateEn,
          person.dateDe,
        ].filter(Boolean).join(' ')
      }
    ]);

    if (operations.length > 0) {
      const bulkBody = operations.map(op => JSON.stringify(op)).join('\n') + '\n';
      const result = await client.bulk(bulkBody);
      
      console.log(`Indexed ${persons.length} persons`);
      return result;
    }
  } catch (error) {
    console.error('Error indexing persons:', error);
    throw error;
  }
}

// Keep backward compatibility aliases
export const indexArtworks = indexObjects;
export const indexArtists = indexPersons;

export { client };
