"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import {
  COUNTRY_SOURCES,
  RESPONSE_LANGUAGES,
  DEFAULT_CHAT_CONFIG,
  buildSystemPrompt,
} from "@/lib/constants";
import type { ChatConfig } from "@/lib/types";

interface Props {
  editingChatId: string | null;
  onClose: () => void;
}

export function ChatConfigModal({ editingChatId, onClose }: Props) {
  const { chats, newChat, updateChatConfig, settings } = useStore();

  const existing = editingChatId
    ? chats.find((c) => c.id === editingChatId)
    : null;

  const [sources, setSources] = useState<string[]>(
    existing?.config.sources ?? DEFAULT_CHAT_CONFIG.sources
  );
  const [responseLanguage, setResponseLanguage] = useState<string>(
    existing?.config.responseLanguage ?? DEFAULT_CHAT_CONFIG.responseLanguage
  );
  const [name, setName] = useState(existing?.config.name ?? "");
  const [webSearch, setWebSearch] = useState(
    existing?.config.webSearch ?? DEFAULT_CHAT_CONFIG.webSearch
  );
  const [model, setModel] = useState(
    existing?.config.model ?? ""
  );

  const isEditing = !!editingChatId;
  const searchAvailable = settings.search.provider !== "none";

  function toggleSource(id: string) {
    setSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function handleSave() {
    const config: ChatConfig = { sources, responseLanguage, name: name.trim(), webSearch: webSearch && searchAvailable, model };
    if (isEditing && editingChatId) {
      updateChatConfig(editingChatId, config);
    } else {
      newChat(config);
    }
    onClose();
  }

  const promptPreview = buildSystemPrompt({
    sources,
    responseLanguage,
    webSearch,
    searchResults: webSearch && searchAvailable ? `[ผลการค้นหาอินเทอร์เน็ต ${settings.search.resultCount} รายการจากคำถามของผู้ใช้]` : undefined,
  });

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[var(--bg-surface)] rounded-2xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto custom-scrollbar shadow-[var(--shadow-lg)]">
        <h3 className="font-heading text-lg font-bold flex items-center gap-2 mb-5">
          {isEditing ? (
            <>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-5 h-5"
              >
                <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              </svg>
              แก้ไขตั้งค่าแชท
            </>
          ) : (
            <>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-5 h-5"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              ตั้งค่าแชทใหม่
            </>
          )}
        </h3>

        {/* Country source */}
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
          📌 ประเทศที่ใช้ค้นหาข้อมูล
        </p>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {COUNTRY_SOURCES.map((src) => (
            <label
              key={src.id}
              onClick={() => toggleSource(src.id)}
              className={`
                flex items-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer
                text-sm transition-all select-none
                ${
                  sources.includes(src.id)
                    ? "border-[var(--brand)] bg-[var(--brand-light)] text-[var(--brand)] font-semibold"
                    : "border-[var(--border-light)] hover:border-[var(--brand)] hover:bg-[var(--brand-light)]"
                }
              `}
            >
              <span
                className={`
                  w-[18px] h-[18px] rounded flex items-center justify-center text-[11px]
                  border-2 flex-shrink-0 transition-colors
                  ${
                    sources.includes(src.id)
                      ? "bg-[var(--brand)] border-[var(--brand)] text-white"
                      : "border-[var(--border-medium)]"
                  }
                `}
              >
                {sources.includes(src.id) ? "✓" : ""}
              </span>
              {src.label}
            </label>
          ))}
        </div>

        <hr className="border-t border-[var(--border-light)] my-4" />

        {/* Response language */}
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
          🗣️ ภาษาในการตอบ
        </p>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {RESPONSE_LANGUAGES.map((lang) => (
            <label
              key={lang.id}
              onClick={() => setResponseLanguage(lang.id)}
              className={`
                flex items-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer
                text-sm transition-all select-none
                ${
                  responseLanguage === lang.id
                    ? "border-[var(--brand)] bg-[var(--brand-light)] text-[var(--brand)] font-semibold"
                    : "border-[var(--border-light)] hover:border-[var(--brand)] hover:bg-[var(--brand-light)]"
                }
              `}
            >
              <span
                className={`
                  w-[18px] h-[18px] rounded-full flex items-center justify-center
                  border-2 flex-shrink-0 transition-colors
                  ${responseLanguage === lang.id ? "border-[var(--brand)]" : "border-[var(--border-medium)]"}
                `}
              >
                {responseLanguage === lang.id && (
                  <span className="w-[10px] h-[10px] rounded-full bg-[var(--brand)]" />
                )}
              </span>
              {lang.label}
            </label>
          ))}
        </div>

        <hr className="border-t border-[var(--border-light)] my-4" />

        {/* Model selector */}
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
          🧠 Model
        </p>
        <div className="mb-4">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
          >
            <option value="">🌐 ตามค่าเริ่มต้น ({settings.model})</option>
            <option value="deepseek-chat">🧠 deepseek-chat (V3 — แชททั่วไป)</option>
            <option value="deepseek-reasoner">🔬 deepseek-reasoner (R1 — ใช้เหตุผลขั้นสูง)</option>
          </select>
        </div>

        <hr className="border-t border-[var(--border-light)] my-4" />

        {/* Web Search toggle */}
        {searchAvailable ? (
          <>
            <label
              onClick={() => setWebSearch(!webSearch)}
              className={`
                flex items-center justify-between px-3 py-3 rounded-lg border cursor-pointer
                transition-all select-none mb-4
                ${
                  webSearch
                    ? "border-[var(--brand)] bg-[var(--brand-light)]"
                    : "border-[var(--border-light)] hover:border-[var(--brand)]"
                }
              `}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">🔍</span>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Web Search — ค้นหาข้อมูลจากอินเทอร์เน็ต
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    AI จะค้นหาข้อมูลจริงจากเว็บก่อนตอบ
                  </p>
                </div>
              </div>
              <div
                className={`
                  w-10 h-6 rounded-full transition-colors flex items-center px-[3px]
                  ${webSearch ? "bg-[var(--brand)]" : "bg-[var(--border-medium)]"}
                `}
              >
                <div
                  className={`
                    w-[18px] h-[18px] rounded-full bg-[var(--bg-surface)] shadow-sm transition-transform
                    ${webSearch ? "translate-x-[16px]" : "translate-x-0"}
                  `}
                />
              </div>
            </label>
          </>
        ) : (
          <div className="mb-4 p-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-light)] text-xs text-[var(--text-muted)] text-center">
            🔍 ยังไม่ได้ตั้งค่า Web Search — ไปที่{" "}
            <span className="text-[var(--brand)] font-semibold">ตั้งค่า API</span>{" "}
            เพื่อเปิดใช้งาน
          </div>
        )}

        <hr className="border-t border-[var(--border-light)] my-4" />

        {/* Name */}
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
          🏷️ ชื่อแชท (ไม่บังคับ)
        </p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ตั้งชื่อแชทนี้..."
          className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
        />

        {/* Preview */}
        {promptPreview && (
          <div className="mt-4 p-3 rounded-lg bg-amber-950 border border-amber-800 text-amber-300 text-xs leading-relaxed">
            <strong className="block mb-1 text-[11px] uppercase tracking-wider">
              📋 ตัวอย่าง System Prompt
            </strong>
            {promptPreview}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 justify-end mt-5">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-light)] hover:bg-[var(--border-light)] transition-colors font-heading"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-colors font-heading"
          >
            {isEditing ? "บันทึก" : "สร้างแชท"}
          </button>
        </div>
      </div>
    </div>
  );
}
