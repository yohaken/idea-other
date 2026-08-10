import type { CountrySource, ResponseLanguage, SearchResult } from "./types";

export const COUNTRY_SOURCES: CountrySource[] = [
  { id: "cn", label: "🇨🇳 จีน", emoji: "🇨🇳" },
  { id: "th", label: "🇹🇭 ไทย", emoji: "🇹🇭" },
  { id: "jp", label: "🇯🇵 ญี่ปุ่น", emoji: "🇯🇵" },
  { id: "kr", label: "🇰🇷 เกาหลี", emoji: "🇰🇷" },
  { id: "us", label: "🇺🇸 สหรัฐฯ", emoji: "🇺🇸" },
  { id: "gb", label: "🌍 ทั่วโลก", emoji: "🌍" },
];

export const RESPONSE_LANGUAGES: ResponseLanguage[] = [
  { id: "auto", label: "🔁 ตามผู้ใช้", desc: "ตอบตามภาษาที่ถาม" },
  { id: "th", label: "🇹🇭 ไทย", desc: "ตอบเป็นภาษาไทย" },
  { id: "en", label: "🇬🇧 English", desc: "ตอบเป็นภาษาอังกฤษ" },
  { id: "zh", label: "🇨🇳 中文", desc: "ตอบเป็นภาษาจีน" },
  { id: "ja", label: "🇯🇵 日本語", desc: "ตอบเป็นภาษาญี่ปุ่น" },
  { id: "kr", label: "🇰🇷 한국어", desc: "ตอบเป็นภาษาเกาหลี" },
];

export const DEFAULT_CHAT_CONFIG = {
  sources: ["cn"],
  responseLanguage: "auto",
  name: "",
  webSearch: false,
  model: "",
};

export const DEFAULT_SEARCH_SETTINGS = {
  provider: "none" as const,
  braveApiKey: "",
  customSearchUrl: "",
  resultCount: 5,
};

export const DEFAULT_SETTINGS = {
  apiKey: "",
  baseUrl: "https://api.deepseek.com",
  model: "deepseek-chat",
  temperature: 0.7,
  maxTokens: 4096,
  search: { ...DEFAULT_SEARCH_SETTINGS },
};

export function buildSystemPrompt(config: {
  sources: string[];
  responseLanguage: string;
  webSearch?: boolean;
  searchResults?: string;
}): string {
  const lines: string[] = [];
  if (config.sources.length > 0) {
    const labels = config.sources.map((sid) => {
      const src = COUNTRY_SOURCES.find((c) => c.id === sid);
      return src ? src.label.split(" ")[1] : sid;
    });
    if (labels.length === 1) {
      lines.push(
        `กรุณาค้นหาข้อมูลและอ้างอิงจากแหล่งข้อมูลของประเทศ${labels[0]}เป็นหลัก`
      );
    } else {
      lines.push(
        `กรุณาค้นหาข้อมูลและอ้างอิงจากแหล่งข้อมูลของประเทศต่อไปนี้: ${labels.join(", ")}`
      );
    }
  }
  if (config.responseLanguage && config.responseLanguage !== "auto") {
    const lang = RESPONSE_LANGUAGES.find(
      (l) => l.id === config.responseLanguage
    );
    if (lang) lines.push(`กรุณาตอบ${lang.desc}`);
  }
  if (config.searchResults) {
    lines.push(`\n[ผลการค้นหาจากอินเทอร์เน็ต]\n${config.searchResults}\n\nกรุณาใช้ข้อมูลจากผลการค้นหาด้านบนประกอบการตอบคำถาม`);
  }
  return lines.join("\n");
}

export function getLanguageFlag(langId: string): string {
  const lang = RESPONSE_LANGUAGES.find((l) => l.id === langId);
  return lang ? lang.label.split(" ")[0] : "";
}

/* ── Search Providers ── */

export async function searchBrave(
  query: string,
  apiKey: string,
  count: number
): Promise<SearchResult[]> {
  const res = await fetch(
    `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=${count}`,
    {
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip",
        "X-Subscription-Token": apiKey,
      },
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.meta?.error || err.detail || `Brave Search error (${res.status})`
    );
  }

  const data = await res.json();
  return (data.web?.results || []).map((r: { title: string; url: string; description: string }) => ({
    title: r.title,
    url: r.url,
    snippet: r.description,
  }));
}

export async function searchCustom(
  query: string,
  endpoint: string,
  count: number
): Promise<SearchResult[]> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, count }),
  });

  if (!res.ok) {
    throw new Error(`Search endpoint error (${res.status})`);
  }

  const data = await res.json();
  return (data.results || data.items || []).map(
    (r: { title?: string; url?: string; link?: string; snippet?: string; description?: string }) => ({
      title: r.title || "",
      url: r.url || r.link || "",
      snippet: r.snippet || r.description || "",
    })
  );
}

export function formatSearchResults(
  results: SearchResult[],
  query: string
): string {
  if (results.length === 0) return "";
  return results
    .map(
      (r, i) =>
        `${i + 1}. ${r.title}\n   URL: ${r.url}\n   ${r.snippet}`
    )
    .join("\n\n");
}
