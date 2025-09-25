/**
 * Solr Data Transformation Utilities
 *
 * This module contains functions for transforming raw Solr data into
 * our application's standardized data structures.
 */

import { Artwork } from '../../types/artwork';
import { Person } from '../../types/person';
import { RawSolrDocument } from './types';

/**
 * Transform raw Solr document directly to Artwork interface
 *
 * Converts raw Solr document data directly into the standardized Artwork interface
 * used throughout the application. This combines the field mapping from RawSolrDocument
 * to SolrArtwork and the transformation from SolrArtwork to Artwork into a single step.
 *
 * @param rawDoc - Raw document from Solr response
 * @returns Transformed artwork object matching the Artwork interface
 *
 * @example
 * ```typescript
 * const rawDoc = { oid: '12345', title_s: 'Mona Lisa', ... };
 * const artwork = transformRawSolrDocumentToArtwork(rawDoc);
 * // Returns: { id: 12345, title: 'Mona Lisa', ... }
 * ```
 */
export function transformRawSolrDocumentToArtwork(rawDoc: RawSolrDocument): Artwork {
  return {
    // Core identification
    id: parseInt(rawDoc.oid) || 0,
    onView: rawDoc.on_view_s_en_s === 'true',

    // Image URL for frontend compatibility
    imageUrl: rawDoc.img_s ? `https://collection.kunsthaus.ch/${rawDoc.img_s}` : null,

    // Artistic movements for frontend compatibility
    movements: rawDoc.art_currenc_en_ss || [],

    // Person display for frontend compatibility
    personsDisplay: rawDoc.person_list_en_s || '',

    // Person IDs for filtering
    persons: rawDoc.person_ns || [],

    // Basic information
    title: rawDoc.title_s || '',
    titleFurther: rawDoc.title_further_en_s || '',
    titleDate: rawDoc.title_date_en_s || '',
    date: rawDoc.date_en_s || '',
    dateSort: rawDoc.date_n?.toString() || '',
    personSort: rawDoc.person_masonry_en_s || '',

    briefDescription: null, // brief_description_en_s not available in RawSolrDocument
    briefDescriptionSource: null,

    // Technical details
    materialTechnique: rawDoc.material_tech_en_s || '',
    dimensions: '', // dimensions_en_s not available in RawSolrDocument
    creditline: rawDoc.creditline_en_s || '',
    inscription: '',
    inscriptionsMarks: '',

    editionNumber: null,
    edition: null,

    objectNumber: rawDoc.number_s || '',
    acquisitionYear: rawDoc.acquisition_year_s || '',

    literature: rawDoc.literature_s || '',

    // Location and status
    currentLocationLabel: '',
    currentLocation: {
      location: rawDoc.location_en_ss?.join(', ') || '',
      text: rawDoc.location_en_ss?.join(', ') || '',
    },

    recentAcquisition: rawDoc.recent_acquisition_s === 'true' || false,
    personListLabel: '',
    personList: rawDoc.person_list_en_s || '',
    personMasonry: '',
    multiplePersons: rawDoc.person_ns ? rawDoc.person_ns.length > 1 : false,
    duration: null, // duration_en_s not available in RawSolrDocument

    objectWorksCount: '',
    personWorksCount: '',

    // Provenance information
    provenanceWithoutDate: '',
    aboutProvenance: null,
    provenanceCategory: null,
    provenancePlaceholder: null,
    provenanceInternetPublic: false,
    provenanceLit: undefined,

    encodedId: rawDoc.encoded_id_s || '',
    otherNumber: null,

    bernerAmpel: null,
    locationCount: 0,
    lastModified: rawDoc.modified || '',

    // Reference structures - map from Solr image data
    multimediaRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    multimediaMainImageRef: {
      module: '',
      totalSizeLnu: 0,
      items: rawDoc.img_s
        ? [
            {
              referencedId: 0,
              thumbnails: [
                {
                  default: true,
                  sizes: {
                    extraSmallUri: rawDoc.thumb_s
                      ? `https://collection.kunsthaus.ch/${rawDoc.thumb_s}`
                      : '',
                    smallUri: rawDoc.thumb_s
                      ? `https://collection.kunsthaus.ch/${rawDoc.thumb_s}`
                      : '',
                    mediumUri: rawDoc.img_s
                      ? `https://collection.kunsthaus.ch/${rawDoc.img_s}`
                      : '',
                    largeUri: rawDoc.img_s ? `https://collection.kunsthaus.ch/${rawDoc.img_s}` : '',
                    extraLargeUri: rawDoc.img_s?.includes('extra-large')
                      ? `https://collection.kunsthaus.ch/${rawDoc.img_s}`
                      : '', // No extra large available in raw doc
                  },
                  lastModified: rawDoc.modified,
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
    inventoryNumber: rawDoc.number_s || '',
  };
}

/**
 * Transform raw Solr document directly to Person interface
 *
 * Converts raw Solr document data directly into the standardized Person interface
 * used throughout the application. This combines the field mapping from RawSolrDocument
 * to SolrPerson and the transformation from SolrPerson to Person into a single step.
 *
 * @param rawDoc - Raw document from Solr response
 * @returns Transformed person object matching the Person interface
 *
 * @example
 * ```typescript
 * const rawDoc = { oid: '12345', name_en_s: 'Leonardo da Vinci', ... };
 * const person = transformRawSolrDocumentToPerson(rawDoc);
 * // Returns: { id: 12345, name: 'Leonardo da Vinci', ... }
 * ```
 */
export function transformRawSolrDocumentToPerson(rawDoc: RawSolrDocument): Person {
  return {
    id: parseInt(rawDoc.oid) || 0,
    name: rawDoc.name_en_s || rawDoc.name_de_s || '',
    nameSort: rawDoc.name_en_s || rawDoc.name_de_s || '',
    dates: rawDoc.date_en_s || rawDoc.date_de_s || '',
    birthYear: rawDoc.birth_year_n ?? undefined,
    lastModified: rawDoc.modified || '',
    gndLink: undefined,
    externalUrls: [],

    // Reference structures
    artworksRef: {
      module: 'Object',
      totalSizeLnu: (rawDoc.objects_ns || []).length,
      items: (rawDoc.objects_ns || []).map((objectId: number) => ({
        referencedId: objectId,
        dateYear: '',
        onView: false,
        title: '',
        thumbnails: [],
      })),
    },
    personsRef: {
      module: 'Person',
      totalSizeLnu: 0,
      items: [],
    },
  };
}
