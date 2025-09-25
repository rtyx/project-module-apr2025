/**
 * Defines the structure of an artwork object
 */

type Vocab = { id: number; label: string };

export interface Artwork {
  id: number;
  onView: boolean;

  // Image URL for frontend compatibility
  imageUrl: string | null;

  // Artistic movements for frontend compatibility
  movements: string[];

  // Person display for frontend compatibility
  personsDisplay: string;

  // Person IDs for filtering
  persons: number[];

  title: string;
  titleFurther: string;
  titleDate: string;
  date: string;
  dateSort: string;
  personSort: string;

  briefDescription: string | null;
  briefDescriptionSource: string | null;

  materialTechnique: string;
  dimensions: string;
  creditline: string;
  inscription: string;
  inscriptionsMarks: string;

  editionNumber: string | null;
  edition: string | null;

  objectNumber: string;
  acquisitionYear: string;

  literature: string;

  currentLocationLabel: string;
  currentLocation: {
    location: string;
    room?: { nodeId: number; label: string };
    text: string;
  };

  recentAcquisition: boolean;
  personListLabel: string;
  personList?: string;
  personMasonry: string;
  multiplePersons: boolean;
  duration: string | null;

  objectWorksCount: string;
  personWorksCount: string;

  provenanceWithoutDate: string;
  aboutProvenance: string | null;
  provenanceCategory: string | null;
  provenancePlaceholder: string | null;
  provenanceInternetPublic: boolean;
  provenanceLit?: string;

  encodedId: string;
  otherNumber: string | null;

  bernerAmpel: string | null;
  locationCount: number;
  lastModified?: string;

  multimediaRef: {
    module: string;
    totalSizeLnu: number;
    items: unknown[];
  };

  multimediaMainImageRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      referencedId: number;
      thumbnails: Array<{
        default: boolean;
        sizes: {
          extraSmallUri: string;
          smallUri: string;
          mediumUri: string;
          largeUri: string;
          extraLargeUri?: string;
        };
        lastModified?: string;
      }>;
      photocredit: string;
      usage: boolean;
      internetVoc: { nodeId: number; label: string };
    }>;
  };

  personRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      perDate: string;
      linkLabel: string;
      referencedId: number;
      sort?: number | null;
    }>;
  };

  personMultipleRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      perDate: string;
      linkLabel: string;
      referencedId: number;
      sort?: number | null;
    }>;
  };

  contentDescription: Array<{
    artisticCurrencVoc?: Vocab | null;
    keyWordVoc?: Vocab | null;
    placeGNDVoc?: Vocab | null;
    person?: string;
    typeVoc?: Vocab | null;
  }>;

  objectARef: { module: string; totalSizeLnu: number; items: unknown[] };
  objectBRef: { module: string; totalSizeLnu: number; items: unknown[] };

  ownership: Array<{
    provenance: string;
    source: string | null;
    sort: number;
  }>;

  objectGroupRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{ referencedId: number }>;
  };

  ownershipStatus: Array<{ categoryVoc?: Vocab | null }>;

  onlineCollectionRef: {
    module: string;
    totalSizeLnu: number;
    items: unknown[];
  };
  objectAMulRef: unknown[];
  objectBMulRef: unknown[];

  // Optional extras that may appear in some records:
  inventoryNumber?: string;
}

// Export the Vocab type as well
export type { Vocab };

// Extract content description interface for reuse
export interface ContentDescriptionItem {
  artisticCurrencVoc?: Vocab | null;
  keyWordVoc?: Vocab | null;
  placeGNDVoc?: Vocab | null;
  person?: string;
  typeVoc?: Vocab | null;
}
