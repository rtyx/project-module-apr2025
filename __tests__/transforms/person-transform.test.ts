/**
 * Tests for person transformation functionality
 */

import { transformPerson } from '@/app/lib/transforms/person-transform';
import { MAGIC_VALUES } from '@/app/lib/transforms/person-transform-constants';
import type { Person } from '@/app/types/person';

// Import test fixtures
import person1Fixture from './fixtures/persons/raw-minimal-person-1.json';
import person2Fixture from './fixtures/persons/raw-minimal-person-2.json';
import person3Fixture from './fixtures/persons/raw-minimal-person-3.json';
import person4Fixture from './fixtures/persons/raw-minimal-person-4.json';
import person5Fixture from './fixtures/persons/raw-minimal-person-5.json';
import person6Fixture from './fixtures/persons/raw-minimal-person-6.json';
import person7Fixture from './fixtures/persons/raw-minimal-person-7.json';
import person8Fixture from './fixtures/persons/raw-minimal-person-8.json';
import person9Fixture from './fixtures/persons/raw-minimal-person-9.json';
import person10Fixture from './fixtures/persons/raw-minimal-person-10.json';

// Import transformed fixtures for integration tests
import transformedPerson1 from './fixtures/persons/transformed-minimal-person-1.json';
import transformedPerson2 from './fixtures/persons/transformed-minimal-person-2.json';
import transformedPerson6 from './fixtures/persons/transformed-minimal-person-6.json';
import { RawPersonData } from "@/mongodb/types/person";

const personFixtures = [
  person1Fixture,
  person2Fixture,
  person3Fixture,
  person4Fixture,
  person5Fixture,
  person6Fixture,
  person7Fixture,
  person8Fixture,
  person9Fixture,
  person10Fixture,
];

describe('transformPerson', () => {
  describe('Basic transformation', () => {
    it('should transform person fixture 1 correctly', () => {
      const result = transformPerson(person1Fixture as RawPersonData);

      expect(result).toBeDefined();
      expect(result.id).toBe(270052);
      expect(result.name).toBe('Johann Balthasar Bullinger (der Jüngere)');
      expect(result.nameSort).toBe('Bullinger (der Jüngere), Johann Balthasar');
      expect(result.dates).toBe('1777 Zürich  – 1844 Küssnacht ');
      expect(result.birthYear).toBe(1777);
      expect(result.lastModified).toBe('2025-07-31 08:18:37.216');
    });

    it('should transform person fixture 2 correctly', () => {
      const result = transformPerson(person2Fixture as RawPersonData);

      expect(result).toBeDefined();
      expect(result.id).toBe(681);
      expect(result.name).toBe('Fra Angelico');
      expect(result.nameSort).toBe('Angelico, Fra');
      expect(result.birthYear).toBe(1395);
    });
  });

  describe('Language handling', () => {
    it('should use German by default', () => {
      const result = transformPerson(person1Fixture as RawPersonData);
      expect(result.name).toBe('Johann Balthasar Bullinger (der Jüngere)');
    });

    it('should use English when specified', () => {
      const result = transformPerson(
        person1Fixture as RawPersonData,
        MAGIC_VALUES.LANGUAGE_ENGLISH
      );
      expect(result.name).toBe('Johann Balthasar Bullinger the Younger');
    });

    it('should fallback to other language if primary is missing', () => {
      const partialData = {
        ...person1Fixture,
        PerPersonTxt_de: undefined, // Remove German
        PerPersonTxt_en: 'English Name',
      };

      const result = transformPerson(
        partialData as RawPersonData,
        MAGIC_VALUES.LANGUAGE_GERMAN
      );
      expect(result.name).toBe('English Name'); // Should fallback to English
    });
  });

  describe('External links transformation', () => {
    it('should extract GND link', () => {
      const result = transformPerson(person1Fixture as RawPersonData);
      expect(result.gndLink).toContain('GND: Bullinger, Johann Balthasar');
    });

    it('should transform URL groups to structured format', () => {
      const result = transformPerson(person1Fixture as RawPersonData);
      expect(result.externalUrls).toHaveLength(1);
      expect(result.externalUrls[0]).toEqual(
        expect.objectContaining({
          url: expect.stringContaining('sikart.ch'),
          label: expect.stringContaining('SIKART'),
        })
      );
    });
  });

  describe('Artworks reference transformation', () => {
    it('should transform artworks reference correctly', () => {
      const result = transformPerson(person1Fixture as RawPersonData);

      expect(result.artworksRef.module).toBe('Object');
      expect(result.artworksRef.totalSizeLnu).toBe(12);
      expect(result.artworksRef.items).toHaveLength(12);

      const firstArtwork = result.artworksRef.items[0];
      expect(firstArtwork.referencedId).toBe(429966);
      expect(firstArtwork.dateYear).toBe('1808');
      expect(firstArtwork.onView).toBe(false);
      expect(firstArtwork.title).toContain('Der alte Thurm zu Hallweil');
    });

    it('should transform thumbnails correctly', () => {
      const result = transformPerson(person1Fixture as RawPersonData);
      const firstArtwork = result.artworksRef.items[0];

      expect(firstArtwork.thumbnails).toHaveLength(1);

      const thumbnail = firstArtwork.thumbnails[0];
      expect(thumbnail.default).toBe(true);
      expect(thumbnail.sizes.extraSmallUri).toContain('EXTRA_SMALL');
      expect(thumbnail.sizes.largeUri).toContain('LARGE');
    });
  });

  describe('Error handling', () => {
    it('should throw error for invalid data without ID', () => {
      const invalidData = { PerPersonTxt_de: 'Test Person' };

      expect(() => {
        transformPerson(invalidData as RawPersonData);
      }).toThrow('No valid ID found in person data');
    });

    it('should handle missing optional fields gracefully', () => {
      const minimalData = { Id: 123 };

      const result = transformPerson(minimalData as RawPersonData);
      expect(result.id).toBe(123);
      expect(result.name).toBe('');
      expect(result.externalUrls).toEqual([]);
      expect(result.artworksRef.items).toEqual([]);
    });
  });

  describe('All fixtures transformation', () => {
    it.each(personFixtures.map((fixture, index) => [index + 1, fixture]))(
      'should transform person fixture %i without errors',
      (_fixtureNumber, fixture) => {
        expect(() => {
          const result = transformPerson(fixture as RawPersonData);

          // Basic assertions that should work for all fixtures
          expect(result.id).toBeGreaterThan(0);
          expect(typeof result.name).toBe('string');
          expect(typeof result.nameSort).toBe('string');
          expect(Array.isArray(result.externalUrls)).toBe(true);
          expect(typeof result.artworksRef).toBe('object');
          expect(typeof result.personsRef).toBe('object');
        }).not.toThrow();
      }
    );
  });

  describe('Type safety', () => {
    it('should return correctly typed Person object', () => {
      const result = transformPerson(person1Fixture as RawPersonData);

      // Check required fields are present and correctly typed
      expect(typeof result.id).toBe('number');
      expect(typeof result.name).toBe('string');
      expect(typeof result.nameSort).toBe('string');
      expect(typeof result.dates).toBe('string');
      expect(Array.isArray(result.externalUrls)).toBe(true);
      expect(typeof result.artworksRef).toBe('object');
      expect(typeof result.personsRef).toBe('object');

      // Check optional fields are either undefined or correct type
      if (result.biography !== undefined) {
        expect(typeof result.biography).toBe('string');
      }
      if (result.birthYear !== undefined) {
        expect(typeof result.birthYear).toBe('number');
      }
    });
  });

  describe('Integration tests - Raw vs Transformed fixture consistency', () => {
    it('should transform raw person 1 to match expected transformed fixture', () => {
      const result = transformPerson(person1Fixture as RawPersonData);
      const expected = transformedPerson1 as Person;

      expect(result.id).toBe(expected.id);
      expect(result.name).toBe(expected.name);
      expect(result.nameSort).toBe(expected.nameSort);
      expect(result.dates).toBe(expected.dates);
      expect(result.birthYear).toBe(expected.birthYear);
      expect(result.gndLink).toBe(expected.gndLink);
      expect(result.lastModified).toBe(expected.lastModified);

      // Check artworks reference structure
      expect(result.artworksRef.module).toBe(expected.artworksRef.module);
      expect(result.artworksRef.totalSizeLnu).toBe(
        expected.artworksRef.totalSizeLnu
      );
      expect(result.artworksRef.items).toHaveLength(
        expected.artworksRef.items.length
      );

      // Check first artwork details
      expect(result.artworksRef.items[0].referencedId).toBe(
        expected.artworksRef.items[0].referencedId
      );
      expect(result.artworksRef.items[0].title).toBe(
        expected.artworksRef.items[0].title
      );
    });

    it('should transform raw person 2 (Fra Angelico) to match expected transformed fixture', () => {
      const result = transformPerson(person2Fixture as RawPersonData);
      const expected = transformedPerson2 as Person;

      expect(result.id).toBe(expected.id);
      expect(result.name).toBe(expected.name);
      expect(result.nameSort).toBe(expected.nameSort);
      expect(result.birthYear).toBe(expected.birthYear);
      expect(result.artworksRef.items).toHaveLength(
        expected.artworksRef.items.length
      );
    });

    it('should transform raw person 6 (Constantin Brancusi) with many artworks', () => {
      const result = transformPerson(person6Fixture as RawPersonData);
      const expected = transformedPerson6 as Person;

      expect(result.id).toBe(expected.id);
      expect(result.name).toBe(expected.name);
      expect(result.birthYear).toBe(expected.birthYear);

      // Brancusi should have many artworks (30)
      expect(result.artworksRef.items).toHaveLength(30);
      expect(result.artworksRef.items).toHaveLength(
        expected.artworksRef.items.length
      );

      // Check that artworks have proper structure
      result.artworksRef.items.forEach((artwork, index) => {
        expect(artwork.referencedId).toBe(
          expected.artworksRef.items[index].referencedId
        );
        expect(artwork.title).toBe(expected.artworksRef.items[index].title);
        expect(typeof artwork.onView).toBe('boolean');
      });
    });
  });

  describe('Transformed fixture structure validation', () => {
    it('should have valid Person structure in transformed fixtures', () => {
      const fixtures = [
        transformedPerson1,
        transformedPerson2,
        transformedPerson6,
      ];

      fixtures.forEach((fixture, index) => {
        const person = fixture as Person;

        // Required fields
        expect(typeof person.id).toBe('number');
        expect(typeof person.name).toBe('string');
        expect(typeof person.nameSort).toBe('string');
        expect(typeof person.dates).toBe('string');
        expect(Array.isArray(person.externalUrls)).toBe(true);

        // Artworks reference structure
        expect(typeof person.artworksRef).toBe('object');
        expect(typeof person.artworksRef.module).toBe('string');
        expect(typeof person.artworksRef.totalSizeLnu).toBe('number');
        expect(Array.isArray(person.artworksRef.items)).toBe(true);

        // Persons reference structure
        expect(typeof person.personsRef).toBe('object');
        expect(typeof person.personsRef.module).toBe('string');
        expect(typeof person.personsRef.totalSizeLnu).toBe('number');
        expect(Array.isArray(person.personsRef.items)).toBe(true);
      });
    });

    it('should have properly structured artwork items in transformed fixtures', () => {
      const result = transformedPerson1 as Person;

      expect(result.artworksRef.items.length).toBeGreaterThan(0);

      result.artworksRef.items.forEach(artwork => {
        expect(typeof artwork.referencedId).toBe('number');
        expect(typeof artwork.title).toBe('string');
        expect(typeof artwork.onView).toBe('boolean');
        expect(Array.isArray(artwork.thumbnails)).toBe(true);

        if (artwork.thumbnails.length > 0) {
          const thumbnail = artwork.thumbnails[0];
          expect(typeof thumbnail.default).toBe('boolean');
          expect(typeof thumbnail.sizes).toBe('object');
          expect(typeof thumbnail.sizes.extraSmallUri).toBe('string');
          expect(typeof thumbnail.sizes.largeUri).toBe('string');
        }
      });
    });

    it('should have properly structured external URLs in transformed fixtures', () => {
      const result = transformedPerson1 as Person;

      expect(result.externalUrls.length).toBeGreaterThan(0);

      result.externalUrls.forEach(url => {
        expect(typeof url.url).toBe('string');
        expect(typeof url.label).toBe('string');
        expect(url.url.length).toBeGreaterThan(0);
        expect(url.label.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Language consistency tests', () => {
    it('should use German language fields by default', () => {
      // Transform with German explicitly
      const resultDE = transformPerson(
        person1Fixture as RawPersonData,
        MAGIC_VALUES.LANGUAGE_GERMAN
      );
      const expectedDE = transformedPerson1 as Person;

      expect(resultDE.name).toBe(expectedDE.name);
      expect(resultDE.name).toBe('Johann Balthasar Bullinger (der Jüngere)'); // German version
    });

    it('should handle English transformation differently from default', () => {
      // Transform with English
      const resultEN = transformPerson(
        person1Fixture as RawPersonData,
        MAGIC_VALUES.LANGUAGE_ENGLISH
      );
      const expectedDE = transformedPerson1 as Person;

      expect(resultEN.name).toBe('Johann Balthasar Bullinger the Younger'); // English version
      expect(resultEN.name).not.toBe(expectedDE.name); // Should be different from German default
    });
  });
});
