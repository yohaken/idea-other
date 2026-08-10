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

export function ChatHeader({
  chat,
  onMenuToggle,
  onEditConfig,
  onOpenSettings,
}: Props) {
  const { settings, isSearching } = useStore();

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
        <span className="text-sm text-[var(--text-muted)]">
          สร้างแชทใหม่เพื่อเริ่ม
        </span>
        <div className="flex-1" />
        <span className="text-xs bg-pink-950 text-pink-300 px-2 py-0.5 rounded-full font-semibold font-heading cursor-pointer" onClick={onOpenSettings}>
          {settings.model}
        </span>
      </div>
    );
  }

  const sources = chat.config.sources || [];
  const langId = chat.config.responseLanguage;
  const langObj = RESPONSE_LANGUAGES.find((l) => l.id === langId);
  const langFlag = langObj?.label.split(" ")[0] ?? "";
  const hasWebSearch = chat.config.webSearch && settings.search.provider !== "none";

  return (
    <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[var(--border-light)] bg-[var(--bg-surface)] min-h-[48px] flex-wrap">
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

      {/* Source badge */}
      {sources.length > 0 && (
        <span
          onClick={onEditConfig}
          className="text-[11px] bg-[var(--brand-light)] text-[var(--brand)] px-2 py-0.5 rounded-full font-semibold cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1"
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
          className="text-[11px] bg-[var(--success-light)] text-emerald-800 px-2 py-0.5 rounded-full font-semibold cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1"
        >
          💬 {langFlag}
        </span>
      )}

      {/* Web Search badge */}
      {hasWebSearch && (
        <span
          onClick={onEditConfig}
          className={`text-[11px] px-2 py-0.5 rounded-full font-semibold cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1 ${
            isSearching
              ? "bg-blue-950 text-blue-300 animate-pulse"
              : "bg-blue-950 text-blue-300"
          }`}
        >
          🔍 {isSearching ? "กำลังค้นหา..." : "Web Search"}
        </span>
      )}

      {/* Edit config */}
      <button
        onClick={onEditConfig}
        className="text-[11px] border border-dashed border-[var(--border-medium)] text-[var(--text-muted)] px-2 py-0.5 rounded-full hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors flex items-center gap-1"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-2.5 h-2.5">
          <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
        </svg>
        แก้ไข
      </button>

      <div className="flex-1" />

      {/* Model badge */}
      <span
        className="text-xs bg-pink-950 text-pink-300 px-2 py-0.5 rounded-full font-semibold font-heading cursor-pointer"
        onClick={onOpenSettings}
      >
        {settings.model}
      </span>
    </div>
  );
}
