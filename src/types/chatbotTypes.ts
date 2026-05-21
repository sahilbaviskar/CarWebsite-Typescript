export interface ChatConfig {
  apiUrl: string;
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
}

export type Role = "system" | "user" | "assistant";

export interface ChatMessage {
  role: Role;
  content: string;
}

export interface GroqResponse {
  choices?: {
    message?: {
      content?: string;
    };
  }[];
}
