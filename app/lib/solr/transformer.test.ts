/**
 * Tests for Solr Data Transformation Utilities
 *
 * This module contains comprehensive tests for the transformer functions
 * that convert raw Solr data into our application's standardized data structures.
 */

import { transformRawSolrDocumentToArtwork, transformRawSolrDocumentToPerson } from './transformer';
import { RawSolrDocument } from './types';

describe('transformer', () => {
  describe('transformRawSolrDocumentToArtwork', () => {
    it('should transform a complete RawSolrDocument object correctly', () => {
      const rawDoc: RawSolrDocument = {
        id: 'artwork-123',
        type: 'Object',
        oid: '12345',
        lang: ['en'],
        modified: '2023-01-01T00:00:00Z',
        thumb_s: 'thumb.jpg',
        img_s: 'image.jpg',
        title_s: 'Mona Lisa',
        person_ns: [123, 456],
        number_s: '779',
        acquisition_year_s: '1797',
        literature_s: 'Vasari, Lives of the Artists',
        provenance_ss: ['Royal Collection', 'Napoleon'],
        source_ss: ['Museum records'],
        encoded_id_s: 'encoded-123',
        group_ref_ns: [789],
        on_view_test_s: 'yes',
        recent_acquisition_s: 'false',
        date_n: 1503,
        on_view_s_en_s: 'true',
        person_name_en_ss: ['Leonardo da Vinci'],
        person_date_en_ss: ['1452-1519'],
        title_further_en_s: 'Portrait of Lisa Gherardini',
        material_tech_en_s: 'Oil on poplar panel',
        creditline_en_s: 'Musée du Louvre, Paris',
        person_masonry_en_s: 'Leonardo da Vinci',
        title_date_en_s: '1503-1519',
        person_list_en_s: 'Leonardo da Vinci',
        date_en_s: '1503-1519',
        category_en_s: 'Painting',
        name_en_s: 'Leonardo da Vinci',
        name_de_s: 'Leonardo da Vinci',
        birth_year_n: 1452,
        objects_ns: [123, 456],
        systematics_en_s: 'Renaissance',
        art_currenc_en_ss: ['Renaissance', 'High Renaissance'],
        location_en_ss: ['Musée du Louvre', 'Paris'],
        key_word_de_ss: ['portrait', 'woman', 'smile'],
        on_view_s_de_s: 'ja',
        person_name_de_ss: ['Leonardo da Vinci'],
        person_date_de_ss: ['1452-1519'],
        title_further_de_s: 'Porträt der Lisa Gherardini',
        material_tech_de_s: 'Öl auf Pappelholz',
        creditline_de_s: 'Musée du Louvre, Paris',
        person_masonry_de_s: 'Leonardo da Vinci',
        title_date_de_s: '1503-1519',
        person_list_de_s: 'Leonardo da Vinci',
        date_de_s: '1503-1519',
        category_de_s: 'Gemälde',
        systematics_de_s: 'Renaissance',
        art_currenc_de_ss: ['Renaissance', 'Hochrenaissance'],
        location_de_ss: ['Musée du Louvre', 'Paris'],
        _version_: 1,
        score: 0.95,
      };

      const result = transformRawSolrDocumentToArtwork(rawDoc);

      expect(result).toEqual({
        id: 12345,
        onView: true,
        imageUrl: 'https://collection.kunsthaus.ch/image.jpg',
        movements: ['Renaissance', 'High Renaissance'],
        personsDisplay: 'Leonardo da Vinci',
        title: 'Mona Lisa',
        titleFurther: 'Portrait of Lisa Gherardini',
        titleDate: '1503-1519',
        date: '1503-1519',
        dateSort: '1503',
        personSort: 'Leonardo da Vinci',
        briefDescription: null,
        briefDescriptionSource: null,
        materialTechnique: 'Oil on poplar panel',
        dimensions: '',
        creditline: 'Musée du Louvre, Paris',
        inscription: '',
        inscriptionsMarks: '',
        editionNumber: null,
        edition: null,
        objectNumber: '779',
        acquisitionYear: '1797',
        literature: 'Vasari, Lives of the Artists',
        currentLocationLabel: '',
        currentLocation: {
          location: 'Musée du Louvre, Paris',
          text: 'Musée du Louvre, Paris',
        },
        recentAcquisition: false,
        personListLabel: '',
        personList: 'Leonardo da Vinci',
        personMasonry: '',
        multiplePersons: true,
        duration: null,
        objectWorksCount: '',
        personWorksCount: '',
        provenanceWithoutDate: '',
        aboutProvenance: null,
        provenanceCategory: null,
        provenancePlaceholder: null,
        provenanceInternetPublic: false,
        provenanceLit: undefined,
        encodedId: 'encoded-123',
        otherNumber: null,
        bernerAmpel: null,
        locationCount: 0,
        lastModified: '2023-01-01T00:00:00Z',
        multimediaRef: {
          module: '',
          totalSizeLnu: 0,
          items: [],
        },
        multimediaMainImageRef: {
          module: '',
          totalSizeLnu: 0,
          items: [
            {
              referencedId: 0,
              thumbnails: [
                {
                  default: true,
                  sizes: {
                    extraSmallUri: 'https://collection.kunsthaus.ch/thumb.jpg',
                    smallUri: 'https://collection.kunsthaus.ch/thumb.jpg',
                    mediumUri: 'https://collection.kunsthaus.ch/image.jpg',
                    largeUri: 'https://collection.kunsthaus.ch/image.jpg',
                    extraLargeUri: '',
                  },
                  lastModified: '2023-01-01T00:00:00Z',
                },
              ],
              photocredit: '',
              usage: true,
              internetVoc: { nodeId: 0, label: '' },
            },
          ],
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
        inventoryNumber: '779',
      });
    });

    it('should handle minimal RawSolrDocument object with null values', () => {
      const rawDoc: RawSolrDocument = {
        id: 'artwork-456',
        oid: '456',
        title: null,
        titleDate: null,
        titleFurther: null,
        date: null,
        dateSort: null,
        briefDescription: null,
        materialTechnique: null,
        dimensions: null,
        duration: null,
        creditline: null,
        inventoryKey: null,
        objectNumber: null,
        acquisitionYear: null,
        personSort: null,
        personList: null,
        multiplePersons: null,
        category: null,
        systematic: null,
        artisticMovements: [],
        keywords: [],
        location: [],
        provenance: [],
        literature: null,
        source: [],
        onView: null,
        recentAcquisition: null,
        thumbnailUrl: null,
        imageUrl: null,
        extraLargeImageUrl: null,
        lastModified: null,
        score: null,
        persons: [],
        personNames: [],
        personDates: [],
        encodedId: null,
        groupRefs: [],
        onViewTest: null,
      };

      const result = transformRawSolrDocumentToArtwork(rawDoc);

      expect(result.id).toBe(456);
      expect(result.title).toBe('');
      expect(result.onView).toBe(false);
      expect(result.imageUrl).toBeNull();
      expect(result.movements).toEqual([]);
      expect(result.personsDisplay).toBe('');
      expect(result.multimediaMainImageRef.items).toEqual([]);
    });

    it('should handle empty string values correctly', () => {
      const rawDoc: RawSolrDocument = {
        id: 'artwork-789',
        oid: '789',
        title: '',
        titleDate: '',
        titleFurther: '',
        date: '',
        dateSort: null,
        briefDescription: '',
        materialTechnique: '',
        dimensions: '',
        duration: null,
        creditline: '',
        inventoryKey: '',
        objectNumber: '',
        acquisitionYear: '',
        personSort: '',
        personList: '',
        multiplePersons: false,
        category: '',
        systematic: '',
        artisticMovements: [],
        keywords: [],
        location: [],
        provenance: [],
        literature: '',
        source: [],
        onView: '',
        recentAcquisition: false,
        thumbnailUrl: '',
        imageUrl: '',
        extraLargeImageUrl: '',
        lastModified: null,
        score: null,
        persons: [],
        personNames: [],
        personDates: [],
        encodedId: '',
        groupRefs: [],
        onViewTest: '',
      };

      const result = transformRawSolrDocumentToArtwork(rawDoc);

      expect(result.title).toBe('');
      expect(result.onView).toBe(false);
      expect(result.imageUrl).toBeNull();
      expect(result.multimediaMainImageRef.items).toEqual([]);
    });

    it('should handle invalid oid gracefully', () => {
      const rawDoc: RawSolrDocument = {
        id: 'artwork-invalid',
        oid: 'invalid',
        title: 'Test Artwork',
        titleDate: null,
        titleFurther: null,
        date: null,
        dateSort: null,
        briefDescription: null,
        materialTechnique: null,
        dimensions: null,
        duration: null,
        creditline: null,
        inventoryKey: null,
        objectNumber: null,
        acquisitionYear: null,
        personSort: null,
        personList: null,
        multiplePersons: null,
        category: null,
        systematic: null,
        artisticMovements: [],
        keywords: [],
        location: [],
        provenance: [],
        literature: null,
        source: [],
        onView: null,
        recentAcquisition: null,
        thumbnailUrl: null,
        imageUrl: null,
        extraLargeImageUrl: null,
        lastModified: null,
        score: null,
        persons: [],
        personNames: [],
        personDates: [],
        encodedId: null,
        groupRefs: [],
        onViewTest: null,
      };

      const result = transformRawSolrDocumentToArtwork(rawDoc);

      expect(result.id).toBe(0);
    });
  });

  describe('transformRawSolrDocumentToPerson', () => {
    it('should transform a complete RawSolrDocument object correctly', () => {
      const rawDoc: RawSolrDocument = {
        id: 'person-123',
        type: 'Person',
        oid: '12345',
        lang: ['en', 'de'],
        modified: '2023-01-01T00:00:00Z',
        thumb_s: null,
        img_s: null,
        title_s: null,
        person_ns: [1001, 1002, 1003],
        number_s: null,
        acquisition_year_s: null,
        literature_s: null,
        provenance_ss: [],
        source_ss: [],
        encoded_id_s: null,
        group_ref_ns: [],
        on_view_test_s: null,
        recent_acquisition_s: null,
        date_n: null,
        on_view_s_en_s: null,
        person_name_en_ss: ['Leonardo da Vinci'],
        person_date_en_ss: ['1452-1519'],
        title_further_en_s: null,
        material_tech_en_s: null,
        creditline_en_s: null,
        person_masonry_en_s: null,
        title_date_en_s: null,
        person_list_en_s: null,
        date_en_s: '1452-1519',
        category_en_s: null,
        name_en_s: 'Leonardo da Vinci',
        name_de_s: 'Leonardo da Vinci',
        birth_year_n: 1452,
        objects_ns: [1001, 1002, 1003],
        systematics_en_s: null,
        art_currenc_en_ss: [],
        location_en_ss: [],
        key_word_de_ss: [],
        on_view_s_de_s: null,
        person_name_de_ss: ['Leonardo da Vinci'],
        person_date_de_ss: ['1452-1519'],
        title_further_de_s: null,
        material_tech_de_s: null,
        creditline_de_s: null,
        person_masonry_de_s: null,
        title_date_de_s: null,
        person_list_de_s: null,
        date_de_s: '1452-1519',
        category_de_s: null,
        systematics_de_s: null,
        art_currenc_de_ss: [],
        location_de_ss: [],
        _version_: 1,
        score: 0.98,
      };

      const result = transformRawSolrDocumentToPerson(rawDoc);

      expect(result).toEqual({
        id: 12345,
        name: 'Leonardo da Vinci',
        nameSort: 'Leonardo da Vinci',
        dates: '1452-1519',
        birthYear: 1452,
        lastModified: '2023-01-01T00:00:00Z',
        gndLink: undefined,
        externalUrls: [],
        artworksRef: {
          module: 'Object',
          totalSizeLnu: 3,
          items: [
            {
              referencedId: 1001,
              dateYear: '',
              onView: false,
              title: '',
              thumbnails: [],
            },
            {
              referencedId: 1002,
              dateYear: '',
              onView: false,
              title: '',
              thumbnails: [],
            },
            {
              referencedId: 1003,
              dateYear: '',
              onView: false,
              title: '',
              thumbnails: [],
            },
          ],
        },
        personsRef: {
          module: 'Person',
          totalSizeLnu: 0,
          items: [],
        },
      });
    });

    it('should handle minimal RawSolrDocument object with null values', () => {
      const rawDoc: RawSolrDocument = {
        id: 'person-456',
        oid: '456',
        name: null,
        nameDe: null,
        nameEn: null,
        date: null,
        birthYear: null,
        deathYear: null,
        objects: [],
        modified: null,
        score: null,
        lang: [],
      };

      const result = transformRawSolrDocumentToPerson(rawDoc);

      expect(result).toEqual({
        id: 456,
        name: '',
        nameSort: '',
        dates: '',
        birthYear: undefined,
        lastModified: '',
        gndLink: undefined,
        externalUrls: [],
        artworksRef: {
          module: 'Object',
          totalSizeLnu: 0,
          items: [],
        },
        personsRef: {
          module: 'Person',
          totalSizeLnu: 0,
          items: [],
        },
      });
    });

    it('should handle empty string values correctly', () => {
      const rawDoc: RawSolrDocument = {
        id: 'person-789',
        oid: '789',
        name: '',
        nameDe: '',
        nameEn: '',
        date: '',
        birthYear: null,
        deathYear: null,
        objects: [],
        modified: null,
        score: null,
        lang: [],
      };

      const result = transformRawSolrDocumentToPerson(rawDoc);

      expect(result.name).toBe('');
      expect(result.nameSort).toBe('');
      expect(result.dates).toBe('');
      expect(result.birthYear).toBeUndefined();
    });

    it('should handle invalid oid gracefully', () => {
      const rawDoc: RawSolrDocument = {
        id: 'person-invalid',
        oid: 'invalid',
        name: 'Test Person',
        nameDe: 'Test Person',
        nameEn: 'Test Person',
        date: '1900-2000',
        birthYear: 1900,
        deathYear: 2000,
        objects: [],
        modified: null,
        score: null,
        lang: [],
      };

      const result = transformRawSolrDocumentToPerson(rawDoc);

      expect(result.id).toBe(0);
    });

    it('should handle objects array correctly', () => {
      const rawDoc: RawSolrDocument = {
        id: 'person-objects',
        oid: '999',
        name: 'Artist with Objects',
        nameDe: 'Artist with Objects',
        nameEn: 'Artist with Objects',
        date: '1800-1900',
        birthYear: 1800,
        deathYear: 1900,
        objects: [2001, 2002],
        modified: new Date('2023-06-15T10:30:00Z'),
        score: 0.85,
        lang: ['en'],
      };

      const result = transformRawSolrDocumentToPerson(rawDoc);

      expect(result.artworksRef.totalSizeLnu).toBe(2);
      expect(result.artworksRef.items).toHaveLength(2);
      expect(result.artworksRef.items[0].referencedId).toBe(2001);
      expect(result.artworksRef.items[1].referencedId).toBe(2002);
    });

    it('should handle undefined objects array', () => {
      const rawDoc: RawSolrDocument = {
        id: 'person-no-objects',
        oid: '888',
        name: 'Artist without Objects',
        nameDe: 'Artist without Objects',
        nameEn: 'Artist without Objects',
        date: '1700-1800',
        birthYear: 1700,
        deathYear: 1800,
        objects: undefined as any,
        modified: null,
        score: null,
        lang: [],
      };

      const result = transformRawSolrDocumentToPerson(rawDoc);

      expect(result.artworksRef.totalSizeLnu).toBe(0);
      expect(result.artworksRef.items).toEqual([]);
    });
  });

  describe('edge cases', () => {
    it('should handle very large oid values', () => {
      const rawDoc: RawSolrDocument = {
        id: 'artwork-large',
        oid: '999999999999',
        title: 'Large ID Artwork',
        titleDate: null,
        titleFurther: null,
        date: null,
        dateSort: null,
        briefDescription: null,
        materialTechnique: null,
        dimensions: null,
        duration: null,
        creditline: null,
        inventoryKey: null,
        objectNumber: null,
        acquisitionYear: null,
        personSort: null,
        personList: null,
        multiplePersons: null,
        category: null,
        systematic: null,
        artisticMovements: [],
        keywords: [],
        location: [],
        provenance: [],
        literature: null,
        source: [],
        onView: null,
        recentAcquisition: null,
        thumbnailUrl: null,
        imageUrl: null,
        extraLargeImageUrl: null,
        lastModified: null,
        score: null,
        persons: [],
        personNames: [],
        personDates: [],
        encodedId: null,
        groupRefs: [],
        onViewTest: null,
      };

      const result = transformRawSolrDocumentToArtwork(rawDoc);

      expect(result.id).toBe(999999999999);
    });

    it('should handle zero oid values', () => {
      const rawDoc: RawSolrDocument = {
        id: 'person-zero',
        oid: '0',
        name: 'Zero ID Person',
        nameDe: 'Zero ID Person',
        nameEn: 'Zero ID Person',
        date: '1900-2000',
        birthYear: 1900,
        deathYear: 2000,
        objects: [],
        modified: null,
        score: null,
        lang: [],
      };

      const result = transformRawSolrDocumentToPerson(rawDoc);

      expect(result.id).toBe(0);
    });
  });
});
