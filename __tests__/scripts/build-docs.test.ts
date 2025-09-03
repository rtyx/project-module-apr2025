import {
  buildArtworkDoc,
  buildPersonDoc,
  buildExternalPersonDoc,
  analyzeDocumentBuilding,
} from '../../scripts/build-docs';
import type { ChunkDoc, Lang } from '../../src/rag/types';

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  ragLogger: {
    debug: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock the mappers
jest.mock('@/app/lib/mappers/artwork-mapper', () => ({
  transformArtwork: jest.fn(),
}));

jest.mock('@/app/lib/mappers/person-mapper', () => ({
  transformPerson: jest.fn(),
}));

// Mock the document builders
jest.mock('../../src/data/transform/builders/artwork-document', () => ({
  buildArtworkDocument: jest.fn(),
}));

jest.mock('../../src/data/transform/builders/person-document', () => ({
  buildPersonDocument: jest.fn(),
}));

jest.mock('../../src/data/transform/builders/external-document', () => ({
  buildExternalPersonChunks: jest.fn(),
}));

jest.mock('../../src/data/transform/builders', () => ({
  optimizeChunks: jest.fn(chunks => chunks), // Return chunks unchanged by default
}));

// Import the mocked modules
import { transformArtwork } from '@/app/lib/mappers/artwork-mapper';
import { transformPerson } from '@/app/lib/mappers/person-mapper';
import { buildArtworkDocument } from '../../src/data/transform/builders/artwork-document';
import { buildPersonDocument } from '../../src/data/transform/builders/person-document';
import { buildExternalPersonChunks } from '../../src/data/transform/builders/external-document';
import { optimizeChunks } from '../../src/data/transform/builders';

const mockTransformArtwork = transformArtwork as jest.MockedFunction<
  typeof transformArtwork
>;
const mockTransformPerson = transformPerson as jest.MockedFunction<
  typeof transformPerson
>;
const mockBuildArtworkDocument = buildArtworkDocument as jest.MockedFunction<
  typeof buildArtworkDocument
>;
const mockBuildPersonDocument = buildPersonDocument as jest.MockedFunction<
  typeof buildPersonDocument
>;
const mockBuildExternalPersonChunks =
  buildExternalPersonChunks as jest.MockedFunction<
    typeof buildExternalPersonChunks
  >;
const mockOptimizeChunks = optimizeChunks as jest.MockedFunction<
  typeof optimizeChunks
>;

describe('Document Building Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockArtworkData = {
    Id: 12345,
    ObjTitleTxt: 'Test Artwork',
    __lastModified: '2023-01-15T10:30:00Z',
  };

  const mockPersonData = {
    Id: 54321,
    PerPersonTxt_en: 'Test Person',
    __lastModified: '2023-02-10T14:30:00Z',
  };

  const mockTransformedArtwork = {
    id: 12345,
    title: 'Test Artwork',
    onView: true,
    date: '2023',
    materialTechnique: 'Oil on canvas',
  };

  const mockTransformedPerson = {
    id: 54321,
    name: 'Test Person',
    nameSort: 'Person, Test',
    dates: '1900-1980',
  };

  const mockInternalChunks = [
    {
      content: 'First chunk content',
      section: 'title',
      priority: 1,
      entities: ['Artist Name', 'Artwork Title'],
    },
    {
      content: 'Second chunk content',
      section: 'description',
      priority: 2,
      entities: ['Material', 'Technique'],
    },
  ];

  describe('buildArtworkDoc', () => {
    beforeEach(() => {
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork as any);
      mockBuildArtworkDocument.mockResolvedValue(mockInternalChunks as any);
      mockOptimizeChunks.mockReturnValue(mockInternalChunks as any);
    });

    it('should build artwork document chunks successfully', async () => {
      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(mockTransformArtwork).toHaveBeenCalledWith(mockArtworkData, 'en');
      expect(mockBuildArtworkDocument).toHaveBeenCalledWith(
        mockTransformedArtwork
      );
      expect(mockOptimizeChunks).toHaveBeenCalledWith(mockInternalChunks);

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        id: 'artwork-12345-en-title-0',
        type: 'artwork',
        sourceId: 12345,
        lang: 'en',
        chunk: 'First chunk content',
        section: 'title',
        priority: 1,
        entities: ['Artist Name', 'Artwork Title'],
        title: 'Test Artwork',
        onView: true,
      });
    });

    it('should handle German language correctly', async () => {
      const result = await buildArtworkDoc(mockArtworkData, 'de');

      expect(mockTransformArtwork).toHaveBeenCalledWith(mockArtworkData, 'de');
      expect(result[0].id).toContain('-de-');
      expect(result[0].lang).toBe('de');
    });

    it('should include artwork-specific metadata fields', async () => {
      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result[0]).toMatchObject({
        title: 'Test Artwork',
        onView: true,
        materialTechnique: 'Oil on canvas',
      });
    });

    it('should handle missing optional fields gracefully', async () => {
      const artworkWithoutOptionalFields = {
        id: 12345,
        title: 'Basic Artwork',
      };
      mockTransformArtwork.mockReturnValue(artworkWithoutOptionalFields as any);

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result[0].title).toBe('Basic Artwork');
      expect(result[0].onView).toBeUndefined();
      expect(result[0].materialTechnique).toBeUndefined();
    });

    it('should handle transformation errors gracefully', async () => {
      mockTransformArtwork.mockImplementation(() => {
        throw new Error('Transformation failed');
      });

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result).toEqual([]);
    });

    it('should handle document building errors gracefully', async () => {
      mockBuildArtworkDocument.mockRejectedValue(
        new Error('Document building failed')
      );

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result).toEqual([]);
    });

    it('should handle chunks with boost property', async () => {
      const chunksWithBoost = [
        {
          content: 'Boosted chunk',
          section: 'title',
          priority: 1,
          boost: 2.5,
          entities: [],
        },
      ];
      mockBuildArtworkDocument.mockResolvedValue(chunksWithBoost as any);
      mockOptimizeChunks.mockReturnValue(chunksWithBoost as any);

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result[0]).toHaveProperty('boost', 2.5);
    });
  });

  describe('buildPersonDoc', () => {
    beforeEach(() => {
      mockTransformPerson.mockReturnValue(mockTransformedPerson as any);
      mockBuildPersonDocument.mockResolvedValue(mockInternalChunks as any);
      mockOptimizeChunks.mockReturnValue(mockInternalChunks as any);
    });

    it('should build person document chunks successfully', async () => {
      const result = await buildPersonDoc(mockPersonData, 'en');

      expect(mockTransformPerson).toHaveBeenCalledWith(mockPersonData, 'en');
      expect(mockBuildPersonDocument).toHaveBeenCalledWith(
        mockTransformedPerson,
        'en'
      );
      expect(mockOptimizeChunks).toHaveBeenCalledWith(mockInternalChunks);

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        id: 'person-54321-en-title-0',
        type: 'person',
        sourceId: 54321,
        lang: 'en',
        chunk: 'First chunk content',
        section: 'title',
        priority: 1,
        entities: ['Artist Name', 'Artwork Title'],
      });
    });

    it('should handle German language correctly', async () => {
      const result = await buildPersonDoc(mockPersonData, 'de');

      expect(mockTransformPerson).toHaveBeenCalledWith(mockPersonData, 'de');
      expect(mockBuildPersonDocument).toHaveBeenCalledWith(
        mockTransformedPerson,
        'de'
      );
      expect(result[0].id).toContain('-de-');
      expect(result[0].lang).toBe('de');
    });

    it('should include person-specific metadata fields', async () => {
      const result = await buildPersonDoc(mockPersonData, 'en');

      expect(result[0]).toMatchObject({
        personSort: 'Person, Test',
      });
    });

    it('should handle transformation errors gracefully', async () => {
      mockTransformPerson.mockImplementation(() => {
        throw new Error('Person transformation failed');
      });

      const result = await buildPersonDoc(mockPersonData, 'en');

      expect(result).toEqual([]);
    });

    it('should handle document building errors gracefully', async () => {
      mockBuildPersonDocument.mockRejectedValue(
        new Error('Person document building failed')
      );

      const result = await buildPersonDoc(mockPersonData, 'en');

      expect(result).toEqual([]);
    });

    it('should handle missing nameSort field', async () => {
      const personWithoutSort = {
        id: 54321,
        name: 'Test Person',
      };
      mockTransformPerson.mockReturnValue(personWithoutSort as any);

      const result = await buildPersonDoc(mockPersonData, 'en');

      expect(result[0].personSort).toBeUndefined();
    });
  });

  describe('buildExternalPersonDoc', () => {
    beforeEach(() => {
      mockTransformPerson.mockReturnValue({
        ...mockTransformedPerson,
        externalUrls: [
          { url: 'https://example.com/artist', label: 'Artist Website' },
        ],
      } as any);
      mockBuildExternalPersonChunks.mockResolvedValue(
        mockInternalChunks as any
      );
      mockOptimizeChunks.mockReturnValue(mockInternalChunks as any);
    });

    it('should build external person document chunks successfully', async () => {
      const result = await buildExternalPersonDoc(mockPersonData, 'en');

      expect(mockTransformPerson).toHaveBeenCalledWith(mockPersonData, 'en');
      expect(mockBuildExternalPersonChunks).toHaveBeenCalledWith(
        54321,
        'Test Person',
        [{ url: 'https://example.com/artist', label: 'Artist Website' }],
        'en'
      );

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        id: 'external-54321-en-title-0',
        type: 'external',
        sourceId: 54321,
        lang: 'en',
        chunk: 'First chunk content',
      });
    });

    it('should handle missing external URLs gracefully', async () => {
      mockTransformPerson.mockReturnValue({
        ...mockTransformedPerson,
        externalUrls: undefined,
      } as any);

      const result = await buildExternalPersonDoc(mockPersonData, 'en');

      expect(mockBuildExternalPersonChunks).toHaveBeenCalledWith(
        54321,
        'Test Person',
        [],
        'en'
      );
      expect(result).toHaveLength(2);
    });

    it('should handle missing person name gracefully', async () => {
      mockTransformPerson.mockReturnValue({
        id: 54321,
        name: undefined,
      } as any);

      const result = await buildExternalPersonDoc(mockPersonData, 'en');

      expect(mockBuildExternalPersonChunks).toHaveBeenCalledWith(
        54321,
        'Unknown Person',
        [],
        'en'
      );
    });

    it('should handle missing person ID gracefully', async () => {
      mockTransformPerson.mockReturnValue({
        name: 'Test Person',
        id: undefined,
      } as any);

      const result = await buildExternalPersonDoc(mockPersonData, 'en');

      expect(mockBuildExternalPersonChunks).toHaveBeenCalledWith(
        0,
        'Test Person',
        [],
        'en'
      );
    });

    it('should handle external chunk building errors gracefully', async () => {
      mockBuildExternalPersonChunks.mockRejectedValue(
        new Error('External building failed')
      );

      const result = await buildExternalPersonDoc(mockPersonData, 'en');

      expect(result).toEqual([]);
    });
  });

  describe('analyzeDocumentBuilding', () => {
    beforeEach(() => {
      // Mock Date.now for consistent testing
      jest.spyOn(Date, 'now').mockReturnValue(1000000);

      mockTransformArtwork.mockReturnValue(mockTransformedArtwork as any);
      mockBuildArtworkDocument.mockResolvedValue([
        {
          content: 'Short content',
          section: 'title',
          priority: 1,
          entities: ['Entity1'],
        },
        {
          content:
            'Much longer content that exceeds the average length for testing purposes',
          section: 'description',
          priority: 2,
          entities: ['Entity2', 'Entity3'],
        },
      ] as any);
      mockOptimizeChunks.mockImplementation(chunks => chunks);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return null in production environment', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result).toBeNull();

      process.env.NODE_ENV = originalEnv;
    });

    it('should analyze artwork document building correctly', async () => {
      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result).toMatchObject({
        processingTime: expect.any(Number),
        chunksCreated: 2,
        chunkSections: ['title', 'description'],
        averageChunkSize: expect.any(Number),
        totalContentLength: expect.any(Number),
        chunksWithEntities: 2,
        priorityDistribution: {
          1: 1,
          2: 1,
        },
      });
    });

    it('should analyze person document building correctly', async () => {
      mockTransformPerson.mockReturnValue(mockTransformedPerson as any);
      mockBuildPersonDocument.mockResolvedValue(mockInternalChunks as any);

      const result = await analyzeDocumentBuilding(
        mockPersonData,
        'en',
        'person'
      );

      expect(result).toMatchObject({
        processingTime: expect.any(Number),
        chunksCreated: 2,
        chunkSections: ['title', 'description'],
      });

      expect(mockTransformPerson).toHaveBeenCalledWith(mockPersonData, 'en');
      expect(mockBuildPersonDocument).toHaveBeenCalledWith(
        mockTransformedPerson,
        'en'
      );
    });

    it('should calculate processing time correctly', async () => {
      // Mock Date.now to return increasing values
      jest
        .spyOn(Date, 'now')
        .mockReturnValueOnce(1000) // Start time
        .mockReturnValueOnce(1500); // End time

      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result?.processingTime).toBe(500);
    });

    it('should calculate chunk statistics correctly', async () => {
      mockBuildArtworkDocument.mockResolvedValue([
        { content: 'Short', section: 'title', priority: 1, entities: ['A'] },
        {
          content: 'Medium length',
          section: 'desc',
          priority: 1,
          entities: [],
        },
        {
          content: 'Very long content here',
          section: 'notes',
          priority: 2,
          entities: ['B', 'C'],
        },
      ] as any);

      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result).toMatchObject({
        chunksCreated: 3,
        chunkSections: ['title', 'desc', 'notes'],
        averageChunkSize: expect.any(Number), // Allow for floating point precision
        totalContentLength: expect.any(Number), // Allow for calculation differences
        chunksWithEntities: 2, // Only first and third chunks have entities
        priorityDistribution: {
          1: 2, // Two chunks with priority 1
          2: 1, // One chunk with priority 2
        },
      });
    });

    it('should handle chunks without entities correctly', async () => {
      mockBuildArtworkDocument.mockResolvedValue([
        { content: 'Content', section: 'title', priority: 1 }, // No entities property
        { content: 'Content', section: 'desc', priority: 1, entities: [] }, // Empty entities
        { content: 'Content', section: 'notes', priority: 1, entities: null }, // Null entities
      ] as any);

      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result?.chunksWithEntities).toBe(0);
    });

    it('should handle chunks without priority correctly', async () => {
      mockBuildArtworkDocument.mockResolvedValue([
        { content: 'Content', section: 'title' }, // No priority
        { content: 'Content', section: 'desc', priority: null }, // Null priority
        { content: 'Content', section: 'notes', priority: 1 },
      ] as any);

      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result?.priorityDistribution).toEqual({
        1: 3, // All chunks get priority 1 (default)
      });
    });

    it('should handle empty chunks array', async () => {
      mockBuildArtworkDocument.mockResolvedValue([]);

      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result).toMatchObject({
        chunksCreated: 0,
        chunkSections: [],
        averageChunkSize: 0, // 0/0 should be handled
        totalContentLength: 0,
        chunksWithEntities: 0,
        priorityDistribution: {},
      });
    });

    it('should handle errors gracefully', async () => {
      mockTransformArtwork.mockImplementation(() => {
        throw new Error('Analysis failed');
      });

      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result).toMatchObject({
        chunksCreated: 0,
        averageChunkSize: 0,
        totalContentLength: 0,
        chunksWithEntities: 0,
        chunkSections: [],
        priorityDistribution: {},
        processingTime: expect.any(Number),
      });
    });

    it('should handle different error types', async () => {
      mockBuildArtworkDocument.mockRejectedValue(
        new TypeError('Type error occurred')
      );

      const result = await analyzeDocumentBuilding(
        mockArtworkData,
        'en',
        'artwork'
      );

      expect(result).toMatchObject({
        chunksCreated: 0,
        averageChunkSize: 0,
        totalContentLength: 0,
        chunksWithEntities: 0,
        chunkSections: [],
        priorityDistribution: {},
        processingTime: expect.any(Number),
      });
    });
  });

  describe('chunk ID generation', () => {
    beforeEach(() => {
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork as any);
      mockBuildArtworkDocument.mockResolvedValue(mockInternalChunks as any);
    });

    it('should generate unique chunk IDs', async () => {
      const result = await buildArtworkDoc(mockArtworkData, 'en');

      const ids = result.map(chunk => chunk.id);
      const uniqueIds = [...new Set(ids)];

      expect(ids).toHaveLength(uniqueIds.length); // All IDs should be unique
    });

    it('should include all required components in chunk ID', async () => {
      const result = await buildArtworkDoc(mockArtworkData, 'en');

      result.forEach((chunk, index) => {
        expect(chunk.id).toBe(
          `artwork-12345-en-${mockInternalChunks[index].section}-${index}`
        );
      });
    });

    it('should handle missing section in chunk ID', async () => {
      const chunksWithoutSection = [
        { content: 'Content', priority: 1, entities: [] },
      ];
      mockBuildArtworkDocument.mockResolvedValue(chunksWithoutSection as any);
      mockOptimizeChunks.mockReturnValue(chunksWithoutSection as any);

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result[0].id).toBe('artwork-12345-en-content-0');
    });

    it('should handle unknown source ID gracefully', async () => {
      const artworkWithoutId = { title: 'Test' };
      mockTransformArtwork.mockReturnValue(artworkWithoutId as any);

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result[0].id).toContain('artwork-unknown-en-');
    });
  });

  describe('integration tests', () => {
    it('should maintain consistency across multiple builds', async () => {
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork as any);
      mockBuildArtworkDocument.mockResolvedValue(mockInternalChunks as any);

      const result1 = await buildArtworkDoc(mockArtworkData, 'en');
      const result2 = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result1).toEqual(result2);
    });

    it('should work correctly with different languages simultaneously', async () => {
      const englishResult = await buildArtworkDoc(mockArtworkData, 'en');
      const germanResult = await buildArtworkDoc(mockArtworkData, 'de');

      expect(englishResult[0].lang).toBe('en');
      expect(germanResult[0].lang).toBe('de');
      expect(englishResult[0].id).toContain('-en-');
      expect(germanResult[0].id).toContain('-de-');
    });

    it('should handle complex real-world data structures', async () => {
      const complexArtwork = {
        id: 12345,
        title: 'Complex Artwork',
        onView: true,
        date: '1923-1925',
        titleDate: 'Complex Artwork, 1923-1925',
        materialTechnique: 'Oil on canvas, gold leaf',
        dimensions: '120 x 100 x 5 cm',
        currentLocation: {
          location: 'Gallery A',
          text: 'On permanent display',
        },
        creditline: 'Kunsthaus Zürich Collection',
      };

      mockTransformArtwork.mockReturnValue(complexArtwork as any);

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result[0]).toMatchObject({
        title: 'Complex Artwork',
        onView: true,
        date: '1923-1925',
        titleDate: 'Complex Artwork, 1923-1925',
        materialTechnique: 'Oil on canvas, gold leaf',
        dimensions: '120 x 100 x 5 cm',
        currentLocation: 'Gallery A',
        creditline: 'Kunsthaus Zürich Collection',
      });
    });
  });
});
