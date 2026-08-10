"use client";

import { useStore } from "@/lib/store";
import { ChatArea } from "@/components/ChatArea";
import { Sidebar } from "@/components/Sidebar";
import { BottomNav } from "@/components/BottomNav";
import { ChatHeader } from "@/components/ChatHeader";
import { ChatConfigModal } from "@/components/ChatConfigModal";
import { ApiSettingsModal } from "@/components/ApiSettingsModal";
import { useState } from "react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { currentChatId, chats } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [configEditingId, setConfigEditingId] = useState<string | null>(null);

  const chat = chats.find((c) => c.id === currentChatId) || null;

  function openNewChatConfig() {
    setConfigEditingId(null);
    setShowConfig(true);
  }

  function openEditConfig() {
    if (currentChatId) {
      setConfigEditingId(currentChatId);
      setShowConfig(true);
    }
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-[var(--bg-canvas)]">
      {/* Sidebar (desktop) + mobile overlay */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={openNewChatConfig}
        onOpenSettings={() => {
          setShowSettings(true);
          setSidebarOpen(false);
        }}
      />

      {/* Main */}
      <div className="flex flex-1 flex-col min-w-0">
        <ChatHeader
          chat={chat}
          onMenuToggle={() => setSidebarOpen((v) => !v)}
          onEditConfig={openEditConfig}
          onOpenSettings={() => setShowSettings(true)}
        />

        <ChatArea
          messages={chat?.messages ?? []}
          isGenerating={false}
        />

        {/* BottomNav (mobile) */}
        <BottomNav
          onNewChat={openNewChatConfig}
          onOpenSettings={() => setShowSettings(true)}
          onSidebarToggle={() => setSidebarOpen((v) => !v)}
        />

        {children}
      </div>

      {/* Modals */}
      {showConfig && (
        <ChatConfigModal
          editingChatId={configEditingId}
          onClose={() => {
            setShowConfig(false);
            setConfigEditingId(null);
          }}
        />
      )}

      {showSettings && (
        <ApiSettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
