"use client";

import { useStore } from "@/lib/store";
import { getLanguageFlag, COUNTRY_SOURCES } from "@/lib/constants";

interface Props {
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
}

export function Sidebar({ open, onClose, onNewChat, onOpenSettings }: Props) {
  const { chats, currentChatId, switchChat, deleteChat } = useStore();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:relative z-50 md:z-auto
          w-72 h-dvh flex flex-col
          bg-[var(--bg-sidebar)] border-r border-[var(--border-light)]
          transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          flex-shrink-0
        `}
      >
        {/* Header */}
        <div className="p-4 border-b border-[var(--border-light)]">
          <h1 className="font-heading text-lg font-bold flex items-center gap-2.5">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--brand)] to-purple-600 text-white text-xs font-black">
              DS
            </span>
            DeepSeek My Chat
          </h1>
        </div>

        {/* New Chat */}
        <button
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="mx-3 mt-3 flex items-center gap-2 px-4 py-2.5 bg-[var(--brand)] text-white rounded-lg text-sm font-semibold hover:bg-[var(--brand-hover)] transition-colors font-heading"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-4 h-4"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          แชทใหม่
        </button>

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {chats.map((c) => {
            const sourceCount = (c.config.sources || []).length;
            const langFlag = getLanguageFlag(c.config.responseLanguage);
            return (
              <div
                key={c.id}
                onClick={() => {
                  switchChat(c.id);
                  onClose();
                }}
                className={`
                  flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg cursor-pointer
                  text-sm transition-colors group
                  ${
                    c.id === currentChatId
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium shadow-[var(--shadow-xs)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--border-light)]"
                  }
                `}
              >
                <span className="truncate flex-1">{c.title}</span>
                <span className="flex items-center gap-1.5 flex-shrink-0">
                  {sourceCount > 0 && (
                    <span
                      className="w-2 h-2 rounded-full bg-[var(--brand)]"
                      title={`${sourceCount} sources`}
                    />
                  )}
                  {langFlag && langFlag !== "auto" && (
                    <span className="text-[10px]">{langFlag}</span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChat(c.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-red-950 rounded px-1.5 py-0.5 text-sm transition-all"
                    title="ลบ"
                  >
                    ×
                  </button>
                </span>
              </div>
            );
          })}
          {chats.length === 0 && (
            <p className="text-center text-[var(--text-muted)] text-xs mt-8 px-4">
              ยังไม่มีแชท กด &quot;แชทใหม่&quot; เพื่อเริ่ม
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--border-light)]">
          <button
            onClick={() => {
              onOpenSettings();
              onClose();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--border-light)] hover:text-[var(--text-primary)] transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-4 h-4"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
            ตั้งค่า API
          </button>
        </div>
      </aside>
    </>
  );
}
