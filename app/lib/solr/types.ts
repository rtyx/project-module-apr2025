/**
 * Types for Solr integration with Kunsthaus Zürich Collection
 */

import { Artwork } from '../../types/artwork';
import { Person } from '../../types/person';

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
  artworks: Artwork[];
  total: number;
  start: number;
  pageSize: number;
  facets: SolrFacets;
}

export interface SolrPersonFacets {
  birthYears: SolrFacet[];
  deathYears: SolrFacet[];
}

export interface SolrPersonSearchResponse {
  persons: Person[];
  total: number;
  start: number;
  pageSize: number;
  facets: SolrPersonFacets;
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
