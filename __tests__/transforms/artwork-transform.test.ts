/**
 * Test to validate transformation against fixtures
 */
import { transformArtwork } from '../../app/lib/transforms/artwork-transform';
import rawMinimal from './fixtures/artworks/raw-minimal.json';
import transformedMinimal from './fixtures/artworks/transformed-minimal.json';
import rawMinimal2 from './fixtures/artworks/raw-minimal-2.json';
import transformedMinimal2 from './fixtures/artworks/transformed-minimal-2.json';
import rawMinimal3 from './fixtures/artworks/raw-minimal-3.json';
import transformedMinimal3 from './fixtures/artworks/transformed-minimal-3.json';
import rawMinimal4 from './fixtures/artworks/raw-minimal-4.json';
import transformedMinimal4 from './fixtures/artworks/transformed-minimal-4.json';
import rawMinimal5 from './fixtures/artworks/raw-minimal-5.json';
import transformedMinimal5 from './fixtures/artworks/transformed-minimal-5.json';
import rawMinimal6 from './fixtures/artworks/raw-minimal-6.json';
import transformedMinimal6 from './fixtures/artworks/transformed-minimal-6.json';
import rawMinimal7 from './fixtures/artworks/raw-minimal-7.json';
import transformedMinimal7 from './fixtures/artworks/transformed-minimal-7.json';
import rawMinimal8 from './fixtures/artworks/raw-minimal-8.json';
import transformedMinimal8 from './fixtures/artworks/transformed-minimal-8.json';
import rawMinimal9 from './fixtures/artworks/raw-minimal-9.json';
import transformedMinimal9 from './fixtures/artworks/transformed-minimal-9.json';
import rawMinimal10 from './fixtures/artworks/raw-minimal-10.json';
import transformedMinimal10 from './fixtures/artworks/transformed-minimal-10.json';
import type { RawArtworkData } from '../../app/types/artwork';

describe('Artwork Transformation', () => {
  test('should transform the first artwork correctly (English)', () => {
    const result = transformArtwork(
      rawMinimal as unknown as RawArtworkData,
      'en'
    );

    // Core fields validation
    expect(result.id).toBe(transformedMinimal.id);
    expect(result.onView).toBe(transformedMinimal.onView);
    expect(result.title).toBe(transformedMinimal.title);
    expect(result.lastModified).toBe(transformedMinimal.lastModified);
    expect(result.encodedId).toBe(transformedMinimal.encodedId);

    // String fields
    expect(result.titleFurther).toBe(transformedMinimal.titleFurther);
    expect(result.titleDate).toBe(transformedMinimal.titleDate);
    expect(result.date).toBe(transformedMinimal.date);
    expect(result.materialTechnique).toBe(transformedMinimal.materialTechnique);
    expect(result.dimensions).toBe(transformedMinimal.dimensions);
    expect(result.creditline).toBe(transformedMinimal.creditline);

    // Boolean fields
    expect(result.recentAcquisition).toBe(transformedMinimal.recentAcquisition);
    expect(result.multiplePersons).toBe(transformedMinimal.multiplePersons);
    expect(result.provenanceInternetPublic).toBe(
      transformedMinimal.provenanceInternetPublic
    );

    // Numeric fields
    expect(result.locationCount).toBe(transformedMinimal.locationCount);

    console.log('✅ First artwork transformation test passed');
  });

  test('should transform the second artwork correctly (German)', () => {
    // Extract the first (and only) artwork from the array
    const rawData = rawMinimal2[0];
    const result = transformArtwork(rawData as unknown as RawArtworkData, 'de');

    // Core fields validation
    expect(result.id).toBe(transformedMinimal2.id);
    expect(result.onView).toBe(transformedMinimal2.onView);
    expect(result.title).toBe(transformedMinimal2.title);
    expect(result.lastModified).toBe(transformedMinimal2.lastModified);
    expect(result.encodedId).toBe(transformedMinimal2.encodedId);

    // String fields that should be different from first artwork
    expect(result.titleFurther).toBe(transformedMinimal2.titleFurther);
    expect(result.materialTechnique).toBe(
      transformedMinimal2.materialTechnique
    );
    expect(result.dimensions).toBe(transformedMinimal2.dimensions);
    expect(result.creditline).toBe(transformedMinimal2.creditline);

    // Test that it's not hardcoded - different values
    expect(result.title).not.toBe(transformedMinimal.title);
    expect(result.materialTechnique).not.toBe(
      transformedMinimal.materialTechnique
    );
    expect(result.personWorksCount).not.toBe(
      transformedMinimal.personWorksCount
    );

    console.log('✅ Second artwork transformation test passed');
  });

  test('should handle language switching properly', () => {
    const rawData = rawMinimal2[0];
    const germanResult = transformArtwork(
      rawData as unknown as RawArtworkData,
      'de'
    );
    const englishResult = transformArtwork(
      rawData as unknown as RawArtworkData,
      'en'
    );

    // These should be the same regardless of language
    expect(germanResult.id).toBe(englishResult.id);
    expect(germanResult.onView).toBe(englishResult.onView);
    expect(germanResult.title).toBe(englishResult.title);

    // These should be different based on language
    expect(germanResult.materialTechnique).toBe('Beton');
    expect(englishResult.materialTechnique).toBe('Cement');

    expect(germanResult.creditline).toContain('Geschenk');
    expect(englishResult.creditline).toContain('Donated');

    console.log('✅ Language switching test passed');
  });

  test('should transform person references correctly', () => {
    const rawData = rawMinimal2[0];
    const result = transformArtwork(rawData as unknown as RawArtworkData, 'de');

    // Module structures
    expect(result.personRef.module).toBe(transformedMinimal2.personRef.module);
    expect(result.personRef.totalSizeLnu).toBe(
      transformedMinimal2.personRef.totalSizeLnu
    );
    expect(result.personRef.items.length).toBe(
      transformedMinimal2.personRef.items.length
    );

    // Person reference validation
    if (result.personRef.items.length > 0) {
      expect(result.personRef.items[0].linkLabel).toBe(
        transformedMinimal2.personRef.items[0].linkLabel
      );
      expect(result.personRef.items[0].referencedId).toBe(
        transformedMinimal2.personRef.items[0].referencedId
      );
      expect(result.personRef.items[0].perDate).toBe(
        transformedMinimal2.personRef.items[0].perDate
      );
    }

    console.log('✅ Person references test passed');
  });

  test('should transform multimedia correctly', () => {
    const rawData = rawMinimal2[0];
    const result = transformArtwork(rawData as unknown as RawArtworkData, 'de');

    // Multimedia validation
    expect(result.multimediaMainImageRef.totalSizeLnu).toBe(
      transformedMinimal2.multimediaMainImageRef.totalSizeLnu
    );
    expect(result.multimediaMainImageRef.items.length).toBe(
      transformedMinimal2.multimediaMainImageRef.items.length
    );

    if (result.multimediaMainImageRef.items.length > 0) {
      const item = result.multimediaMainImageRef.items[0];
      const expectedItem = transformedMinimal2.multimediaMainImageRef.items[0];

      expect(item.referencedId).toBe(expectedItem.referencedId);
      expect(item.photocredit).toBe(expectedItem.photocredit);
      expect(item.usage).toBe(expectedItem.usage);

      if (item.thumbnails.length > 0) {
        expect(item.thumbnails[0].default).toBe(
          expectedItem.thumbnails[0].default
        );
        expect(item.thumbnails[0].sizes.largeUri).toBe(
          expectedItem.thumbnails[0].sizes.largeUri
        );
      }
    }

    console.log('✅ Multimedia transformation test passed');
  });

  test('should transform ownership correctly', () => {
    const rawData = rawMinimal2[0];
    const result = transformArtwork(rawData as unknown as RawArtworkData, 'de');

    // Ownership validation
    expect(result.ownership.length).toBeGreaterThan(0);
    expect(result.ownership.length).toBe(transformedMinimal2.ownership.length);

    // Check that ownership is properly sorted
    const sortValues = result.ownership.map(o => o.sort);
    const sortedValues = [...sortValues].sort((a, b) => a - b);
    expect(sortValues).toEqual(sortedValues);

    // Check specific ownership entries
    if (result.ownership.length > 0) {
      expect(result.ownership[0]).toEqual(transformedMinimal2.ownership[0]);
    }

    console.log('✅ Ownership transformation test passed');
  });

  test('should handle empty or missing fields gracefully', () => {
    const minimalRaw = {
      Id: 12345,
      __lastModified: '2025-08-27 10:00:00',
      ObjTitleTxt: 'Test Artwork',
    };

    const result = transformArtwork(
      minimalRaw as unknown as RawArtworkData,
      'de'
    );

    expect(result.id).toBe(12345);
    expect(result.lastModified).toBe('2025-08-27 10:00:00');
    expect(result.title).toBe('Test Artwork');

    // Should handle missing fields gracefully
    expect(result.onView).toBe(false); // Default when no onView data
    expect(result.briefDescription).toBeNull();
    expect(result.contentDescription).toEqual([]);
    expect(result.ownership).toEqual([]);
    expect(result.objectAMulRef).toEqual([]);

    console.log('✅ Missing fields handling test passed');
  });

  test('should validate complex object structures', () => {
    const rawData = rawMinimal2[0];
    const result = transformArtwork(rawData as unknown as RawArtworkData, 'de');

    // Validate all required module structures exist
    expect(result).toHaveProperty('multimediaRef');
    expect(result).toHaveProperty('personRef');
    expect(result).toHaveProperty('personMultipleRef');
    expect(result).toHaveProperty('objectARef');
    expect(result).toHaveProperty('objectBRef');
    expect(result).toHaveProperty('onlineCollectionRef');
    expect(result).toHaveProperty('currentLocation');

    // Validate they have correct structure
    expect(result.multimediaRef).toHaveProperty('module');
    expect(result.multimediaRef).toHaveProperty('totalSizeLnu');
    expect(result.multimediaRef).toHaveProperty('items');

    expect(result.currentLocation).toHaveProperty('location');
    expect(result.currentLocation).toHaveProperty('text');

    console.log('✅ Complex object structures test passed');
  });

  test('should prove no hardcoding by comparing two different artworks', () => {
    const result1 = transformArtwork(
      rawMinimal as unknown as RawArtworkData,
      'de'
    );
    const result2 = transformArtwork(
      rawMinimal2[0] as unknown as RawArtworkData,
      'de'
    );

    // These should be different between artworks (proving no hardcoding)
    expect(result1.id).not.toBe(result2.id);
    expect(result1.title).not.toBe(result2.title);
    expect(result1.materialTechnique).not.toBe(result2.materialTechnique);
    expect(result1.acquisitionYear).not.toBe(result2.acquisitionYear);
    expect(result1.personWorksCount).not.toBe(result2.personWorksCount);
    expect(result1.encodedId).not.toBe(result2.encodedId);

    console.log('✅ No hardcoding validation test passed');
  });

  test.each([
    [rawMinimal3, transformedMinimal3, 'fixture 3'],
    [rawMinimal4, transformedMinimal4, 'fixture 4'],
    [rawMinimal5, transformedMinimal5, 'fixture 5'],
    [rawMinimal6, transformedMinimal6, 'fixture 6'],
    [rawMinimal7, transformedMinimal7, 'fixture 7'],
    [rawMinimal8, transformedMinimal8, 'fixture 8'],
    [rawMinimal9, transformedMinimal9, 'fixture 9'],
    [rawMinimal10, transformedMinimal10, 'fixture 10'],
  ])(
    'should transform %s correctly',
    (rawData, expectedTransformed, fixtureName) => {
      const inputData = Array.isArray(rawData) ? rawData[0] : rawData;
      const result = transformArtwork(
        inputData as unknown as RawArtworkData,
        'en'
      );

      expect(result.id).toBe(expectedTransformed.id);
      expect(result.title).toBe(expectedTransformed.title);
      expect(result.lastModified).toBe(expectedTransformed.lastModified);
      expect(result.encodedId).toBe(expectedTransformed.encodedId);
      expect(result.onView).toBe(expectedTransformed.onView);

      console.log(`✅ ${fixtureName} transformation test passed`);
    }
  );
});
