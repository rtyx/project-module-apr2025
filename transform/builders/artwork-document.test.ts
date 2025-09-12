/**
 * @fileoverview Tests for the artwork document builder module.
 *
 * This module tests the buildArtworkDocument function which converts Artwork objects
 * into arrays of InternalChunkDoc objects for the RAG system.
 */

import type { Artwork } from '@/app/types/artwork';
import { buildArtworkDocument } from '@/transform/builders/artwork-document';

// Import test fixtures
import basicArtwork from '@/transform/fixtures/basic-artwork.json';
import fullArtwork from '@/transform/fixtures/full-artwork.json';
import literatureOnlyArtwork from '@/transform/fixtures/literature-only-artwork.json';
import provenanceOnlyArtwork from '@/transform/fixtures/provenance-only-artwork.json';

describe('buildArtworkDocument', () => {
  describe('Basic functionality', () => {
    test('should return an array of chunks for basic artwork', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      expect(Array.isArray(chunks)).toBe(true);
      expect(chunks.length).toBeGreaterThan(0);
    });

    test('should return empty array for invalid artwork', async () => {
      const chunks = await buildArtworkDocument(null as any);
      expect(chunks).toEqual([]);
    });

    test('should return empty array for artwork without id', async () => {
      const invalidArtwork = { ...basicArtwork, id: undefined } as Artwork;
      const chunks = await buildArtworkDocument(invalidArtwork);
      expect(chunks).toEqual([]);
    });
  });

  describe('Section presence and content', () => {
    test('should create overview chunk for basic artwork', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const overviewChunk = chunks.find(chunk => chunk.section === 'overview');
      expect(overviewChunk).toBeDefined();
      expect(overviewChunk?.content).toContain('Test Artwork');
      expect(overviewChunk?.priority).toBe(3); // OVERVIEW priority
    });

    test('should create description chunk for basic artwork', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const descriptionChunk = chunks.find(
        chunk => chunk.section === 'description'
      );
      expect(descriptionChunk).toBeDefined();
      expect(descriptionChunk?.content).toContain('A simple test artwork');
    });

    test('should create granular facts chunks for full artwork', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      // Check facts-physical chunk
      const factsPhysicalChunk = chunks.find(
        chunk => chunk.section === 'facts-physical'
      );
      expect(factsPhysicalChunk).toBeDefined();
      expect(factsPhysicalChunk?.content).toContain('Date: 2020');
      expect(factsPhysicalChunk?.content).toContain('Material: Oil on canvas');
      expect(factsPhysicalChunk?.content).toContain('Dimensions: 100 x 80 cm');
      expect(factsPhysicalChunk?.content).toContain(
        'Inscription: Signed and dated'
      );

      // Check facts-identifiers chunk
      const factsIdentifiersChunk = chunks.find(
        chunk => chunk.section === 'facts-identifiers'
      );
      expect(factsIdentifiersChunk).toBeDefined();
      expect(factsIdentifiersChunk?.content).toContain(
        'Object number: FULL-001'
      );
      expect(factsIdentifiersChunk?.content).toContain(
        'Inventory number: INV-1004'
      );
      expect(factsIdentifiersChunk?.content).toContain(
        'Encoded ID: encoded-1004'
      );
      expect(factsIdentifiersChunk?.content).toContain(
        'Other number: OTHER-1004'
      );

      // Check facts-collection chunk
      const factsCollectionChunk = chunks.find(
        chunk => chunk.section === 'facts-collection'
      );
      expect(factsCollectionChunk).toBeDefined();
      expect(factsCollectionChunk?.content).toContain(
        'Credit: Gift of the Artist'
      );
      expect(factsCollectionChunk?.content).toContain(
        'Location: Gallery A, Room 1'
      );
      expect(factsCollectionChunk?.content).toContain(
        'Collection info: We have 5 artworks'
      );
      expect(factsCollectionChunk?.content).toContain(
        'Object works: We have 1000 paintings'
      );

      // Check facts-classification chunk
      const factsClassificationChunk = chunks.find(
        chunk => chunk.section === 'facts-classification'
      );
      expect(factsClassificationChunk).toBeDefined();
      expect(factsClassificationChunk?.content).toContain(
        'Style: Contemporary'
      );
      expect(factsClassificationChunk?.content).toContain('Subject: abstract');
      expect(factsClassificationChunk?.content).toContain('Place: New York');
      expect(factsClassificationChunk?.content).toContain(
        'Person depicted: Test Subject'
      );
      expect(factsClassificationChunk?.content).toContain('Type: Painting');
    });

    test('should create provenance chunks for artwork with provenance data', async () => {
      const artwork = provenanceOnlyArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      // Check provenance-timeline chunk
      const provenanceTimelineChunk = chunks.find(
        chunk => chunk.section === 'provenance-timeline'
      );
      expect(provenanceTimelineChunk).toBeDefined();
      expect(provenanceTimelineChunk?.content).toContain('Artist Studio, 1950');
      expect(provenanceTimelineChunk?.content).toContain(
        'Private Collection, 1960-1980'
      );
      expect(provenanceTimelineChunk?.content).toContain(
        'Museum Collection, 1980-present'
      );

      // Check provenance-status chunk
      const provenanceStatusChunk = chunks.find(
        chunk => chunk.section === 'provenance-status'
      );
      expect(provenanceStatusChunk).toBeDefined();
      expect(provenanceStatusChunk?.content).toContain(
        'Additional provenance information'
      );
      expect(provenanceStatusChunk?.content).toContain(
        'complex provenance history'
      );
      expect(provenanceStatusChunk?.content).toContain('Status: Owned');
      expect(provenanceStatusChunk?.content).toContain('Category: Acquired');

      // Check provenance-actors chunk
      const provenanceActorsChunk = chunks.find(
        chunk => chunk.section === 'provenance-actors'
      );
      expect(provenanceActorsChunk).toBeDefined();
      expect(provenanceActorsChunk?.entities).toBeDefined();
      expect(provenanceActorsChunk?.entities?.length).toBeGreaterThan(0);
    });

    test('should create literature chunks for artwork with literature data', async () => {
      const artwork = literatureOnlyArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      // Check literature chunk
      const literatureChunk = chunks.find(
        chunk => chunk.section === 'literature'
      );
      expect(literatureChunk).toBeDefined();
      expect(literatureChunk?.content).toContain('Smith, John');
      expect(literatureChunk?.content).toContain('Brown, Sarah');
      expect(literatureChunk?.content).toContain('Wilson, Michael');

      // Check literature-all chunk
      const literatureAllChunk = chunks.find(
        chunk => chunk.section === 'literature-all'
      );
      expect(literatureAllChunk).toBeDefined();
      expect(literatureAllChunk?.content).toContain(
        'Literature and Bibliography'
      );
      expect(literatureAllChunk?.content).toContain('Smith, John');
    });

    test('should create content-description chunk for full artwork', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const contentDescChunk = chunks.find(
        chunk => chunk.section === 'content-description'
      );
      expect(contentDescChunk).toBeDefined();
      expect(contentDescChunk?.content).toContain('Contemporary');
      expect(contentDescChunk?.content).toContain('abstract');
    });

    test('should create current-location chunk for full artwork', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const locationChunk = chunks.find(
        chunk => chunk.section === 'current-location'
      );
      expect(locationChunk).toBeDefined();
      expect(locationChunk?.content).toContain('Gallery A, Room 1');
    });

    test('should create object-group chunk for full artwork', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const objectGroupChunk = chunks.find(
        chunk => chunk.section === 'object-group'
      );
      expect(objectGroupChunk).toBeDefined();
      expect(objectGroupChunk?.content).toContain('Related artworks: 3 items');
    });
  });

  describe('Missing fields handling', () => {
    test('should not create facts chunks when facts data is missing', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const factsPhysicalChunk = chunks.find(
        chunk => chunk.section === 'facts-physical'
      );
      const factsIdentifiersChunk = chunks.find(
        chunk => chunk.section === 'facts-identifiers'
      );
      const factsCollectionChunk = chunks.find(
        chunk => chunk.section === 'facts-collection'
      );
      const factsClassificationChunk = chunks.find(
        chunk => chunk.section === 'facts-classification'
      );

      expect(factsPhysicalChunk).toBeUndefined();
      expect(factsIdentifiersChunk).toBeUndefined();
      expect(factsCollectionChunk).toBeUndefined();
      expect(factsClassificationChunk).toBeUndefined();
    });

    test('should not create provenance chunks when provenance data is missing', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const provenanceTimelineChunk = chunks.find(
        chunk => chunk.section === 'provenance-timeline'
      );
      const provenanceStatusChunk = chunks.find(
        chunk => chunk.section === 'provenance-status'
      );
      const provenanceActorsChunk = chunks.find(
        chunk => chunk.section === 'provenance-actors'
      );

      expect(provenanceTimelineChunk).toBeUndefined();
      expect(provenanceStatusChunk).toBeUndefined();
      expect(provenanceActorsChunk).toBeUndefined();
    });

    test('should not create literature chunks when literature data is missing', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const literatureChunk = chunks.find(
        chunk => chunk.section === 'literature'
      );
      const literatureAllChunk = chunks.find(
        chunk => chunk.section === 'literature-all'
      );

      expect(literatureChunk).toBeUndefined();
      expect(literatureAllChunk).toBeUndefined();
    });

    test('should not create content-description chunk when content description is missing', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const contentDescChunk = chunks.find(
        chunk => chunk.section === 'content-description'
      );
      expect(contentDescChunk).toBeUndefined();
    });

    test('should not create current-location chunk when location data is missing', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const locationChunk = chunks.find(
        chunk => chunk.section === 'current-location'
      );
      expect(locationChunk).toBeUndefined();
    });

    test('should not create object-group chunk when object group data is missing', async () => {
      const artwork = basicArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const objectGroupChunk = chunks.find(
        chunk => chunk.section === 'object-group'
      );
      expect(objectGroupChunk).toBeUndefined();
    });
  });

  describe('Metadata preservation', () => {
    test('should preserve artwork metadata in chunks', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      // All chunks should have content
      chunks.forEach(chunk => {
        expect(chunk).toHaveProperty('content');
        expect(typeof chunk.content).toBe('string');
        expect(chunk.content.length).toBeGreaterThan(0);
      });

      // Chunks with objectNumber should preserve it
      const chunksWithObjectNumber = chunks.filter(
        chunk => chunk.content && chunk.content.includes('Object number:')
      );
      expect(chunksWithObjectNumber.length).toBeGreaterThan(0);
    });

    test('should set correct priority levels', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const overviewChunk = chunks.find(chunk => chunk.section === 'overview');
      expect(overviewChunk?.priority).toBe(3); // OVERVIEW priority

      const contentChunks = chunks.filter(
        chunk =>
          chunk.section &&
          [
            'description',
            'facts-physical',
            'facts-identifiers',
            'facts-collection',
            'facts-classification',
            'literature',
            'literature-all',
            'content-description',
            'current-location',
            'object-group',
          ].includes(chunk.section)
      );
      contentChunks.forEach(chunk => {
        expect(chunk.priority).toBe(2); // CONTENT priority
      });

      const provenanceChunks = chunks.filter(
        chunk =>
          chunk.section &&
          [
            'provenance-timeline',
            'provenance-status',
            'provenance-actors',
          ].includes(chunk.section)
      );
      provenanceChunks.forEach(chunk => {
        expect(chunk.priority).toBe(1); // PROVENANCE priority
      });
    });

    test('should set boost factors for sections', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      const overviewChunk = chunks.find(chunk => chunk.section === 'overview');
      expect(overviewChunk?.boost).toBe(1.8);

      const factsPhysicalChunk = chunks.find(
        chunk => chunk.section === 'facts-physical'
      );
      expect(factsPhysicalChunk?.boost).toBe(1.4);

      const literatureAllChunk = chunks.find(
        chunk => chunk.section === 'literature-all'
      );
      expect(literatureAllChunk?.boost).toBe(1.5);
    });
  });

  describe('Snapshot testing', () => {
    test('should match snapshot for full artwork', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      // Create a clean snapshot without dynamic content
      const snapshotData = chunks.map(chunk => ({
        section: chunk.section,
        content: chunk.content,
        priority: chunk.priority,
        boost: chunk.boost,
        entities: chunk.entities,
      }));

      expect(snapshotData).toMatchSnapshot();
    });
  });

  describe('Chunk structure validation', () => {
    test('should create chunks with correct structure', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      chunks.forEach(chunk => {
        expect(chunk).toHaveProperty('section');
        expect(chunk).toHaveProperty('content');
        expect(typeof chunk.content).toBe('string');
        expect(chunk.content.length).toBeGreaterThan(0);

        if (chunk.priority !== undefined) {
          expect(typeof chunk.priority).toBe('number');
          expect(chunk.priority).toBeGreaterThan(0);
        }

        if (chunk.boost !== undefined) {
          expect(typeof chunk.boost).toBe('number');
          expect(chunk.boost).toBeGreaterThan(0);
        }

        if (chunk.entities !== undefined) {
          expect(Array.isArray(chunk.entities)).toBe(true);
        }
      });
    });

    test('should create expected number of chunks for full artwork', async () => {
      const artwork = fullArtwork as Artwork;
      const chunks = await buildArtworkDocument(artwork);

      // Full artwork should create multiple chunks
      expect(chunks.length).toBeGreaterThanOrEqual(10);

      // Count expected section types
      const sectionTypes = chunks.map(chunk => chunk.section).filter(Boolean);
      const uniqueSectionTypes = [...new Set(sectionTypes)];

      // Should have multiple different section types
      expect(uniqueSectionTypes.length).toBeGreaterThan(5);
    });
  });
});
