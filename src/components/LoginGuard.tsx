"use client";

import { useState, useEffect } from "react";

const PASSCODE = "0884818817";
const STORAGE_KEY = "deepseek_authenticated";

export function LoginGuard({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setAuthed(stored === "true");
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim() === PASSCODE) {
      localStorage.setItem(STORAGE_KEY, "true");
      setAuthed(true);
      setError("");
    } else {
      setError("รหัสไม่ถูกต้อง");
      setInput("");
    }
  }

  // Still checking localStorage
  if (authed === null) {
    return (
      <div className="flex items-center justify-center h-dvh bg-[var(--bg-canvas)]">
        <div className="flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[var(--brand)] animate-bounce" style={{ animationDelay: "0s" }} />
          <span className="w-2 h-2 rounded-full bg-[var(--brand)] animate-bounce" style={{ animationDelay: "0.15s" }} />
          <span className="w-2 h-2 rounded-full bg-[var(--brand)] animate-bounce" style={{ animationDelay: "0.3s" }} />
        </div>
      </div>
    );
  }

  // Authenticated → show app
  if (authed) return <>{children}</>;

  // Login screen
  return (
    <div className="flex items-center justify-center h-dvh bg-[var(--bg-canvas)] px-4">
      <div className="w-full max-w-sm bg-[var(--bg-surface)] rounded-2xl p-8 shadow-[var(--shadow-lg)] text-center animate-fade-in-up">
        {/* Logo */}
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--brand)] to-purple-600 flex items-center justify-center text-white font-black text-3xl">
          DS
        </div>

        <h2 className="font-heading text-xl font-bold text-[var(--text-primary)] mb-1">
          DeepSeek My Chat
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          ใส่รหัสผ่านเพื่อเข้าใช้งาน
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError("");
            }}
            placeholder="รหัสผ่าน"
            autoFocus
            className="w-full px-4 py-3 rounded-xl border border-[var(--border-light)] bg-[var(--bg-input)] text-center text-lg tracking-[6px] text-[var(--text-primary)] outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
          />

          {error && (
            <p className="mt-2 text-sm text-[var(--danger)]">{error}</p>
          )}

          <button
            type="submit"
            disabled={!input.trim()}
            className="mt-4 w-full py-3 rounded-xl bg-[var(--brand)] text-white font-semibold hover:bg-[var(--brand-hover)] disabled:bg-[var(--border-medium)] disabled:cursor-not-allowed transition-colors font-heading text-sm"
          >
            เข้าใช้งาน
          </button>
        </form>
      </div>
    </div>
  );
}
