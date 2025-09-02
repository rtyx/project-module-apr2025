export interface Citation {
  n: number;
  id: string;
  type: 'artwork' | 'person' | 'external';
  sourceId: number;
  lang: 'en' | 'de';
  title?: string;
  score?: number;
  // External document specific fields
  sourceType?: 'wikipedia' | 'gnd' | 'ulan' | 'other';
  sourceUrl?: string;
  extractedAt?: Date;
}

export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  citations?: Citation[];
}

export interface Turn {
  id: string;
  role: 'user' | 'assistant';
  message: ChatMessage;
}
