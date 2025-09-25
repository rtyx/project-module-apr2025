export type Lang = 'en' | 'de';
export type SourceType = 'artwork' | 'person' | 'external';

export interface ChunkDoc {
  id: string;
  type: SourceType;
  lang: Lang;
  chunk: string;
  tokens?: number;
  title?: string;
  yearFrom?: string;
  onView?: boolean;
  personSort?: string;
  personIds?: number[];
  artworkIds?: number[];
  categories?: string[];
  systematics?: string[];
  section?:
    | 'facts'
    | 'facts-physical'
    | 'facts-identifiers'
    | 'facts-collection'
    | 'facts-classification'
    | 'description'
    | 'provenance'
    | 'provenance-timeline'
    | 'provenance-status'
    | 'literature'
    | 'literature-all'
    | 'identifiers'
    | 'people'
    | 'bio'
    | 'works'
    | 'provenance-actors'
    | 'content-description'
    | 'current-location'
    | 'object-group'
    | 'overview';
  entities?: string[];
  currentLocation?: string;
  creditline?: string;
  materialTechnique?: string;
  dimensions?: string;
  date?: string;
  titleDate?: string;
  embedding?: number[];
  priority: number;
  // External content specific fields
  sourceType?: 'wikipedia' | 'gnd' | 'ulan' | 'other';
  sourceUrl?: string;
  extractedAt?: Date;
  sourceId?: number;
}

export interface QueryRequest {
  q: string;
  k?: number;
  lang?: Lang;
  filters?: Partial<{
    type: SourceType;
    onView: boolean;
    category: string;
  }>;
}

export interface QueryHit extends ChunkDoc {
  score: number;
  highlights?: string[];
}
