"use client";

interface Props {
  onNewChat: () => void;
  onOpenSettings: () => void;
  onSidebarToggle: () => void;
}

export function BottomNav({ onNewChat, onOpenSettings, onSidebarToggle }: Props) {
  return (
    <nav className="md:hidden flex items-center justify-around bg-[var(--bg-surface)] border-t border-[var(--border-light)] py-2 safe-bottom z-30">
      <button
        onClick={onSidebarToggle}
        className="flex flex-col items-center gap-0.5 px-3 py-1 text-[var(--text-muted)] active:text-[var(--brand)]"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
        <span className="text-[10px] font-medium">แชท</span>
      </button>

      <button
        onClick={onNewChat}
        className="flex flex-col items-center gap-0.5 px-3 py-1 text-[var(--brand)] font-semibold"
      >
        <div className="w-10 h-10 rounded-full bg-[var(--brand)] text-white flex items-center justify-center -mt-1 shadow-[var(--shadow-md)]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </div>
        <span className="text-[10px] font-semibold">ใหม่</span>
      </button>

      <button
        onClick={onOpenSettings}
        className="flex flex-col items-center gap-0.5 px-3 py-1 text-[var(--text-muted)] active:text-[var(--brand)]"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
        <span className="text-[10px] font-medium">ตั้งค่า</span>
      </button>
    </nav>
  );
}
