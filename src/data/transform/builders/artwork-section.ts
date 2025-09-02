/**
 * @fileoverview Artwork section building utilities.
 *
 * This module provides functions for building document sections specifically
 * from clean, transformed Artwork data. Much simpler than the old raw data approach.
 *
 * @module artwork-section-builder
 */

import type { Artwork } from '../../../../app/types/artwork';
import type { ArtworkSections, ProcessingResult } from '../../types';

/**
 * Builds all sections from transformed artwork data.
 *
 * @param artwork - Transformed artwork object
 * @returns Processing result with all sections
 */
export function buildArtworkSections(
  artwork: Artwork
): ProcessingResult<ArtworkSections> {
  try {
    if (!artwork || !artwork.id) {
      return {
        success: false,
        errors: ['Invalid artwork object'],
      };
    }

    const description = buildDescription(artwork);

    const facts = buildFacts(artwork);

    const { provenance, entities } = buildProvenance(artwork);

    const literature = buildLiterature(artwork);

    const contentDescription = buildContentDescription(artwork);

    const currentLocation = buildCurrentLocation(artwork);

    const objectGroup = buildObjectGroup(artwork);

    const sections: ArtworkSections = {
      description,
      facts,
      provenance,
      provEntities: entities,
      literature,
      contentDescription,
      currentLocation,
      objectGroup,
    };

    return {
      success: true,
      data: sections,
    };
  } catch (error) {
    return {
      success: false,
      errors: [`Error building artwork sections: ${(error as Error).message}`],
    };
  }
}

/**
 * Builds description section from artwork fields.
 */
function buildDescription(artwork: Artwork): string {
  const parts: string[] = [];

  if (artwork.title) {
    parts.push(artwork.title);
  }

  if (artwork.titleFurther) {
    parts.push(artwork.titleFurther);
  }

  if (artwork.titleDate) {
    parts.push(artwork.titleDate);
  }

  if (artwork.briefDescription) {
    parts.push(artwork.briefDescription);
  }

  if (artwork.personListLabel) {
    parts.push(`Artist: ${artwork.personListLabel}`);
  }

  return parts.filter(Boolean).join('. ');
}

/**
 * Builds facts section from technical fields.
 */
function buildFacts(artwork: Artwork): string {
  const facts: string[] = [];

  if (artwork.date) {
    facts.push(`Date: ${artwork.date}`);
  }

  if (artwork.materialTechnique) {
    facts.push(`Material: ${artwork.materialTechnique}`);
  }

  if (artwork.dimensions) {
    facts.push(`Dimensions: ${artwork.dimensions}`);
  }

  if (artwork.creditline) {
    facts.push(`Credit: ${artwork.creditline}`);
  }

  if (artwork.objectNumber) {
    facts.push(`Object number: ${artwork.objectNumber}`);
  }

  if (artwork.inscription) {
    facts.push(`Inscription: ${artwork.inscription}`);
  }

  if (artwork.currentLocation?.location) {
    facts.push(`Location: ${artwork.currentLocation.location}`);
  }

  if (artwork.personWorksCount) {
    facts.push(`Collection info: ${artwork.personWorksCount}`);
  }

  if (artwork.objectWorksCount) {
    facts.push(`Object works: ${artwork.objectWorksCount}`);
  }

  // Add all content description data
  if (artwork.contentDescription && artwork.contentDescription.length > 0) {
    artwork.contentDescription.forEach(desc => {
      if (desc.artisticCurrencVoc?.label) {
        facts.push(`Style: ${desc.artisticCurrencVoc.label}`);
      }
      if (desc.keyWordVoc?.label) {
        facts.push(`Subject: ${desc.keyWordVoc.label}`);
      }
      if (desc.placeGNDVoc?.label) {
        facts.push(`Place: ${desc.placeGNDVoc.label}`);
      }
      if (desc.person && desc.person.trim()) {
        facts.push(`Person depicted: ${desc.person.trim()}`);
      }
      if (desc.typeVoc?.label) {
        facts.push(`Type: ${desc.typeVoc.label}`);
      }
    });
  }

  return facts.join('. ');
}

/**
 * Builds provenance section and extracts entities.
 */
function buildProvenance(artwork: Artwork): {
  provenance?: string;
  entities?: string[];
} {
  const provenanceParts: string[] = [];
  const entities: string[] = [];

  if (artwork.ownership && artwork.ownership.length > 0) {
    artwork.ownership.forEach(owner => {
      if (owner.provenance) {
        provenanceParts.push(owner.provenance);

        const nameMatches = owner.provenance.match(
          /\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/g
        );
        if (nameMatches) {
          entities.push(...nameMatches);
        }
      }
    });
  }

  if (artwork.provenanceWithoutDate) {
    provenanceParts.push(artwork.provenanceWithoutDate);
  }

  if (artwork.aboutProvenance) {
    provenanceParts.push(artwork.aboutProvenance);
  }

  const provenance =
    provenanceParts.length > 0 ? provenanceParts.join('. ') : undefined;
  const uniqueEntities =
    entities.length > 0 ? [...new Set(entities)] : undefined;

  return { provenance, entities: uniqueEntities };
}

/**
 * Builds literature section from bibliography data.
 */
function buildLiterature(artwork: Artwork): string | undefined {
  if (!artwork.literature) {
    return undefined;
  }

  return artwork.literature.trim();
}

/**
 * Builds content description section from artistic analysis data.
 */
function buildContentDescription(artwork: Artwork): string | undefined {
  if (!artwork.contentDescription || artwork.contentDescription.length === 0) {
    return undefined;
  }

  const parts: string[] = [];

  artwork.contentDescription.forEach(desc => {
    if (desc.artisticCurrencVoc?.label) {
      parts.push(`Style: ${desc.artisticCurrencVoc.label}`);
    }
    if (desc.keyWordVoc?.label) {
      parts.push(`Subject: ${desc.keyWordVoc.label}`);
    }
    if (desc.placeGNDVoc?.label) {
      parts.push(`Place: ${desc.placeGNDVoc.label}`);
    }
    if (desc.person && desc.person.trim()) {
      parts.push(`Person depicted: ${desc.person.trim()}`);
    }
    if (desc.typeVoc?.label) {
      parts.push(`Type: ${desc.typeVoc.label}`);
    }
  });

  return parts.length > 0 ? parts.join('. ') : undefined;
}

/**
 * Builds current location section from location and exhibition data.
 */
function buildCurrentLocation(artwork: Artwork): string | undefined {
  const parts: string[] = [];

  if (artwork.currentLocationLabel) {
    parts.push(artwork.currentLocationLabel);
  }

  if (artwork.currentLocation?.location) {
    parts.push(artwork.currentLocation.location);
  }

  if (artwork.currentLocation?.text) {
    parts.push(artwork.currentLocation.text);
  }

  return parts.length > 0 ? parts.join('. ') : undefined;
}

/**
 * Builds object group section from related artworks data.
 */
function buildObjectGroup(artwork: Artwork): string | undefined {
  if (!artwork.objectGroupRef || artwork.objectGroupRef.items.length === 0) {
    return undefined;
  }

  const count = artwork.objectGroupRef.items.length;
  return `Related artworks: ${count} items in object group`;
}
