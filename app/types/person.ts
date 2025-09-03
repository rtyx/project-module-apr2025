/**
 * TypeScript interfaces for person
 */

/**
 * Transformed Person interface - the clean output format
 */
export interface Person {
  id: number;
  lastModified?: string;

  // Names and identification
  name: string;
  nameSort: string;
  firstName?: string;
  lastName?: string;

  // Life dates and places
  dates: string;
  birthYear?: number;
  deathYear?: number;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;

  // Biography and details
  biography?: string;
  nationality?: string;
  profession?: string;
  title?: string;

  // External links
  gndLink?: string;
  externalUrls: Array<{
    url: string;
    label: string;
  }>;

  // Related artworks
  artworksRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      referencedId: number;
      dateYear?: string;
      onView: boolean;
      title: string;
      thumbnails: Array<{
        default: boolean;
        lastModified?: string;
        sizes: {
          extraSmallUri: string;
          smallUri: string;
          mediumUri: string;
          largeUri: string;
          extraLargeUri?: string;
        };
      }>;
    }>;
  };

  // Related persons
  personsRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      referencedId: number;
      name: string;
      relation?: string;
    }>;
  };
}
