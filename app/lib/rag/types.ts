export type Lang = 'en' | 'de';
export type SourceType = 'artwork' | 'person';

export interface ChunkDoc {
  id: string;
  type: SourceType;
  sourceId: number;
  lang: Lang;
  chunk: string;
  tokens?: number;
  title?: string;
  yearFrom?: string;
  onView?: boolean;
  personSort?: string;
  categories?: string[];
  systematics?: string[];
  section?:
    | 'facts'
    | 'description'
    | 'exhibition'
    | 'provenance'
    | 'literature'
    | 'identifiers'
    | 'people'
    | 'bio'
    | 'works'
    | 'raw-lite'
    | 'full'
    | 'provenance-actors'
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
