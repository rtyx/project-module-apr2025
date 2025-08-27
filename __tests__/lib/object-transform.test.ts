import { toArtwork } from '@/app/lib/object-transform';

describe('toArtwork - ContentDescription transformation', () => {
  it('should transform ObjContentDescriptionGrp to array of items', () => {
    const mockSrc = {
      Id: 123,
      __lastModified: '2025-01-01',
      ObjContentDescriptionGrp: [
        {
          ObjArtisticCurrencVoc: {
            NodeId: 100441601,
            LabelTxt_de: 'Moderne',
            LabelTxt_en: 'Modern',
          },
          ObjKeyWordVoc: null,
          ObjPlaceGNDVoc: null,
          ObjPersonTxt: '',
          ObjTypeVoc: {
            NodeId: 100062244,
            LabelTxt_de: 'Kunstströmung',
          },
        },
        {
          ObjArtisticCurrencVoc: null,
          ObjKeyWordVoc: {
            NodeId: 100099091,
            LabelTxt_de: 'Bildnis',
            LabelTxt_en: 'portrait',
          },
          ObjPlaceGNDVoc: null,
          ObjPersonTxt: '',
          ObjTypeVoc: {
            NodeId: 100037792,
            LabelTxt_de: 'Ikonografie/Sachbegriff',
          },
        },
        {
          ObjArtisticCurrencVoc: null,
          ObjKeyWordVoc: null,
          ObjPlaceGNDVoc: null,
          ObjPersonTxt: 'Diego Giacometti',
          ObjTypeVoc: {
            NodeId: 100059245,
            LabelTxt_de: 'Person/Körperschaft',
          },
        },
      ],
    };

    const result = toArtwork(mockSrc, 'de');

    expect(result.contentDescription).toBeDefined();
    expect(Array.isArray(result.contentDescription)).toBe(true);
    expect(result.contentDescription).toHaveLength(3); // Only actual content items, excluding metadata descriptors

    // Check first item (artistic currency from first group)
    expect((result.contentDescription as any)[0]).toEqual({
      type: 'artisticCurrency',
      label: 'Moderne',
      value: 'Moderne',
      filterKey: 'art_currenc_de_ss',
    });

    // Check second item (keyword from second group)
    expect((result.contentDescription as any)[1]).toEqual({
      type: 'keyword',
      label: 'Bildnis',
      value: 'Bildnis',
      filterKey: 'key_word_de_ss',
    });

    // Check third item (person from third group)
    expect((result.contentDescription as any)[2]).toEqual({
      type: 'person',
      label: 'Diego Giacometti',
      value: 'Diego Giacometti',
      filterKey: 'person_de_ss',
    });
  });

  it('should handle single ObjContentDescriptionGrp object', () => {
    const mockSrc = {
      Id: 123,
      __lastModified: '2025-01-01',
      ObjContentDescriptionGrp: {
        ObjKeyWordVoc: {
          LabelTxt_de: 'Test Keyword',
          LabelTxt_en: 'Test Keyword EN',
        },
      },
    };

    const result = toArtwork(mockSrc, 'de');

    expect(result.contentDescription).toBeDefined();
    expect(Array.isArray(result.contentDescription)).toBe(true);
    expect(result.contentDescription).toHaveLength(1);
    expect((result.contentDescription as any)[0]).toEqual({
      type: 'keyword',
      label: 'Test Keyword',
      value: 'Test Keyword',
      filterKey: 'key_word_de_ss',
    });
  });

  it('should return undefined when ObjContentDescriptionGrp is not present', () => {
    const mockSrc = {
      Id: 123,
      __lastModified: '2025-01-01',
    };

    const result = toArtwork(mockSrc, 'de');

    expect(result.contentDescription).toBeUndefined();
  });
});
