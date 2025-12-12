export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum GeminiModel {
  FLASH = 'gemini-2.5-flash',
  PRO = 'gemini-3-pro-preview',
}

export interface AppConfig {
  model: GeminiModel;
}

export interface ChatSessionState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}