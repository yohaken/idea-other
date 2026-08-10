"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useStore } from "@/lib/store";

export function ChatInput() {
  const { sendMessage, isGenerating, currentChatId, settings } = useStore();
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const disabled = !settings.apiKey || isGenerating || !currentChatId;

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    sendMessage(trimmed);
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [text, disabled, sendMessage]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    if (!isGenerating && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isGenerating, currentChatId]);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }

  return (
    <div className="bg-[var(--bg-surface)] border-t border-[var(--border-light)] p-2 pb-safe md:p-3">
      <div className="mx-auto max-w-3xl flex gap-1.5 md:gap-2 bg-[var(--bg-input)] border border-[var(--border-light)] rounded-xl p-1.5 transition-all focus-within:border-[var(--brand)] focus-within:shadow-[0_0_0_3px_rgba(79,70,229,0.10)]">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            autoResize();
          }}
          onKeyDown={handleKeyDown}
          placeholder="พิมพ์ข้อความ..."
          rows={1}
          disabled={disabled}
          className="flex-1 bg-transparent px-2 py-1.5 md:py-2 text-sm resize-none outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] leading-relaxed disabled:opacity-50 font-body"
        />
        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className="self-end flex items-center justify-center p-1.5 md:p-2 rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] disabled:bg-[var(--border-medium)] disabled:cursor-not-allowed transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-4 h-4"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
