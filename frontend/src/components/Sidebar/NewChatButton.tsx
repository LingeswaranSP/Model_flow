import React from 'react';
import { Plus } from 'lucide-react';

export interface NewChatButtonProps {
  onClick: () => void;
  collapsed?: boolean;
}

export const NewChatButton: React.FC<NewChatButtonProps> = ({ onClick, collapsed = false }) => {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-sm bg-[var(--surface-primary)] hover:bg-[var(--surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] transition-all duration-150 shadow-subtle group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] select-none ${
        collapsed ? 'justify-center px-0 h-9' : ''
      }`}
      title="Start a new chat (Ctrl+N)"
      aria-label="New chat"
    >
      <div className="flex items-center gap-2">
        <Plus className="w-4 h-4 text-[var(--accent-primary)] group-hover:rotate-90 transition-transform duration-200 shrink-0" />
        {!collapsed && <span className="text-button">New chat</span>}
      </div>

      {!collapsed && (
        <kbd className="hidden sm:inline text-[10.5px] font-mono text-[var(--text-tertiary)] bg-[var(--surface-hover)] px-1.5 py-0.5 rounded border border-[var(--border-subtle)]">
          ⌘N
        </kbd>
      )}
    </button>
  );
};
