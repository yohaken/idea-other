"use client";

import type { Chat } from "@/lib/types";
import { useStore } from "@/lib/store";
import { COUNTRY_SOURCES, RESPONSE_LANGUAGES } from "@/lib/constants";
import { useState, useRef, useEffect } from "react";

interface Props {
  chat: Chat | null;
  onMenuToggle: () => void;
  onEditConfig: () => void;
  onOpenSettings: () => void;
}

const MODELS = [
  { value: "", label: "🌐 ตามค่าเริ่มต้น" },
  { value: "deepseek-chat", label: "🧠 deepseek-chat (V3)" },
  { value: "deepseek-reasoner", label: "🔬 deepseek-reasoner (R1)" },
];

function modelLabel(value: string): string {
  const m = MODELS.find((x) => x.value === value);
  return m ? m.label : value || "🌐 default";
}

export function ChatHeader({
  chat,
  onMenuToggle,
  onEditConfig,
  onOpenSettings,
}: Props) {
  const { settings, isSearching, updateChatConfig } = useStore();
  const [modelOpen, setModelOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setModelOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function selectModel(value: string) {
    if (!chat) return;
    updateChatConfig(chat.id, { ...chat.config, model: value });
    setModelOpen(false);
  }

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
          {modelLabel(settings.model)}
        </span>
      </div>
    );
  }

  const sources = chat.config.sources || [];
  const langId = chat.config.responseLanguage;
  const langObj = RESPONSE_LANGUAGES.find((l) => l.id === langId);
  const langFlag = langObj?.label.split(" ")[0] ?? "";
  const hasWebSearch = chat.config.webSearch && settings.search.provider !== "none";
  const activeModel = chat.config.model || settings.model;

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
          className="text-[11px] bg-[var(--success-light)] text-emerald-300 px-2 py-0.5 rounded-full font-semibold cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1"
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

      {/* Model selector */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setModelOpen(!modelOpen)}
          className="text-xs bg-pink-950 text-pink-300 px-2 py-0.5 rounded-full font-semibold font-heading cursor-pointer hover:bg-pink-900 transition-colors flex items-center gap-1"
        >
          {activeModel === "deepseek-chat" ? "🧠 V3" : activeModel === "deepseek-reasoner" ? "🔬 R1" : "🌐 default"}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {modelOpen && (
          <div className="absolute right-0 top-full mt-1 w-56 bg-[var(--bg-surface)] border border-[var(--border-light)] rounded-xl shadow-[var(--shadow-lg)] z-50 py-1 animate-fade-in">
            {MODELS.map((m) => (
              <button
                key={m.value}
                onClick={() => selectModel(m.value)}
                className={`w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--border-light)] transition-colors font-body ${
                  activeModel === m.value ? "text-[var(--brand)] font-semibold" : "text-[var(--text-primary)]"
                }`}
              >
                {m.label}
                {activeModel === m.value && (
                  <span className="float-right text-[var(--brand)]">✓</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
