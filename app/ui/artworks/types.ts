export interface Citation {
  n: number;
  id: string;
  type: "artwork" | "person";
  sourceId: number;
  lang: "en" | "de";
  title?: string;
  score?: number;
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
