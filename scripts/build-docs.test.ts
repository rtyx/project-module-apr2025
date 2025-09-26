import {
  analyzeDocumentBuilding,
  buildArtworkDoc,
  buildExternalPersonDoc,
  buildPersonDoc,
} from './build-docs';
// Import the mocked modules
import { transformArtwork } from '@/app/lib/mappers/artwork-mapper';
import { transformPerson } from '@/app/lib/mappers/person-mapper';
import { optimizeChunks } from '@/transform/builders';
import { buildArtworkDocument } from '@/transform/builders/artwork-document';
import { buildExternalPersonChunks } from '@/transform/builders/external-document';
import { buildPersonDocument } from '@/transform/builders/person-document';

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
jest.mock('@/transform/builders/artwork-document', () => ({
  buildArtworkDocument: jest.fn(),
}));

jest.mock('@/transform/builders/person-document', () => ({
  buildPersonDocument: jest.fn(),
}));

jest.mock('@/transform/builders/external-document', () => ({
  buildExternalPersonChunks: jest.fn(),
}));

jest.mock('@/transform/builders', () => ({
  optimizeChunks: jest.fn(chunks => chunks), // Return chunks unchanged by default
}));

const mockTransformArtwork = transformArtwork as jest.MockedFunction<typeof transformArtwork>;
const mockTransformPerson = transformPerson as jest.MockedFunction<typeof transformPerson>;
const mockBuildArtworkDocument = buildArtworkDocument as jest.MockedFunction<
  typeof buildArtworkDocument
>;
const mockBuildPersonDocument = buildPersonDocument as jest.MockedFunction<
  typeof buildPersonDocument
>;
const mockBuildExternalPersonChunks = buildExternalPersonChunks as jest.MockedFunction<
  typeof buildExternalPersonChunks
>;
const mockOptimizeChunks = optimizeChunks as jest.MockedFunction<typeof optimizeChunks>;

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
      expect(mockBuildArtworkDocument).toHaveBeenCalledWith(mockTransformedArtwork);
      expect(mockOptimizeChunks).toHaveBeenCalledWith(mockInternalChunks);

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        id: 'artwork-12345-en-title-0',
        type: 'artwork',
        artworkIds: [12345],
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

    it('should handle transformation errors gracefully', async () => {
      mockTransformArtwork.mockImplementation(() => {
        throw new Error('Transformation failed');
      });

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result).toEqual([]);
    });

    it('should handle document building errors gracefully', async () => {
      mockBuildArtworkDocument.mockRejectedValue(new Error('Document building failed'));

      const result = await buildArtworkDoc(mockArtworkData, 'en');

      expect(result).toEqual([]);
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
      expect(mockBuildPersonDocument).toHaveBeenCalledWith(mockTransformedPerson, 'en');
      expect(mockOptimizeChunks).toHaveBeenCalledWith(mockInternalChunks);

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        id: 'person-54321-en-title-0',
        type: 'person',
        personIds: [54321],
        lang: 'en',
        chunk: 'First chunk content',
        section: 'title',
        priority: 1,
        entities: ['Artist Name', 'Artwork Title'],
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
      mockBuildPersonDocument.mockRejectedValue(new Error('Person document building failed'));

      const result = await buildPersonDoc(mockPersonData, 'en');

      expect(result).toEqual([]);
    });
  });

  describe('buildExternalPersonDoc', () => {
    beforeEach(() => {
      mockTransformPerson.mockReturnValue({
        ...mockTransformedPerson,
        externalUrls: [{ url: 'https://example.com/artist', label: 'Artist Website' }],
      } as any);
      mockBuildExternalPersonChunks.mockResolvedValue(mockInternalChunks as any);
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

      expect(mockBuildExternalPersonChunks).toHaveBeenCalledWith(54321, 'Test Person', [], 'en');
      expect(result).toHaveLength(2);
    });

    it('should handle external chunk building errors gracefully', async () => {
      mockBuildExternalPersonChunks.mockRejectedValue(new Error('External building failed'));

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
          content: 'Much longer content that exceeds the average length for testing purposes',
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
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: 'production',
        configurable: true,
      });

      const result = await analyzeDocumentBuilding(mockArtworkData, 'en', 'artwork');

      expect(result).toBeNull();

      Object.defineProperty(process.env, 'NODE_ENV', {
        value: originalEnv,
        configurable: true,
      });
    });

    it('should analyze artwork document building correctly', async () => {
      const result = await analyzeDocumentBuilding(mockArtworkData, 'en', 'artwork');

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

    it('should handle errors gracefully', async () => {
      mockTransformArtwork.mockImplementation(() => {
        throw new Error('Analysis failed');
      });

      const result = await analyzeDocumentBuilding(mockArtworkData, 'en', 'artwork');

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
});
