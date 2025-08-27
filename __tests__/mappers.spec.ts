import { toArtwork } from '../app/lib/object-transform';
import RAW_MINIMAL from './fixtures/raw-minimal.json';

describe('toArtwork mapper', () => {
  describe('onView detection', () => {
    it('should return false for "Nicht ausgestellt"', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.onView).toBe(false);
    });

    it('should return true for "Ausgestellt"', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjOnViewTxt_de: 'Ausgestellt',
      };
      const artwork = toArtwork(modifiedRaw, 'de');
      expect(artwork.onView).toBe(true);
    });

    it('should return true for "on display"', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjOnViewTxt_en: 'on display',
      };
      const artwork = toArtwork(modifiedRaw, 'en');
      expect(artwork.onView).toBe(true);
    });

    it('should return false for "not on display"', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjOnViewTxt_en: 'not on display',
      };
      const artwork = toArtwork(modifiedRaw, 'en');
      expect(artwork.onView).toBe(false);
    });

    it('should default to false for unknown values', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjOnViewTxt_de: 'Unbekannt',
      };
      const artwork = toArtwork(modifiedRaw, 'de');
      expect(artwork.onView).toBe(false);
    });
  });

  describe('location handling', () => {
    it('should populate currentLocation even when onView is false', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.currentLocation).toBe('Dauerleihgabe');
    });

    it('should populate currentLocationDetail even when onView is false', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.currentLocationDetail).toEqual({
        location: 'Dauerleihgabe',
        room: 'Raum 5',
        text: 'Dauerleihgabe',
      });
    });
  });

  describe('worksCount mapping', () => {
    it('should map worksCount from ObjWorksCountTxt', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.worksCount).toBe('Es sind 584 Skulpturen/Plastiken');
    });

    it('should keep personWorksCount from ObjPersonWorksCountTxt', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.personWorksCount).toBe(
        'Es sind 301 Werke von Alberto Giacometti online.'
      );
    });
  });

  describe('locationCount mapping', () => {
    it('should map locationCount from ObjLocationCountTxt regardless of onView', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.locationCount).toBe(36);
    });
  });

  describe('ownership handling', () => {
    it('should sort ownership by sort ascending', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.ownership).toBeDefined();
      if (artwork.ownership) {
        const sortValues = artwork.ownership.map(o => o.sort);
        expect(sortValues).toEqual([2, 5, 7]);
      }
    });

    it('should trim provenance strings and remove trailing newlines', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.ownership).toBeDefined();
      if (artwork.ownership) {
        const provenanceValues = artwork.ownership.map(o => o.provenance);
        expect(provenanceValues).toEqual([
          'Galerie Maeght, Paris, Kauf',
          'Galerie Beyeler, Kauf, 1963',
          'Alberto Giacometti-Stiftung, Zürich, 16.12.1965, Übernahme',
        ]);
      }
    });
  });

  describe('people deduplication', () => {
    it('should dedupe people by referencedId', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.people).toBeDefined();
      if (artwork.people) {
        expect(artwork.people.items).toHaveLength(1);
        expect(artwork.people.items[0].referencedId).toBe(942);
      }
    });

    it('should normalize referencedId casing', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjPersonRef: {
          ModuleTxt: 'Person',
          TotalSizeLnu: 1,
          Items: [{ ReferencedId: 942, LinkLabelTxt_de: 'Alberto Giacometti' }],
        },
        ObjPersonMultipleRef: {
          ModuleTxt: 'Person',
          TotalSizeLnu: 1,
          Items: [{ ReferencedId: 942, LinkLabelTxt_de: 'Alberto Giacometti' }],
        },
      };
      const artwork = toArtwork(modifiedRaw, 'de');
      expect(artwork.people).toBeDefined();
      if (artwork.people) {
        expect(artwork.people.items).toHaveLength(1);
        expect(artwork.people.items[0].referencedId).toBe(942);
      }
    });
  });

  describe('mainImage normalization', () => {
    it('should use normalized keys for internet.label', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.mainImage).toBeDefined();
      if (artwork.mainImage?.items?.[0]?.internet) {
        const internet = artwork.mainImage.items[0].internet;
        expect(internet.labelTxt_de).toBe('ONLINE (600 px)');
      }
    });
  });

  describe('contentDescription mapping', () => {
    it('should set correct filterKey for person type', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.contentDescription).toBeDefined();
      if (artwork.contentDescription) {
        const personItem = artwork.contentDescription.find(
          item => item.type === 'person'
        );
        expect(personItem).toBeDefined();
        if (personItem) {
          expect(personItem.filterKey).toBe('person_de_ss');
        }
      }
    });

    it('should set correct filterKey for person type in English', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'en');
      expect(artwork.contentDescription).toBeDefined();
      if (artwork.contentDescription) {
        const personItem = artwork.contentDescription.find(
          item => item.type === 'person'
        );
        expect(personItem).toBeDefined();
        if (personItem) {
          expect(personItem.filterKey).toBe('person_en_ss');
        }
      }
    });
  });

  describe('string hygiene', () => {
    it('should trim inscriptions', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjInscriptionTxt_de:
          '  bez. rückseitig am Sockelrand links: Alberto Giacometti  ',
      };
      const artwork = toArtwork(modifiedRaw, 'de');
      expect(artwork.inscription).toBe(
        'bez. rückseitig am Sockelrand links: Alberto Giacometti'
      );
    });

    it('should trim literature', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjLiteratureTxt: '  - One\n- Two  ',
      };
      const artwork = toArtwork(modifiedRaw, 'de');
      expect(artwork.literature).toBe('- One\n- Two');
    });
  });

  describe('ownershipStatus handling', () => {
    it('should only return ownershipStatus if there is a meaningful category', () => {
      const artwork = toArtwork(RAW_MINIMAL, 'de');
      expect(artwork.ownershipStatus).toBeUndefined();
    });

    it('should return ownershipStatus when category is present', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjOwnershipStatusGrp: {
          CategoryVoc: { NodeId: 123, LabelTxt_de: 'Eigentum' },
        },
      };
      const artwork = toArtwork(modifiedRaw, 'de');
      expect(artwork.ownershipStatus).toEqual({
        category: 'Eigentum',
      });
    });

    it('should not return ownershipStatus with undefined category', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjOwnershipStatusGrp: {
          CategoryVoc: { NodeId: 123 },
        },
      };
      const artwork = toArtwork(modifiedRaw, 'de');
      expect(artwork.ownershipStatus).toBeUndefined();
    });

    it('should not return empty ownershipStatus object', () => {
      const modifiedRaw = {
        ...RAW_MINIMAL,
        ObjOwnershipStatusGrp: {},
      };
      const artwork = toArtwork(modifiedRaw, 'de');
      expect(artwork.ownershipStatus).toBeUndefined();
    });
  });
});
