export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

export interface Turn {
  id: string;
  role: 'user' | 'assistant';
  message: ChatMessage;
}
