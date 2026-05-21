import type { ChatConfig } from "../types/chatbotTypes.js";

export const CHAT_CONFIG: ChatConfig = {
  apiUrl: "https://api.groq.com/openai/v1/chat/completions",
  apiKey: "",
  model: "meta-llama/llama-4-scout-17b-16e-instruct",
  maxTokens: 256,
  temperature: 0.7,
};
