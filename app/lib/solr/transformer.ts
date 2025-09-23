/**
 * Solr Data Transformation Utilities
 *
 * This module contains functions for transforming raw Solr data into
 * our application's standardized data structures.
 */

/**
 * Transform Solr artwork data to match our existing Artwork interface
 *
 * Converts raw artwork data from Solr search results into the standardized
 * Artwork interface used throughout the application. Handles all field
 * mappings, default values, and data type conversions.
 *
 * @param solrArtwork - Raw artwork data from Solr
 * @returns Transformed artwork object matching the Artwork interface
 *
 * @example
 * ```typescript
 * const solrData = { oid: '12345', title: 'Mona Lisa', ... };
 * const artwork = transformSolrArtwork(solrData);
 * // Returns: { id: 12345, title: 'Mona Lisa', ... }
 * ```
 */
export function transformSolrArtwork(solrArtwork: any) {
  return {
    // Core identification
    id: parseInt(solrArtwork.oid) || 0,
    onView: solrArtwork.onView || false,

    // Image URL for frontend compatibility
    imageUrl: solrArtwork.imageUrl || null,

    // Artistic movements for frontend compatibility
    movements: solrArtwork.artisticMovements || [],

    // Person display for frontend compatibility
    personsDisplay: solrArtwork.personList || '',

    // Basic information
    title: solrArtwork.title || '',
    titleFurther: solrArtwork.titleFurther || '',
    titleDate: solrArtwork.titleDate || '',
    date: solrArtwork.date || '',
    dateSort: solrArtwork.dateSort || '',
    personSort: solrArtwork.personSort || '',

    briefDescription: solrArtwork.briefDescription || null,
    briefDescriptionSource: null,

    // Technical details
    materialTechnique: solrArtwork.materialTechnique || '',
    dimensions: solrArtwork.dimensions || '',
    creditline: solrArtwork.creditline || '',
    inscription: '',
    inscriptionsMarks: '',

    editionNumber: null,
    edition: null,

    objectNumber: solrArtwork.objectNumber || '',
    acquisitionYear: solrArtwork.acquisitionYear || '',

    literature: solrArtwork.literature || '',

    // Location and status
    currentLocationLabel: '',
    currentLocation: {
      location: solrArtwork.location?.join(', ') || '',
      text: solrArtwork.location?.join(', ') || '',
    },

    recentAcquisition: solrArtwork.recentAcquisition || false,
    personListLabel: '',
    personList: solrArtwork.personList || '',
    personMasonry: '',
    multiplePersons: solrArtwork.multiplePersons || false,
    duration: solrArtwork.duration || null,

    objectWorksCount: '',
    personWorksCount: '',

    // Provenance information
    provenanceWithoutDate: '',
    aboutProvenance: null,
    provenanceCategory: null,
    provenancePlaceholder: null,
    provenanceInternetPublic: false,
    provenanceLit: undefined,

    encodedId: solrArtwork.encodedId || '',
    otherNumber: null,

    bernerAmpel: null,
    locationCount: 0,
    lastModified: solrArtwork.lastModified,

    // Reference structures - map from Solr image data
    multimediaRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    multimediaMainImageRef: {
      module: '',
      totalSizeLnu: 0,
      items: solrArtwork.imageUrl
        ? [
            {
              referencedId: 0,
              thumbnails: [
                {
                  default: true,
                  sizes: {
                    extraSmallUri: solrArtwork.thumbnailUrl || '',
                    smallUri: solrArtwork.thumbnailUrl || '',
                    mediumUri: solrArtwork.imageUrl || '',
                    largeUri: solrArtwork.imageUrl || '',
                    extraLargeUri: solrArtwork.extraLargeImageUrl || '',
                  },
                  lastModified: solrArtwork.lastModified,
                },
              ],
              photocredit: '',
              usage: true,
              internetVoc: { nodeId: 0, label: '' },
            },
          ]
        : [],
    },
    personRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    personMultipleRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    contentDescription: [],
    objectARef: { module: '', totalSizeLnu: 0, items: [] },
    objectBRef: { module: '', totalSizeLnu: 0, items: [] },
    ownership: [],
    objectGroupRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    ownershipStatus: [],
    onlineCollectionRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    objectAMulRef: [],
    objectBMulRef: [],

    // Optional extras
    inventoryNumber: solrArtwork.inventoryKey || '',
  };
}
