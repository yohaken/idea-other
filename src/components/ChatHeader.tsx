"use client";

import type { Chat } from "@/lib/types";
import { useStore } from "@/lib/store";
import { COUNTRY_SOURCES, RESPONSE_LANGUAGES } from "@/lib/constants";

interface Props {
  chat: Chat | null;
  onMenuToggle: () => void;
  onEditConfig: () => void;
  onOpenSettings: () => void;
}

const MODEL_PILLS = [
  { value: "", label: "🌐", title: "ตามค่าเริ่มต้น" },
  { value: "deepseek-chat", label: "🧠 V3", title: "deepseek-chat (V3)" },
  { value: "deepseek-reasoner", label: "🔬 R1", title: "deepseek-reasoner (R1)" },
];

export function ChatHeader({
  chat,
  onMenuToggle,
  onEditConfig,
  onOpenSettings,
}: Props) {
  const { settings, isSearching, updateChatConfig } = useStore();

  if (!chat) {
    return (
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[var(--border-light)] bg-[var(--bg-surface)] min-h-[48px]">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-1.5 rounded-lg hover:bg-[var(--border-light)] text-[var(--text-secondary)]"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <span className="text-sm text-[var(--text-muted)]">สร้างแชทใหม่เพื่อเริ่ม</span>
        <div className="flex-1" />
        {/* Model pills (even when no chat) */}
        <div className="flex items-center gap-1">
          {MODEL_PILLS.map((m) => (
            <button
              key={m.value}
              onClick={onOpenSettings}
              title={m.title}
              className={`text-[11px] px-2 py-0.5 rounded-full font-semibold font-heading transition-colors ${
                m.value === settings.model || (!m.value && !settings.model)
                  ? "bg-pink-950 text-pink-300"
                  : "bg-[var(--border-light)] text-[var(--text-muted)] hover:bg-pink-950 hover:text-pink-300"
              }`}
            >
              {m.label}
            </button>
          ))}
          <button
            onClick={onOpenSettings}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--border-light)] transition-colors ml-1"
            title="ตั้งค่า API"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <circle cx="12" cy="12" r="3" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  const sources = chat.config.sources || [];
  const langId = chat.config.responseLanguage;
  const langObj = RESPONSE_LANGUAGES.find((l) => l.id === langId);
  const langFlag = langObj?.label.split(" ")[0] ?? "";
  const activeModel = chat.config.model || settings.model;
  const searchConfigured = settings.search.provider !== "none";
  const hasWebSearch = chat.config.webSearch && searchConfigured;

  function toggleWebSearch() {
    if (!chat) return;
    const newVal = !chat.config.webSearch;
    updateChatConfig(chat.id, { ...chat.config, webSearch: newVal });
  }

  function selectModel(value: string) {
    if (!chat) return;
    updateChatConfig(chat.id, { ...chat.config, model: value });
  }

  return (
    <div className="flex items-center gap-1.5 px-2 md:px-3 py-2 border-b border-[var(--border-light)] bg-[var(--bg-surface)] min-h-[48px] flex-wrap">
      {/* Mobile hamburger */}
      <button
        onClick={onMenuToggle}
        className="md:hidden p-1.5 rounded-lg hover:bg-[var(--border-light)] text-[var(--text-secondary)] flex-shrink-0"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* Source badge */}
      {sources.length > 0 && (
        <span
          onClick={onEditConfig}
          className="text-[11px] bg-[var(--brand-light)] text-[var(--brand)] px-2 py-0.5 rounded-full font-semibold cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1 flex-shrink-0"
        >
          📂 {sources.map((sid) => {
            const src = COUNTRY_SOURCES.find((c) => c.id === sid);
            return src?.emoji ?? sid;
          }).join(" ")}
        </span>
      )}

      {/* Language badge */}
      {langId && langId !== "auto" && (
        <span
          onClick={onEditConfig}
          className="text-[11px] bg-[var(--success-light)] text-emerald-300 px-2 py-0.5 rounded-full font-semibold cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1 flex-shrink-0"
        >
          💬 {langFlag}
        </span>
      )}

      {/* Web Search quick toggle */}
      {searchConfigured && (
        <button
          onClick={toggleWebSearch}
          title={hasWebSearch ? "ปิด Web Search" : "เปิด Web Search"}
          className={`text-[11px] px-2 py-0.5 rounded-full font-semibold cursor-pointer transition-all flex items-center gap-1 flex-shrink-0 ${
            hasWebSearch
              ? isSearching
                ? "bg-blue-950 text-blue-300 animate-pulse"
                : "bg-blue-950 text-blue-300"
              : "bg-[var(--border-light)] text-[var(--text-muted)] hover:bg-blue-950 hover:text-blue-300"
          }`}
        >
          🔍 {hasWebSearch ? (isSearching ? "ค้นหา..." : "On") : "Off"}
        </button>
      )}

      {/* Edit config */}
      <button
        onClick={onEditConfig}
        className="text-[11px] border border-dashed border-[var(--border-medium)] text-[var(--text-muted)] px-2 py-0.5 rounded-full hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors flex items-center gap-1 flex-shrink-0"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-2.5 h-2.5">
          <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
        </svg>
        แก้ไข
      </button>

      <div className="flex-1 min-w-[4px]" />

      {/* Quick model pills */}
      <div className="flex items-center gap-0.5 flex-shrink-0">
        {MODEL_PILLS.map((m) => (
          <button
            key={m.value}
            onClick={() => selectModel(m.value)}
            title={m.title}
            className={`text-[11px] px-2 py-0.5 rounded-full font-semibold font-heading transition-colors ${
              activeModel === m.value || (!activeModel && !m.value)
                ? "bg-pink-950 text-pink-300 shadow-[var(--shadow-xs)]"
                : "bg-[var(--border-light)] text-[var(--text-muted)] hover:bg-pink-950 hover:text-pink-300"
            }`}
          >
            {m.label}
          </button>
        ))}

        {/* Settings gear */}
        <button
          onClick={onOpenSettings}
          className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--border-light)] transition-colors ml-0.5 flex-shrink-0"
          title="ตั้งค่า API"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <circle cx="12" cy="12" r="3" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
        </button>
      </div>
    </div>
  );
}
