export interface ChatConfig {
  sources: string[];
  responseLanguage: string;
  name: string;
  webSearch: boolean;
  model: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: ChatMessage[];
  config: ChatConfig;
  apiConfigured: boolean;
  createdAt: number;
}

export interface SearchSettings {
  provider: "none" | "brave" | "custom";
  braveApiKey: string;
  customSearchUrl: string;
  resultCount: number;
}

export interface AppSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
  search: SearchSettings;
}

export interface CountrySource {
  id: string;
  label: string;
  emoji: string;
}

export interface ResponseLanguage {
  id: string;
  label: string;
  desc: string;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}
