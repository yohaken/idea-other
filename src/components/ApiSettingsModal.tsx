"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/lib/store";

interface Props {
  onClose: () => void;
}

export function ApiSettingsModal({ onClose }: Props) {
  const { settings, saveSettings } = useStore();

  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl);
  const [model, setModel] = useState(settings.model);
  const [temperature, setTemperature] = useState(String(settings.temperature));
  const [maxTokens, setMaxTokens] = useState(String(settings.maxTokens));

  // Search
  const [searchProvider, setSearchProvider] = useState(settings.search.provider);
  const [braveApiKey, setBraveApiKey] = useState(settings.search.braveApiKey);
  const [customSearchUrl, setCustomSearchUrl] = useState(settings.search.customSearchUrl);
  const [resultCount, setResultCount] = useState(String(settings.search.resultCount));

  useEffect(() => {
    setApiKey(settings.apiKey);
    setBaseUrl(settings.baseUrl);
    setModel(settings.model);
    setTemperature(String(settings.temperature));
    setMaxTokens(String(settings.maxTokens));
    setSearchProvider(settings.search.provider);
    setBraveApiKey(settings.search.braveApiKey);
    setCustomSearchUrl(settings.search.customSearchUrl);
    setResultCount(String(settings.search.resultCount));
  }, [settings]);

  function handleSave() {
    saveSettings({
      apiKey: apiKey.trim(),
      baseUrl: baseUrl.trim() || "https://api.deepseek.com",
      model,
      temperature: parseFloat(temperature) || 0.7,
      maxTokens: parseInt(maxTokens) || 4096,
      search: {
        provider: searchProvider,
        braveApiKey: braveApiKey.trim(),
        customSearchUrl: customSearchUrl.trim(),
        resultCount: parseInt(resultCount) || 5,
      },
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[var(--bg-surface)] rounded-2xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto custom-scrollbar shadow-[var(--shadow-lg)]">
        <h3 className="font-heading text-lg font-bold flex items-center gap-2 mb-5">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-5 h-5"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
          ตั้งค่า API
        </h3>

        {/* API Key */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            DeepSeek API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all tracking-[2px] font-body"
          />
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            รับ API Key ได้ที่{" "}
            <a
              href="https://platform.deepseek.com/api_keys"
              target="_blank"
              rel="noopener"
              className="text-[var(--brand)] underline"
            >
              platform.deepseek.com
            </a>
          </p>
        </div>

        {/* Base URL */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            API Base URL
          </label>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://api.deepseek.com"
            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
          />
        </div>

        {/* Model */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Model
          </label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
          >
            <option value="deepseek-chat">deepseek-chat (V3 — แชททั่วไป)</option>
            <option value="deepseek-reasoner">
              deepseek-reasoner (R1 — ใช้เหตุผลขั้นสูง)
            </option>
          </select>
        </div>

        {/* Temp + Tokens */}
        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Temperature
            </label>
            <input
              type="number"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              min="0"
              max="2"
              step="0.1"
              placeholder="0.7"
              className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Max Tokens
            </label>
            <input
              type="number"
              value={maxTokens}
              onChange={(e) => setMaxTokens(e.target.value)}
              min="1"
              max="65536"
              placeholder="4096"
              className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
            />
          </div>
        </div>

        <hr className="border-t border-[var(--border-light)] my-4" />

        {/* Search Section */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            🔍 ค้นหาข้อมูล (Web Search)
          </label>
          <select
            value={searchProvider}
            onChange={(e) => setSearchProvider(e.target.value as "none" | "brave" | "custom")}
            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
          >
            <option value="none">❌ ไม่ใช้ (ปิด)</option>
            <option value="brave">🦁 Brave Search API</option>
            <option value="custom">🔧 Custom Endpoint</option>
          </select>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            Brave Search มีฟรี 2,000 queries/เดือน{" "}
            <a href="https://brave.com/search/api/" target="_blank" rel="noopener" className="text-[var(--brand)] underline">
              สมัครที่นี่
            </a>
          </p>
        </div>

        {searchProvider === "brave" && (
          <div className="mb-4">
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Brave Search API Key
            </label>
            <input
              type="password"
              value={braveApiKey}
              onChange={(e) => setBraveApiKey(e.target.value)}
              placeholder="BSA-..."
              className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all tracking-[1px] font-body"
            />
          </div>
        )}

        {searchProvider === "custom" && (
          <div className="mb-4">
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Custom Search Endpoint URL
            </label>
            <input
              type="text"
              value={customSearchUrl}
              onChange={(e) => setCustomSearchUrl(e.target.value)}
              placeholder="https://your-search-api.com/search"
              className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
            />
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              ต้องรับ POST JSON `{"{"}query, count{"}"}` และตอบ `{"{"}results: [{"{"}title, url, snippet{"}"}]{"}"}`
            </p>
          </div>
        )}

        {searchProvider !== "none" && (
          <div className="mb-4">
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              จำนวนผลการค้นหา
            </label>
            <input
              type="number"
              value={resultCount}
              onChange={(e) => setResultCount(e.target.value)}
              min="1"
              max="10"
              placeholder="5"
              className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-light)] bg-[var(--bg-input)] text-sm outline-none focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)] transition-all font-body"
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 justify-end">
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
            บันทึก
          </button>
        </div>
      </div>
    </div>
  );
}
