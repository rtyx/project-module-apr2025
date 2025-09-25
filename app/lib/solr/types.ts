/**
 * Types for Solr integration with Kunsthaus Zürich Collection
 */

export interface SolrSearchParams {
  query?: string;
  pageSize?: number;
  start?: number;
  sort?: string;
  lang?: string;
  filters?: Record<string, string[]>;
  dateFrom?: number;
  dateTo?: number;
  artistId?: number;
  categories?: string[];
  keywords?: string[];
  artisticMovements?: string[];
  provenanceStatuses?: string[];
  withImages?: string;
}

export interface SolrFacet {
  value: string;
  count: number;
}

export interface SolrFacets {
  artisticMovements: SolrFacet[];
  categories: SolrFacet[];
  provenanceCategories: SolrFacet[];
  keywords: SolrFacet[];
  locations: SolrFacet[];
  systematics: SolrFacet[];
  birthYears: SolrFacet[];
  deathYears: SolrFacet[];
}

export interface SolrSearchResponse {
  artworks: SolrArtwork[];
  total: number;
  start: number;
  pageSize: number;
  facets: SolrFacets;
}

export interface SolrPerson {
  id: string;
  oid: string;
  name: string | null;
  nameDe: string | null;
  nameEn: string | null;
  date: string | null;
  birthYear: number | null;
  deathYear: number | null;
  objects: number[];
  modified: Date | null;
  score: number | null;
  lang: string[];
}

export interface SolrPersonFacets {
  birthYears: SolrFacet[];
  deathYears: SolrFacet[];
}

export interface SolrPersonSearchResponse {
  persons: SolrPerson[];
  total: number;
  start: number;
  pageSize: number;
  facets: SolrPersonFacets;
}

export interface SolrArtwork {
  id: string;
  oid: string;
  title: string | null;
  titleDate: string | null;
  titleFurther: string | null;
  date: string | null;
  dateSort: number | null;
  briefDescription: string | null;
  materialTechnique: string | null;
  dimensions: string | null;
  duration: string | null;
  creditline: string | null;
  inventoryKey: string | null;
  objectNumber: string | null;
  acquisitionYear: string | null;
  personSort: string | null;
  personList: string | null;
  multiplePersons: boolean | null;
  category: string | null;
  systematic: string | null;
  artisticMovements: string[];
  keywords: string[];
  location: string[];
  provenance: string[];
  literature: string | null;
  source: string[];
  onView: string | null;
  recentAcquisition: boolean | null;
  thumbnailUrl: string | null;
  imageUrl: string | null;
  extraLargeImageUrl: string | null;
  lastModified: Date | null;
  score: number | null;
  persons: number[];
  personNames: string[];
  personDates: string[];
  encodedId: string | null;
  groupRefs: number[];
  onViewTest: string | null;
}

/**
 * Raw Solr response structure for reference
 */
export interface RawSolrResponse {
  responseHeader: {
    status: number;
    QTime: number;
  };
  response: {
    numFound: number;
    start: number;
    maxScore: number;
    numFoundExact: boolean;
    docs: RawSolrDocument[];
  };
  facet_counts: {
    facet_fields: {
      art_currenc_de_ss: any[];
      category_de_s: any[];
      category_provenance_de_s: any[];
      key_word_de_ss: any[];
      location_de_ss: any[];
      systematics_de_s: any[];
    };
  };
}

export interface RawSolrDocument {
  id: string;
  type: string;
  oid: string;
  lang: string[];
  modified: string;
  thumb_s: string | null;
  img_s: string | null;
  title_s: string | null;
  person_ns: number[];
  number_s: string | null;
  acquisition_year_s: string | null;
  literature_s: string | null;
  provenance_ss: string[];
  source_ss: string[];
  encoded_id_s: string | null;
  group_ref_ns: number[];
  on_view_test_s: string | null;
  recent_acquisition_s: string | null;
  date_n: number | null;
  on_view_s_en_s: string | null;
  person_name_en_ss: string[];
  person_date_en_ss: string[];
  title_further_en_s: string | null;
  material_tech_en_s: string | null;
  creditline_en_s: string | null;
  person_masonry_en_s: string | null;
  title_date_en_s: string | null;
  person_list_en_s: string | null;
  date_en_s: string | null;
  category_en_s: string | null;
  name_en_s: string | null;
  name_de_s: string | null;
  birth_year_n: number | null;
  objects_ns: number[];
  systematics_en_s: string | null;
  art_currenc_en_ss: string[];
  location_en_ss: string[];
  key_word_de_ss: string[];
  on_view_s_de_s: string | null;
  person_name_de_ss: string[];
  person_date_de_ss: string[];
  title_further_de_s: string | null;
  material_tech_de_s: string | null;
  creditline_de_s: string | null;
  person_masonry_de_s: string | null;
  title_date_de_s: string | null;
  person_list_de_s: string | null;
  date_de_s: string | null;
  category_de_s: string | null;
  systematics_de_s: string | null;
  art_currenc_de_ss: string[];
  location_de_ss: string[];
  _version_: number;
  score: number;
}
