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

    // Build granular facts sections
    const factsPhysical = buildFactsPhysical(artwork);
    const factsIdentifiers = buildFactsIdentifiers(artwork);
    const factsCollection = buildFactsCollection(artwork);
    const factsClassification = buildFactsClassification(artwork);

    // Build granular provenance sections
    const { provenanceTimeline, provenanceStatus, entities } =
      buildProvenanceSections(artwork);

    // Build literature sections
    const { literature, literatureAll } = buildLiteratureSections(artwork);

    const contentDescription = buildContentDescription(artwork);

    const currentLocation = buildCurrentLocation(artwork);

    const objectGroup = buildObjectGroup(artwork);

    // Additional metadata fields (from previous refactoring)
    const provenanceSources = buildProvenanceSources(artwork);
    const identifiers = buildIdentifiers(artwork);
    const people = buildPeople(artwork);
    const mediaRights = buildMediaRights(artwork);

    const sections: ArtworkSections = {
      description,
      factsPhysical,
      factsIdentifiers,
      factsCollection,
      factsClassification,
      provenanceTimeline,
      provenanceStatus,
      provEntities: entities,
      literature,
      literatureAll,
      contentDescription,
      currentLocation,
      objectGroup,
      provenanceSources,
      identifiers,
      people,
      mediaRights,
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
 * Builds physical characteristics section: date, material, dimensions, inscriptions.
 */
function buildFactsPhysical(artwork: Artwork): string | undefined {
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

  if (artwork.inscription) {
    facts.push(`Inscription: ${artwork.inscription}`);
  }

  return facts.length > 0 ? facts.join('. ') : undefined;
}

/**
 * Builds identifiers section: object numbers, inventory numbers, encoded IDs.
 */
function buildFactsIdentifiers(artwork: Artwork): string | undefined {
  const identifiers: string[] = [];

  if (artwork.objectNumber) {
    identifiers.push(`Object number: ${artwork.objectNumber}`);
  }

  if (artwork.inventoryNumber) {
    identifiers.push(`Inventory number: ${artwork.inventoryNumber}`);
  }

  if (artwork.encodedId) {
    identifiers.push(`Encoded ID: ${artwork.encodedId}`);
  }

  if (artwork.otherNumber) {
    identifiers.push(`Other number: ${artwork.otherNumber}`);
  }

  return identifiers.length > 0 ? identifiers.join('. ') : undefined;
}

/**
 * Builds collection information section: creditline, location, work counts.
 */
function buildFactsCollection(artwork: Artwork): string | undefined {
  const collection: string[] = [];

  if (artwork.creditline) {
    collection.push(`Credit: ${artwork.creditline}`);
  }

  if (artwork.currentLocation?.location) {
    collection.push(`Location: ${artwork.currentLocation.location}`);
  }

  if (artwork.personWorksCount) {
    collection.push(`Collection info: ${artwork.personWorksCount}`);
  }

  if (artwork.objectWorksCount) {
    collection.push(`Object works: ${artwork.objectWorksCount}`);
  }

  return collection.length > 0 ? collection.join('. ') : undefined;
}

/**
 * Builds classification section: style, subject, type, place descriptors.
 */
function buildFactsClassification(artwork: Artwork): string | undefined {
  const classification: string[] = [];

  // Add all content description data
  if (artwork.contentDescription && artwork.contentDescription.length > 0) {
    artwork.contentDescription.forEach(desc => {
      if (desc.artisticCurrencVoc?.label) {
        classification.push(`Style: ${desc.artisticCurrencVoc.label}`);
      }
      if (desc.keyWordVoc?.label) {
        classification.push(`Subject: ${desc.keyWordVoc.label}`);
      }
      if (desc.placeGNDVoc?.label) {
        classification.push(`Place: ${desc.placeGNDVoc.label}`);
      }
      if (desc.person && desc.person.trim()) {
        classification.push(`Person depicted: ${desc.person.trim()}`);
      }
      if (desc.typeVoc?.label) {
        classification.push(`Type: ${desc.typeVoc.label}`);
      }
    });
  }

  return classification.length > 0 ? classification.join('. ') : undefined;
}

/**
 * Builds granular provenance sections: timeline and status, plus extracts entities.
 */
function buildProvenanceSections(artwork: Artwork): {
  provenanceTimeline?: string;
  provenanceStatus?: string;
  entities?: string[];
} {
  const timelineParts: string[] = [];
  const statusParts: string[] = [];
  const entities: string[] = [];

  // Build timeline from ownership data
  if (artwork.ownership && artwork.ownership.length > 0) {
    artwork.ownership.forEach(owner => {
      if (owner.provenance) {
        timelineParts.push(owner.provenance);

        // Extract entity names from provenance text
        const nameMatches = owner.provenance.match(
          /\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/g
        );
        if (nameMatches) {
          entities.push(...nameMatches);
        }
      }
    });
  }

  // Build status from curatorial notes and placeholders
  if (artwork.provenanceWithoutDate) {
    statusParts.push(artwork.provenanceWithoutDate);
  }

  if (artwork.aboutProvenance) {
    statusParts.push(artwork.aboutProvenance);
  }

  // Add provenance category/status if available
  if (artwork.ownershipStatus && artwork.ownershipStatus.length > 0) {
    const firstStatus = artwork.ownershipStatus[0];
    if (firstStatus.categoryVoc?.label) {
      statusParts.push(`Status: ${firstStatus.categoryVoc.label}`);
    }
  }

  if (artwork.provenanceCategory) {
    statusParts.push(`Category: ${artwork.provenanceCategory}`);
  }

  const provenanceTimeline =
    timelineParts.length > 0 ? timelineParts.join('. ') : undefined;
  const provenanceStatus =
    statusParts.length > 0 ? statusParts.join('. ') : undefined;
  const uniqueEntities =
    entities.length > 0 ? Array.from(new Set(entities)) : undefined;

  return {
    provenanceTimeline,
    provenanceStatus,
    entities: uniqueEntities,
  };
}

/**
 * Builds literature sections: individual entries and consolidated overview.
 */
function buildLiteratureSections(artwork: Artwork): {
  literature?: string;
  literatureAll?: string;
} {
  if (!artwork.literature) {
    return { literature: undefined, literatureAll: undefined };
  }

  const literatureText = artwork.literature.trim();

  // For individual chunking, we'll return the raw text
  // The document builder will handle splitting it into individual entries
  const literature = literatureText;

  // For consolidated overview, we'll create a summary
  const literatureAll = `Literature and Bibliography: ${literatureText}`;

  return { literature, literatureAll };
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

/**
 * Builds provenance sources list from ownership data.
 */
function buildProvenanceSources(artwork: Artwork): string[] | undefined {
  if (!artwork.ownership || artwork.ownership.length === 0) {
    return undefined;
  }

  const sources = artwork.ownership
    .map(owner => owner.source)
    .filter(
      (source): source is string => source !== null && source.trim() !== ''
    );

  // Deduplicate sources
  const uniqueSources = Array.from(new Set(sources));

  return uniqueSources.length > 0 ? uniqueSources : undefined;
}

/**
 * Builds identifiers string from inventoryNumber, encodedId, and otherNumber.
 */
function buildIdentifiers(artwork: Artwork): string | undefined {
  const identifiers: string[] = [];

  if (artwork.inventoryNumber) {
    identifiers.push(artwork.inventoryNumber);
  }

  if (artwork.encodedId) {
    identifiers.push(artwork.encodedId);
  }

  if (artwork.otherNumber) {
    identifiers.push(artwork.otherNumber);
  }

  return identifiers.length > 0 ? identifiers.join(', ') : undefined;
}

/**
 * Builds people summary from personRef and personMultipleRef.
 * Note: This creates a simplified summary since we don't have access to full person data here.
 */
function buildPeople(artwork: Artwork): string | undefined {
  const people: string[] = [];

  // Add personListLabel if available (this is already processed person data)
  if (artwork.personListLabel) {
    people.push(artwork.personListLabel);
  }

  // Add personList if available and different from personListLabel
  if (artwork.personList && artwork.personList !== artwork.personListLabel) {
    people.push(artwork.personList);
  }

  // If we have person references but no processed labels, create a basic summary
  if (people.length === 0) {
    const personRefCount = artwork.personRef?.items?.length || 0;
    const personMultipleRefCount =
      artwork.personMultipleRef?.items?.length || 0;
    const totalPersonRefs = personRefCount + personMultipleRefCount;

    if (totalPersonRefs > 0) {
      people.push(
        `${totalPersonRefs} associated person${totalPersonRefs > 1 ? 's' : ''}`
      );
    }
  }

  return people.length > 0 ? people.join('; ') : undefined;
}

/**
 * Builds media rights from multimediaMainImageRef data.
 */
function buildMediaRights(artwork: Artwork): string | undefined {
  if (
    !artwork.multimediaMainImageRef?.items ||
    artwork.multimediaMainImageRef.items.length === 0
  ) {
    return undefined;
  }

  const firstItem = artwork.multimediaMainImageRef.items[0];
  const rights: string[] = [];

  if (firstItem.photocredit) {
    rights.push(`Photo: ${firstItem.photocredit}`);
  }

  if (firstItem.internetVoc?.label) {
    rights.push(`Usage: ${firstItem.internetVoc.label}`);
  }

  if (firstItem.usage !== undefined) {
    rights.push(`Public: ${firstItem.usage ? 'Yes' : 'No'}`);
  }

  return rights.length > 0 ? rights.join('; ') : undefined;
}
