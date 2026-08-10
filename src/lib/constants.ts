import type { CountrySource, ResponseLanguage } from "./types";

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
};

export const DEFAULT_SETTINGS = {
  apiKey: "",
  baseUrl: "https://api.deepseek.com",
  model: "deepseek-chat",
  temperature: 0.7,
  maxTokens: 4096,
};

export function buildSystemPrompt(config: {
  sources: string[];
  responseLanguage: string;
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
  return lines.join("\n");
}

export function getLanguageFlag(langId: string): string {
  const lang = RESPONSE_LANGUAGES.find((l) => l.id === langId);
  return lang ? lang.label.split(" ")[0] : "";
}
