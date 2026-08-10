"use client";

import { useState, useEffect, createContext, useContext } from "react";

const PASSCODE = "0884818817";
const AUTH_KEY = "deepseek_authenticated";
const USER_ID_KEY = "deepseek_user_id";

const AuthContext = createContext<{ userId: string }>({ userId: "" });

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [userId, setUserId] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored === "true") {
      const uid = localStorage.getItem(USER_ID_KEY) || hashPasscode(PASSCODE);
      setUserId(uid);
      setAuthed(true);
    } else {
      setAuthed(false);
    }
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim() === PASSCODE) {
      const uid = hashPasscode(PASSCODE);
      localStorage.setItem(AUTH_KEY, "true");
      localStorage.setItem(USER_ID_KEY, uid);
      setUserId(uid);
      setAuthed(true);
      setError("");
    } else {
      setError("รหัสไม่ถูกต้อง");
      setInput("");
    }
  }

  // Still loading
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

  // Authenticated
  if (authed) {
    return (
      <AuthContext.Provider value={{ userId }}>
        {children}
      </AuthContext.Provider>
    );
  }

  // Login screen
  return (
    <div className="flex items-center justify-center h-dvh bg-[var(--bg-canvas)] px-4">
      <div className="w-full max-w-sm bg-[var(--bg-surface)] rounded-2xl p-8 shadow-[var(--shadow-lg)] text-center animate-fade-in-up">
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

function hashPasscode(passcode: string): string {
  // Simple hash to create a stable userId from the passcode
  let hash = 0;
  for (let i = 0; i < passcode.length; i++) {
    const chr = passcode.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return "user_" + Math.abs(hash).toString(36);
}
