"use client";

interface Props {
  messages: { role: string; content: string }[];
  isGenerating: boolean;
}

export function ChatArea({ messages, isGenerating }: Props) {
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-[var(--text-muted)] px-6 py-10">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--brand)] to-purple-600 flex items-center justify-center text-white font-black text-3xl mb-4">
          DS
        </div>
        <h2 className="font-heading text-xl font-bold text-[var(--text-primary)] mb-2">
          DeepSeek My Chat
        </h2>
        <p className="text-sm text-center max-w-xs leading-relaxed">
          ขับเคลื่อนด้วย DeepSeek API ตั้งค่า API Key แล้วเริ่มแชทได้เลย
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 custom-scrollbar">
      {messages
        .filter((m) => m.role !== "system")
        .map((m, i) => (
          <div
            key={i}
            className={`flex gap-2.5 max-w-3xl w-full mx-auto animate-fade-in-up ${
              m.role === "user" ? "flex-row-reverse" : ""
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                m.role === "user"
                  ? "bg-[var(--brand)] text-white"
                  : "bg-[var(--success)] text-white"
              }`}
            >
              {m.role === "user" ? "U" : "DS"}
            </div>

            {/* Bubble */}
            <div
              className={`px-3.5 py-2.5 text-sm leading-relaxed break-words ${
                m.role === "user"
                  ? "bg-[var(--bubble-user-bg)] text-[var(--bubble-user-text)] rounded-2xl rounded-br-md max-w-[85%]"
                  : "bg-[var(--bubble-bot-bg)] text-[var(--bubble-bot-text)] rounded-2xl rounded-bl-md max-w-[90%] border border-[var(--border-light)] shadow-[var(--shadow-xs)]"
              }`}
            >
              <div
                className="markdown"
                dangerouslySetInnerHTML={{
                  __html: renderMarkdown(m.content),
                }}
              />
            </div>
          </div>
        ))}

      {/* Typing indicator */}
      {isGenerating && (
        <div className="flex gap-2.5 max-w-3xl w-full mx-auto animate-fade-in-up">
          <div className="w-8 h-8 rounded-full bg-[var(--success)] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
            DS
          </div>
          <div className="px-3.5 py-2.5 bg-[var(--bubble-bot-bg)] rounded-2xl rounded-bl-md border border-[var(--border-light)] shadow-[var(--shadow-xs)]">
            <div className="flex gap-1.5 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)]" style={{ animation: "bounce 1.4s infinite ease-in-out" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)]" style={{ animation: "bounce 1.4s 0.2s infinite ease-in-out" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)]" style={{ animation: "bounce 1.4s 0.4s infinite ease-in-out" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderMarkdown(text: string): string {
  if (!text) return "";

  let html = escapeHtml(text);

  // Code blocks
  html = html.replace(
    /```(\w*)\n?([\s\S]*?)```/g,
    (_, lang, code) =>
      `<pre><code>${escapeHtml(code.trim())}</code></pre>`
  );

  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  // Italic
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Line breaks
  html = html.replace(/\n/g, "<br>");

  return html;
}
