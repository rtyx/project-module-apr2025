/**
 * Tests for Solr Data Transformation Utilities
 *
 * This module contains comprehensive tests for the transformer functions
 * that convert raw Solr data into our application's standardized data structures.
 */

import { transformSolrArtwork, transformSolrPerson } from './transformer';
import { SolrArtwork, SolrPerson } from './types';

describe('transformer', () => {
  describe('transformSolrArtwork', () => {
    it('should transform a complete SolrArtwork object correctly', () => {
      const solrArtwork: SolrArtwork = {
        id: 'artwork-123',
        oid: '12345',
        title: 'Mona Lisa',
        titleDate: '1503-1519',
        titleFurther: 'Portrait of Lisa Gherardini',
        date: '1503-1519',
        dateSort: 1503,
        briefDescription: 'Famous portrait by Leonardo da Vinci',
        materialTechnique: 'Oil on poplar panel',
        dimensions: '77 × 53 cm',
        duration: null,
        creditline: 'Musée du Louvre, Paris',
        inventoryKey: 'INV-001',
        objectNumber: '779',
        acquisitionYear: '1797',
        personSort: 'Leonardo da Vinci',
        personList: 'Leonardo da Vinci',
        multiplePersons: false,
        category: 'Painting',
        systematic: 'Renaissance',
        artisticMovements: ['Renaissance', 'High Renaissance'],
        keywords: ['portrait', 'woman', 'smile'],
        location: ['Musée du Louvre', 'Paris'],
        provenance: ['Royal Collection', 'Napoleon'],
        literature: 'Vasari, Lives of the Artists',
        source: ['Museum records'],
        onView: 'yes',
        recentAcquisition: false,
        thumbnailUrl: 'https://example.com/thumb.jpg',
        imageUrl: 'https://example.com/image.jpg',
        extraLargeImageUrl: 'https://example.com/large.jpg',
        lastModified: new Date('2023-01-01T00:00:00Z'),
        score: 0.95,
        persons: [123, 456],
        personNames: ['Leonardo da Vinci'],
        personDates: ['1452-1519'],
        encodedId: 'encoded-123',
        groupRefs: [789],
        onViewTest: 'yes',
      };

      const result = transformSolrArtwork(solrArtwork);

      expect(result).toEqual({
        id: 12345,
        onView: 'yes',
        imageUrl: 'https://example.com/image.jpg',
        movements: ['Renaissance', 'High Renaissance'],
        personsDisplay: 'Leonardo da Vinci',
        title: 'Mona Lisa',
        titleFurther: 'Portrait of Lisa Gherardini',
        titleDate: '1503-1519',
        date: '1503-1519',
        dateSort: 1503,
        personSort: 'Leonardo da Vinci',
        briefDescription: 'Famous portrait by Leonardo da Vinci',
        briefDescriptionSource: null,
        materialTechnique: 'Oil on poplar panel',
        dimensions: '77 × 53 cm',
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
        multiplePersons: false,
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
        lastModified: new Date('2023-01-01T00:00:00Z'),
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
                    extraSmallUri: 'https://example.com/thumb.jpg',
                    smallUri: 'https://example.com/thumb.jpg',
                    mediumUri: 'https://example.com/image.jpg',
                    largeUri: 'https://example.com/image.jpg',
                    extraLargeUri: 'https://example.com/large.jpg',
                  },
                  lastModified: new Date('2023-01-01T00:00:00Z'),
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
        inventoryNumber: 'INV-001',
      });
    });

    it('should handle minimal SolrArtwork object with null values', () => {
      const solrArtwork: SolrArtwork = {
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

      const result = transformSolrArtwork(solrArtwork);

      expect(result.id).toBe(456);
      expect(result.title).toBe('');
      expect(result.onView).toBe(false);
      expect(result.imageUrl).toBeNull();
      expect(result.movements).toEqual([]);
      expect(result.personsDisplay).toBe('');
      expect(result.multimediaMainImageRef.items).toEqual([]);
    });

    it('should handle empty string values correctly', () => {
      const solrArtwork: SolrArtwork = {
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

      const result = transformSolrArtwork(solrArtwork);

      expect(result.title).toBe('');
      expect(result.onView).toBe(false);
      expect(result.imageUrl).toBeNull();
      expect(result.multimediaMainImageRef.items).toEqual([]);
    });

    it('should handle invalid oid gracefully', () => {
      const solrArtwork: SolrArtwork = {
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

      const result = transformSolrArtwork(solrArtwork);

      expect(result.id).toBe(0);
    });
  });

  describe('transformSolrPerson', () => {
    it('should transform a complete SolrPerson object correctly', () => {
      const solrPerson: SolrPerson = {
        id: 'person-123',
        oid: '12345',
        name: 'Leonardo da Vinci',
        nameDe: 'Leonardo da Vinci',
        nameEn: 'Leonardo da Vinci',
        date: '1452-1519',
        birthYear: 1452,
        deathYear: 1519,
        objects: [1001, 1002, 1003],
        modified: new Date('2023-01-01T00:00:00Z'),
        score: 0.98,
        lang: ['en', 'de'],
      };

      const result = transformSolrPerson(solrPerson);

      expect(result).toEqual({
        id: 12345,
        name: 'Leonardo da Vinci',
        nameSort: 'Leonardo da Vinci',
        dates: '1452-1519',
        birthYear: 1452,
        lastModified: '2023-01-01T00:00:00.000Z',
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

    it('should handle minimal SolrPerson object with null values', () => {
      const solrPerson: SolrPerson = {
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

      const result = transformSolrPerson(solrPerson);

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
      const solrPerson: SolrPerson = {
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

      const result = transformSolrPerson(solrPerson);

      expect(result.name).toBe('');
      expect(result.nameSort).toBe('');
      expect(result.dates).toBe('');
      expect(result.birthYear).toBeUndefined();
    });

    it('should handle invalid oid gracefully', () => {
      const solrPerson: SolrPerson = {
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

      const result = transformSolrPerson(solrPerson);

      expect(result.id).toBe(0);
    });

    it('should handle objects array correctly', () => {
      const solrPerson: SolrPerson = {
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

      const result = transformSolrPerson(solrPerson);

      expect(result.artworksRef.totalSizeLnu).toBe(2);
      expect(result.artworksRef.items).toHaveLength(2);
      expect(result.artworksRef.items[0].referencedId).toBe(2001);
      expect(result.artworksRef.items[1].referencedId).toBe(2002);
    });

    it('should handle undefined objects array', () => {
      const solrPerson: SolrPerson = {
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

      const result = transformSolrPerson(solrPerson);

      expect(result.artworksRef.totalSizeLnu).toBe(0);
      expect(result.artworksRef.items).toEqual([]);
    });
  });

  describe('edge cases', () => {
    it('should handle very large oid values', () => {
      const solrArtwork: SolrArtwork = {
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

      const result = transformSolrArtwork(solrArtwork);

      expect(result.id).toBe(999999999999);
    });

    it('should handle zero oid values', () => {
      const solrPerson: SolrPerson = {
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

      const result = transformSolrPerson(solrPerson);

      expect(result.id).toBe(0);
    });
  });
});
