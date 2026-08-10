"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
} from "react";
import type { Chat, ChatConfig, ChatMessage, AppSettings } from "./types";
import {
  DEFAULT_SETTINGS,
  buildSystemPrompt,
  searchBrave,
  searchCustom,
  formatSearchResults,
} from "./constants";
import { useAuth } from "@/components/LoginGuard";
import {
  loadAllChats,
  saveAllChats,
  loadSettingsFromFirestore,
  saveSettingsToFirestore,
} from "./firestore";

/* ── State ── */

interface StoreState {
  chats: Chat[];
  currentChatId: string | null;
  isGenerating: boolean;
  isSearching: boolean;
  isSyncing: boolean;
  settings: AppSettings;
}

const initialState: StoreState = {
  chats: [],
  currentChatId: null,
  isGenerating: false,
  isSearching: false,
  isSyncing: true,
  settings: { ...DEFAULT_SETTINGS },
};

/* ── Actions ── */

type Action =
  | { type: "LOAD_CHATS"; chats: Chat[] }
  | { type: "LOAD_SETTINGS"; settings: AppSettings }
  | { type: "NEW_CHAT"; chat: Chat }
  | { type: "SWITCH_CHAT"; id: string }
  | { type: "DELETE_CHAT"; id: string }
  | { type: "UPDATE_CHAT_CONFIG"; id: string; config: ChatConfig }
  | { type: "ADD_MESSAGE"; chatId: string; message: ChatMessage }
  | { type: "SET_BOT_REPLY"; chatId: string; idx: number; content: string }
  | { type: "SET_GENERATING"; value: boolean }
  | { type: "SET_SEARCHING"; value: boolean }
  | { type: "SET_SYNCING"; value: boolean }
  | { type: "SET_SETTINGS"; settings: AppSettings };

function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case "LOAD_CHATS":
      return { ...state, chats: action.chats, isSyncing: false };
    case "LOAD_SETTINGS":
      return { ...state, settings: action.settings };
    case "NEW_CHAT":
      return {
        ...state,
        chats: [action.chat, ...state.chats],
        currentChatId: action.chat.id,
      };
    case "SWITCH_CHAT":
      return { ...state, currentChatId: action.id };
    case "DELETE_CHAT": {
      const filtered = state.chats.filter((c) => c.id !== action.id);
      const nextId =
        state.currentChatId === action.id
          ? filtered.length > 0
            ? filtered[0].id
            : null
          : state.currentChatId;
      return { ...state, chats: filtered, currentChatId: nextId };
    }
    case "UPDATE_CHAT_CONFIG": {
      const chats = state.chats.map((c) =>
        c.id === action.id ? { ...c, config: action.config } : c
      );
      return { ...state, chats };
    }
    case "ADD_MESSAGE": {
      const chats = state.chats.map((c) => {
        if (c.id !== action.chatId) return c;
        return { ...c, messages: [...c.messages, action.message] };
      });
      return { ...state, chats };
    }
    case "SET_BOT_REPLY": {
      const chats = state.chats.map((c) => {
        if (c.id !== action.chatId) return c;
        const msgs = [...c.messages];
        msgs[action.idx] = { ...msgs[action.idx], content: action.content };
        return { ...c, messages: msgs };
      });
      return { ...state, chats };
    }
    case "SET_GENERATING":
      return { ...state, isGenerating: action.value };
    case "SET_SEARCHING":
      return { ...state, isSearching: action.value };
    case "SET_SYNCING":
      return { ...state, isSyncing: action.value };
    case "SET_SETTINGS":
      return { ...state, settings: action.settings };
    default:
      return state;
  }
}

/* ── Context ── */

interface StoreCtx extends StoreState {
  dispatch: React.Dispatch<Action>;
  sendMessage: (content: string) => Promise<void>;
  newChat: (config: ChatConfig) => void;
  switchChat: (id: string) => void;
  deleteChat: (id: string) => void;
  updateChatConfig: (id: string, config: ChatConfig) => void;
  saveSettings: (s: AppSettings) => void;
  getCurrentChat: () => Chat | undefined;
}

const StoreContext = createContext<StoreCtx | null>(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be inside StoreProvider");
  return ctx;
}

function migrateChat(chat: Chat): Chat {
  if (!chat.config) {
    chat.config = { sources: ["cn"], responseLanguage: "auto", name: "", webSearch: false, model: "" };
  } else {
    if (chat.config.webSearch === undefined) chat.config.webSearch = false;
    if (chat.config.model === undefined) chat.config.model = "";
  }
  return chat;
}

function migrateSettings(s: unknown): AppSettings {
  if (!s || typeof s !== "object") return { ...DEFAULT_SETTINGS };
  const merged = { ...DEFAULT_SETTINGS, ...(s as Record<string, unknown>) } as AppSettings;
  if (!merged.search) merged.search = { provider: "none", braveApiKey: "", customSearchUrl: "", resultCount: 5 };
  return merged;
}

function persistLocal(chats: Chat[], settings: AppSettings) {
  try {
    localStorage.setItem("deepseek_my_chats", JSON.stringify(chats));
    localStorage.setItem("deepseek_settings", JSON.stringify(settings));
  } catch {}
}

/* ── Provider ── */

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { userId } = useAuth();
  const [state, dispatch] = useReducer(reducer, initialState);
  const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialLoad = useRef(true);

  // Debounced sync to Firestore
  const syncToFirestore = useCallback(
    (chats: Chat[], settings: AppSettings) => {
      if (!userId) return;
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
      syncTimeoutRef.current = setTimeout(async () => {
        try {
          await saveAllChats(userId, chats);
          await saveSettingsToFirestore(userId, settings);
        } catch (err) {
          console.warn("Firestore sync failed:", err);
        }
      }, 800);
    },
    [userId]
  );

  // Load data from Firestore on mount (or login)
  useEffect(() => {
    if (!userId) return;

    async function load() {
      dispatch({ type: "SET_SYNCING", value: true });
      try {
        // Try Firestore first
        const [remoteChats, remoteSettings] = await Promise.all([
          loadAllChats(userId).catch(() => null),
          loadSettingsFromFirestore(userId).catch(() => null),
        ]);

        // If Firestore has data, use it
        if (remoteChats && remoteChats.length > 0) {
          dispatch({ type: "LOAD_CHATS", chats: remoteChats.map(migrateChat) });
          if (remoteSettings) {
            dispatch({ type: "LOAD_SETTINGS", settings: migrateSettings(remoteSettings) });
          }
          persistLocal(remoteChats.map(migrateChat), remoteSettings ? migrateSettings(remoteSettings) : DEFAULT_SETTINGS);
          isInitialLoad.current = false;
          return;
        }

        // Fallback to localStorage
        let localChats: Chat[] = [];
        let localSettings: AppSettings = DEFAULT_SETTINGS;
        try {
          const raw = localStorage.getItem("deepseek_my_chats");
          if (raw) localChats = JSON.parse(raw).map(migrateChat);
        } catch {}
        try {
          const raw = localStorage.getItem("deepseek_settings");
          if (raw) localSettings = migrateSettings(JSON.parse(raw));
        } catch {}

        if (localChats.length > 0) {
          dispatch({ type: "LOAD_CHATS", chats: localChats });
          dispatch({ type: "LOAD_SETTINGS", settings: localSettings });
          // Push local data up to Firestore
          try {
            await saveAllChats(userId, localChats);
            await saveSettingsToFirestore(userId, localSettings);
          } catch {}
        } else {
          dispatch({ type: "SET_SYNCING", value: false });
        }
      } catch {
        dispatch({ type: "SET_SYNCING", value: false });
      }
      isInitialLoad.current = false;
    }

    load();
  }, [userId]);

  // Persist to localStorage + Firestore on chat changes (skip initial load)
  useEffect(() => {
    if (isInitialLoad.current) return;
    persistLocal(state.chats, state.settings);
    syncToFirestore(state.chats, state.settings);
  }, [state.chats, state.settings, syncToFirestore]);

  /* helpers */
  const getCurrentChat = useCallback(() => {
    return state.chats.find((c) => c.id === state.currentChatId);
  }, [state.chats, state.currentChatId]);

  const newChat = useCallback((config: ChatConfig) => {
    const chat: Chat = {
      id: Date.now().toString(),
      title: config.name || "แชทใหม่",
      messages: [],
      config: { ...config },
      apiConfigured: !!state.settings.apiKey,
      createdAt: Date.now(),
    };
    dispatch({ type: "NEW_CHAT", chat });
  }, [state.settings.apiKey]);

  const switchChat = useCallback((id: string) => {
    dispatch({ type: "SWITCH_CHAT", id });
  }, []);

  const deleteChat = useCallback((id: string) => {
    dispatch({ type: "DELETE_CHAT", id });
  }, []);

  const updateChatConfig = useCallback(
    (id: string, config: ChatConfig) => {
      dispatch({ type: "UPDATE_CHAT_CONFIG", id, config });
    },
    []
  );

  const saveSettings = useCallback((s: AppSettings) => {
    dispatch({ type: "SET_SETTINGS", settings: s });
  }, []);

  /* send message */
  const sendMessage = useCallback(
    async (content: string) => {
      const chatId = state.currentChatId;
      if (!chatId) return;

      const chat = state.chats.find((c) => c.id === chatId);
      if (!chat) return;

      // Add user message
      dispatch({
        type: "ADD_MESSAGE",
        chatId,
        message: { role: "user", content },
      });

      // Auto-title
      if (!chat.config.name && chat.messages.filter((m) => m.role === "user").length === 0) {
        const title = content.slice(0, 40) + (content.length > 40 ? "..." : "");
        dispatch({
          type: "UPDATE_CHAT_CONFIG",
          id: chatId,
          config: { ...chat.config, name: title },
        });
      }

      // Placeholder bot
      dispatch({
        type: "ADD_MESSAGE",
        chatId,
        message: { role: "assistant", content: "" },
      });

      dispatch({ type: "SET_GENERATING", value: true });

      // ======== WEB SEARCH ========
      let searchResultsText = "";
      const shouldSearch =
        chat.config.webSearch &&
        state.settings.search.provider !== "none";

      if (shouldSearch) {
        dispatch({ type: "SET_SEARCHING", value: true });

        try {
          let results;
          const { provider, braveApiKey, customSearchUrl, resultCount } =
            state.settings.search;

          if (provider === "brave" && braveApiKey) {
            results = await searchBrave(content, braveApiKey, resultCount);
          } else if (provider === "custom" && customSearchUrl) {
            results = await searchCustom(content, customSearchUrl, resultCount);
          }

          if (results && results.length > 0) {
            searchResultsText = formatSearchResults(results, content);
          }
        } catch (err) {
          console.warn("Search failed:", err);
          searchResultsText = "";
        } finally {
          dispatch({ type: "SET_SEARCHING", value: false });
        }
      }

      // Update placeholder to show search status
      if (searchResultsText) {
        dispatch({
          type: "SET_BOT_REPLY",
          chatId,
          idx: chat.messages.length + 1,
          content: `🔍 ค้นหาข้อมูลแล้ว ${state.settings.search.resultCount} รายการ...`,
        });
      }

      // ======== BUILD API MESSAGES ========
      const systemPrompt = buildSystemPrompt({
        ...chat.config,
        searchResults: searchResultsText || undefined,
      });

      const apiMessages = [];
      if (systemPrompt) {
        apiMessages.push({ role: "system", content: systemPrompt });
      }
      apiMessages.push(
        ...chat.messages.map((m) => ({ role: m.role, content: m.content }))
      );
      apiMessages.push({ role: "user", content });

      try {
        const base = state.settings.baseUrl.replace(/\/$/, "");
        const res = await fetch(`${base}/v1/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${state.settings.apiKey}`,
          },
          body: JSON.stringify({
            model: chat.config.model || state.settings.model,
            messages: apiMessages,
            temperature: state.settings.temperature,
            max_tokens: state.settings.maxTokens,
            stream: false,
          }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(
            err.error?.message || `HTTP ${res.status}: ${res.statusText}`
          );
        }

        const data = await res.json();
        const reply =
          data.choices?.[0]?.message?.content || "(ไม่มีคำตอบ)";

        dispatch({
          type: "SET_BOT_REPLY",
          chatId,
          idx: chat.messages.length + 1,
          content: reply,
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        dispatch({
          type: "SET_BOT_REPLY",
          chatId,
          idx: chat.messages.length + 1,
          content: `**⚠️ Error:** ${msg}`,
        });
      } finally {
        dispatch({ type: "SET_GENERATING", value: false });
      }
    },
    [state.currentChatId, state.chats, state.settings]
  );

  const value: StoreCtx = {
    ...state,
    dispatch,
    sendMessage,
    newChat,
    switchChat,
    deleteChat,
    updateChatConfig,
    saveSettings,
    getCurrentChat,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}
