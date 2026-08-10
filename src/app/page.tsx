"use client";

import { useStore } from "@/lib/store";
import { ChatArea } from "@/components/ChatArea";
import { ChatInputArea } from "@/components/ChatInput";
import { ChatInputMobile } from "@/components/ChatInputMobile";

export default function HomePage() {
  const { chats, currentChatId, isGenerating } = useStore();
  const chat = chats.find((c) => c.id === currentChatId) || null;

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <ChatArea
        messages={chat?.messages ?? []}
        isGenerating={isGenerating}
      />
      <ChatInputArea />
      <ChatInputMobile />
    </div>
  );
}
