import { buildArtworkDoc, buildPersonDoc } from '../../scripts/build-docs';

// Mock data for testing
const mockArtwork = {
  Id: 9999,
  ObjTitleTxt: 'Test Artwork',
  ObjTitleFurtherTxt_en: 'Test Artwork English',
  ObjTitleFurtherTxt_de: 'Test Artwork German',
  ObjDateTxt_en: '2020',
  ObjDateTxt_de: '2020',
  ObjBriefDescriptionTxt_en: 'A test artwork in English',
  ObjBriefDescriptionTxt_de: 'Ein Test-Kunstwerk auf Deutsch',
  ObjMaterialTechniqueTxt_en: 'Oil on canvas',
  ObjMaterialTechniqueTxt_de: 'Öl auf Leinwand',
  ObjDimensionsTxt_en: '100 x 100 cm',
  ObjDimensionsTxt_de: '100 x 100 cm',
  ObjPersonListTxt_en: 'Test Artist',
  ObjPersonListTxt_de: 'Test Künstler',
  ObjLiteratureTxt: 'Test literature',
  ObjCurrentLocationTxt: 'Test Museum',
  ObjProvenanceWithoutDateTxt_en: 'Test provenance English',
  ObjProvenanceWithoutDateTxt_de: 'Test Provenance German',
  ObjContentDescriptionGrp: [
    {
      ObjArtisticCurrencVoc: {
        NodeId: 1,
        LabelTxt_en: 'Modern',
        LabelTxt_de: 'Moderne',
      },
      ObjKeyWordVoc: {
        NodeId: 2,
        LabelTxt_en: 'Abstract',
        LabelTxt_de: 'Abstrakt',
      },
    },
  ],
  ObjOwnershipGrp: [
    {
      ObjProvenanceTxt: 'Test Owner',
      ObjSourceTxt: 'Test Source',
      ObjSortLnu: 1,
    },
  ],
  ObjPersonRef: {
    ModuleTxt: 'Person',
    TotalSizeLnu: 1,
    Items: [
      {
        ReferencedId: 8888,
        LinkLabelTxt_en: 'Test Artist',
        LinkLabelTxt_de: 'Test Künstler',
      },
    ],
  },
};

const mockPerson = {
  Id: 8888,
  PerNameTxt: 'Test Artist',
  PerNameTxt_en: 'Test Artist',
  PerNameTxt_de: 'Test Künstler',
  PerDateTxt_en: '1980-2020',
  PerDateTxt_de: '1980-2020',
  PerBiographyTxt_en: 'A test artist biography in English',
  PerBiographyTxt_de: 'Eine Test-Künstler-Biographie auf Deutsch',
  PerProfessionTxt_en: 'Painter',
  PerProfessionTxt_de: 'Maler',
  PerNationalityTxt_en: 'Swiss',
  PerNationalityTxt_de: 'Schweizer',
  PerObjectRef: {
    ModuleTxt: 'Object',
    TotalSizeLnu: 1,
    Items: [
      {
        ReferencedId: 9999,
      },
    ],
  },
};

describe('Document Building Tests', () => {
  describe('Artwork Document Building', () => {
    test('should build artwork documents in both languages', async () => {
      const enDocs = await buildArtworkDoc(mockArtwork, 'en');
      const deDocs = await buildArtworkDoc(mockArtwork, 'de');

      expect(enDocs.length).toBeGreaterThan(0);
      expect(deDocs.length).toBeGreaterThan(0);

      // Check that documents have correct language
      enDocs.forEach(doc => {
        expect(doc.lang).toBe('en');
        expect(doc.type).toBe('artwork');
        expect(doc.sourceId).toBe(9999);
      });

      deDocs.forEach(doc => {
        expect(doc.lang).toBe('de');
        expect(doc.type).toBe('artwork');
        expect(doc.sourceId).toBe(9999);
      });
    });

    test('should generate different content for different languages', async () => {
      const enDocs = await buildArtworkDoc(mockArtwork, 'en');
      const deDocs = await buildArtworkDoc(mockArtwork, 'de');

      // Check that content is different between languages
      const enContent = enDocs.map(d => d.chunk).join(' ');
      const deContent = deDocs.map(d => d.chunk).join(' ');
      expect(enContent).not.toBe(deContent);

      // Check that English content contains English text
      expect(enContent).toContain('English');
      expect(enContent).toContain('Oil on canvas');

      // Check that German content contains German text
      expect(deContent).toContain('Deutsch');
      expect(deContent).toContain('Öl auf Leinwand');
    });

    test('should generate unique IDs for different languages', async () => {
      const enDocs = await buildArtworkDoc(mockArtwork, 'en');
      const deDocs = await buildArtworkDoc(mockArtwork, 'de');

      const enIds = enDocs.map(d => d.id);
      const deIds = deDocs.map(d => d.id);

      // All IDs should be unique
      expect(new Set(enIds).size).toBe(enIds.length);
      expect(new Set(deIds).size).toBe(deIds.length);

      // English and German IDs should be different
      enIds.forEach(id => {
        expect(deIds).not.toContain(id);
      });

      // IDs should contain language indicator
      enIds.forEach(id => {
        expect(id).toContain('-en-');
      });

      deIds.forEach(id => {
        expect(id).toContain('-de-');
      });
    });

    test('should include all required sections', async () => {
      const enDocs = await buildArtworkDoc(mockArtwork, 'en');
      const deDocs = await buildArtworkDoc(mockArtwork, 'de');

      const enSections = enDocs.map(d => d.section);
      const deSections = deDocs.map(d => d.section);

      // Should have overview section
      expect(enSections).toContain('overview');
      expect(deSections).toContain('overview');

      // Should have facts sections
      expect(enSections).toContain('facts-physical');
      expect(enSections).toContain('facts-classification');
      expect(deSections).toContain('facts-physical');
      expect(deSections).toContain('facts-classification');

      // Should have provenance sections
      expect(enSections).toContain('provenance-timeline');
      expect(enSections).toContain('provenance-status');
      expect(deSections).toContain('provenance-timeline');
      expect(deSections).toContain('provenance-status');
    });

    test('should handle missing language content gracefully', async () => {
      const artworkWithMissingContent = {
        ...mockArtwork,
        ObjTitleFurtherTxt_en: '', // Missing English content
        ObjBriefDescriptionTxt_de: null, // Missing German content
      };

      const enDocs = await buildArtworkDoc(artworkWithMissingContent, 'en');
      const deDocs = await buildArtworkDoc(artworkWithMissingContent, 'de');

      // Should still generate documents
      expect(enDocs.length).toBeGreaterThan(0);
      expect(deDocs.length).toBeGreaterThan(0);

      // Should not contain empty content
      enDocs.forEach(doc => {
        expect(doc.chunk.trim()).not.toBe('');
        expect(doc.chunk).not.toContain('undefined');
        expect(doc.chunk).not.toContain('null');
      });

      deDocs.forEach(doc => {
        expect(doc.chunk.trim()).not.toBe('');
        expect(doc.chunk).not.toContain('undefined');
        expect(doc.chunk).not.toContain('null');
      });
    });
  });

  describe('Person Document Building', () => {
    test('should build person documents in both languages', async () => {
      const enDocs = await buildPersonDoc(mockPerson, 'en');
      const deDocs = await buildPersonDoc(mockPerson, 'de');

      expect(enDocs.length).toBeGreaterThan(0);
      expect(deDocs.length).toBeGreaterThan(0);

      // Check that documents have correct language
      enDocs.forEach(doc => {
        expect(doc.lang).toBe('en');
        expect(doc.type).toBe('person');
        expect(doc.sourceId).toBe(8888);
      });

      deDocs.forEach(doc => {
        expect(doc.lang).toBe('de');
        expect(doc.type).toBe('person');
        expect(doc.sourceId).toBe(8888);
      });
    });

    test('should generate different content for different languages', async () => {
      const enDocs = await buildPersonDoc(mockPerson, 'en');
      const deDocs = await buildPersonDoc(mockPerson, 'de');

      // Check that content is different between languages
      const enContent = enDocs.map(d => d.chunk).join(' ');
      const deContent = deDocs.map(d => d.chunk).join(' ');
      expect(enContent).not.toBe(deContent);

      // Check that English content contains English text
      expect(enContent).toContain('English');

      // Check that German content contains German text
      expect(deContent).toContain('Deutsch');
    });

    test('should include overview and works sections', async () => {
      const enDocs = await buildPersonDoc(mockPerson, 'en');
      const deDocs = await buildPersonDoc(mockPerson, 'de');

      const enSections = enDocs.map(d => d.section);
      const deSections = deDocs.map(d => d.section);

      // Should have overview section
      expect(enSections).toContain('overview');
      expect(deSections).toContain('overview');

      // Should have works section
      expect(enSections).toContain('works');
      expect(deSections).toContain('works');
    });
  });

  describe('Language Content Validation', () => {
    test('should have different content for different languages', async () => {
      const artworkEnDocs = await buildArtworkDoc(mockArtwork, 'en');
      const artworkDeDocs = await buildArtworkDoc(mockArtwork, 'de');

      // Get overview sections
      const enOverview = artworkEnDocs.find(d => d.section === 'overview');
      const deOverview = artworkDeDocs.find(d => d.section === 'overview');

      expect(enOverview).toBeTruthy();
      expect(deOverview).toBeTruthy();

      // Content should be different
      expect(enOverview!.chunk).not.toBe(deOverview!.chunk);

      // English should contain English-specific content
      expect(enOverview!.chunk).toContain('Test Artwork English');
      expect(enOverview!.chunk).toContain('Test Artist');

      // German should contain German-specific content
      expect(deOverview!.chunk).toContain('Test Artwork German');
      expect(deOverview!.chunk).toContain('Test Künstler');
    });

    test('should preserve language-specific vocabulary', async () => {
      const artworkEnDocs = await buildArtworkDoc(mockArtwork, 'en');
      const artworkDeDocs = await buildArtworkDoc(mockArtwork, 'de');

      const enContent = artworkEnDocs.map(d => d.chunk).join(' ');
      const deContent = artworkDeDocs.map(d => d.chunk).join(' ');

      // Check artistic current vocabulary
      expect(enContent).toContain('Modern');
      expect(deContent).toContain('Moderne');

      // Check keyword vocabulary
      expect(enContent).toContain('Abstract');
      expect(deContent).toContain('Abstrakt');
    });
  });

  describe('Document Structure Validation', () => {
    test('should have correct document structure', async () => {
      const enDocs = await buildArtworkDoc(mockArtwork, 'en');
      const deDocs = await buildPersonDoc(mockPerson, 'en');

      // Check artwork document structure
      enDocs.forEach(doc => {
        expect(doc).toHaveProperty('id');
        expect(doc).toHaveProperty('type');
        expect(doc).toHaveProperty('sourceId');
        expect(doc).toHaveProperty('lang');
        expect(doc).toHaveProperty('chunk');
        expect(doc).toHaveProperty('section');
        expect(doc).toHaveProperty('priority');
        expect(typeof doc.id).toBe('string');
        expect(typeof doc.type).toBe('string');
        expect(typeof doc.sourceId).toBe('number');
        expect(typeof doc.lang).toBe('string');
        expect(typeof doc.chunk).toBe('string');
        expect(typeof doc.section).toBe('string');
        expect(typeof doc.priority).toBe('number');
      });

      // Check person document structure
      deDocs.forEach(doc => {
        expect(doc).toHaveProperty('id');
        expect(doc).toHaveProperty('type');
        expect(doc).toHaveProperty('sourceId');
        expect(doc).toHaveProperty('lang');
        expect(doc).toHaveProperty('chunk');
        expect(doc).toHaveProperty('section');
        expect(doc).toHaveProperty('priority');
      });
    });

    test('should have valid priority values', async () => {
      const enDocs = await buildArtworkDoc(mockArtwork, 'en');
      const deDocs = await buildPersonDoc(mockPerson, 'en');

      [...enDocs, ...deDocs].forEach(doc => {
        expect(doc.priority).toBeGreaterThan(0);
        expect(doc.priority).toBeLessThanOrEqual(10); // Assuming max priority is 10
      });
    });
  });
});
