import { parseZetcomXML } from '../../app/lib/zetcom/parser';
import fs from 'fs';
import path from 'path';

// Load the XML fixture
const xmlFixturePath = path.join(
  __dirname,
  '../fixtures/zetcom-artwork-4161.xml'
);
const artwork4161XML = fs.readFileSync(xmlFixturePath, 'utf-8');

describe('parseZetcomXML', () => {
  it('should parse artwork 4161 XML correctly', () => {
    const artwork = parseZetcomXML(artwork4161XML);

    expect(artwork.id).toBe(4161);
    expect(artwork.title).toContain('Tête qui regarde');
    expect(artwork.objectNumber).toBe('GS 012');
    expect(artwork.acquisitionYear).toBe(1928);
    expect(artwork.personSort).toContain('Alberto Giacometti');
    expect(artwork.materialTechnique).toContain('Marble');
    expect(artwork.dimensions).toContain('41 x 37 x 8 cm');
    expect(artwork.creditline).toContain('Kunst Museum Winterthur');
    expect(artwork.currentLocation).toContain('Winterthur');
    expect(artwork.briefDescription).toBeDefined();
    expect(artwork.briefDescription).toContain('Tête qui regarde');
    expect(artwork.briefDescription).toContain('Giacometti');
  });

  it('should parse artwork 4161 XML in English', () => {
    const artwork = parseZetcomXML(artwork4161XML, 'en');

    expect(artwork.id).toBe(4161);
    expect(artwork.title).toContain('Tête qui regarde');
    expect(artwork.objectNumber).toBe('GS 012');
    expect(artwork.acquisitionYear).toBe(1928);
    expect(artwork.personSort).toContain('Alberto Giacometti');
    expect(artwork.materialTechnique).toContain('Marble');
    expect(artwork.dimensions).toContain('41 x 37 x 8 cm');
    expect(artwork.creditline).toContain('Kunst Museum Winterthur');
    expect(artwork.currentLocation).toContain('Winterthur');
    expect(artwork.briefDescription).toBeDefined();
    expect(artwork.briefDescription).toContain('Tête qui regarde');
    expect(artwork.briefDescription).toContain('Giacometti');
  });

  it('should parse artwork 4161 XML in German', () => {
    const artwork = parseZetcomXML(artwork4161XML, 'de');

    expect(artwork.id).toBe(4161);
    expect(artwork.title).toContain('Tête qui regarde');
    expect(artwork.objectNumber).toBe('GS 012');
    expect(artwork.acquisitionYear).toBe(1928);
    expect(artwork.personSort).toContain('Alberto Giacometti');
    expect(artwork.materialTechnique).toContain('Marmor');
    expect(artwork.dimensions).toContain('41 x 37 x 8 cm');
    expect(artwork.creditline).toContain('Kunst Museum Winterthur');
    expect(artwork.currentLocation).toContain('Winterthur');
    expect(artwork.briefDescription).toBeDefined();
    expect(artwork.briefDescription).toContain('Tête qui regarde');
    expect(artwork.briefDescription).toContain('Giacometti');
  });

  it('should handle missing fields gracefully', () => {
    const artwork = parseZetcomXML(artwork4161XML);

    expect(artwork.inventoryKey).toBeNull();
    expect(artwork.categoryId).toBeNull();
    expect(artwork.systematicId).toBeNull();
    expect(artwork.duration).toBeNull();
    expect(artwork.imageUrl).toBeNull();
  });

  it('should extract provenance information correctly', () => {
    const artwork = parseZetcomXML(artwork4161XML);

    expect(artwork.provenanceLiterature).toContain('Galerie Beyeler');
    expect(artwork.provenanceLiterature).toContain(
      'Sammlung G. David Thompson'
    );
    expect(artwork.provenanceLiterature).toContain(
      'Alberto Giacometti-Stiftung'
    );
    expect(artwork.aboutProvenance).toContain('Galerie Beyeler');
    expect(artwork.provenanceText).toContain('Galerie Beyeler');
  });

  it('should handle empty XML gracefully', () => {
    const emptyXML =
      '<?xml version="1.0"?><application><modules><module name="Object"><moduleItem id="123"></moduleItem></module></modules></application>';
    const artwork = parseZetcomXML(emptyXML);

    expect(artwork.id).toBe(123);
    expect(artwork.title).toBe('');
    expect(artwork.objectNumber).toBeNull();
    expect(artwork.personSort).toBe('');
    expect(artwork.materialTechnique).toBe('');
    expect(artwork.dimensions).toBe('');
    expect(artwork.creditline).toBe('');
    expect(artwork.briefDescription).toBe('');
    expect(artwork.provenanceLiterature).toBe('');
  });

  it('should extract multimedia items correctly', () => {
    const artwork = parseZetcomXML(artwork4161XML);

    expect(artwork.multimediaItems).toBeDefined();
    expect(artwork.multimediaItems).toHaveLength(3);

    // Check first multimedia item
    expect(artwork.multimediaItems![0].id).toBe(3528);
    expect(artwork.multimediaItems![0].imageIdentifier).toBe('Image');
    expect(artwork.multimediaItems![0].isThumbnail).toBe(false);
    expect(artwork.multimediaItems![0].mediumUri).toBe(
      '/ria-ws/application/module/Multimedia/3528/thumbnail?size=MEDIUM'
    );

    // Check second multimedia item
    expect(artwork.multimediaItems![1].id).toBe(369209);
    expect(artwork.multimediaItems![1].imageIdentifier).toBe('Image');
    expect(artwork.multimediaItems![1].isThumbnail).toBe(false);

    // Check third multimedia item (main thumbnail)
    expect(artwork.multimediaItems![2].id).toBe(369226);
    expect(artwork.multimediaItems![2].imageIdentifier).toBe(
      'Werkabbildung High KHZ'
    );
    expect(artwork.multimediaItems![2].isThumbnail).toBe(true);
    expect(artwork.multimediaItems![2].mediumUri).toBe(
      '/ria-ws/application/module/Multimedia/369226/thumbnail?size=MEDIUM'
    );
  });

  it('should throw error for invalid XML structure', () => {
    const invalidXML = '<?xml version="1.0"?><invalid></invalid>';

    expect(() => {
      parseZetcomXML(invalidXML);
    }).toThrow('Invalid XML structure: moduleItem not found');
  });
});
