import React, { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Pencil, Trash2, Check, X, MessageSquare } from 'lucide-react';

export interface ConversationItemProps {
  id: string;
  title: string;
  isActive: boolean;
  onSelect: () => void;
  onRename: (id: string, newTitle: string) => void;
  onDelete: (id: string) => void;
  provider?: string;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  id,
  title,
  isActive,
  onSelect,
  onRename,
  onDelete,
  provider,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditTitle(title);
  }, [title]);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const handleSaveRename = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (editTitle.trim()) {
      onRename(id, editTitle.trim());
    } else {
      setEditTitle(title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveRename();
    } else if (e.key === 'Escape') {
      setEditTitle(title);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--surface-active)] border border-[var(--border-strong)]">
        <input
          ref={inputRef}
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => handleSaveRename()}
          className="flex-1 bg-transparent text-[12.5px] text-[var(--text-primary)] focus:outline-none"
        />
        <button
          onClick={() => handleSaveRename()}
          className="text-[var(--accent-primary)] hover:opacity-80 p-0.5"
          title="Save rename"
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => {
            setEditTitle(title);
            setIsEditing(false);
          }}
          className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-0.5"
          title="Cancel"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`group relative flex items-center justify-between rounded-sm px-2.5 py-1.5 transition-colors duration-150 text-[12.5px] cursor-pointer select-none ${
        isActive
          ? 'bg-[var(--surface-active)] text-[var(--text-primary)] font-medium'
          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1 pr-1">
        <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity" />
        <span className="truncate">{title}</span>
      </div>

      {/* Context menu button (visible on hover or when menu is open) */}
      <div className="relative" ref={menuRef} onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={`p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-active)] transition-colors ${
            menuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
          title="Conversation options"
          aria-label="Conversation options"
        >
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-1 w-32 rounded bg-[var(--surface-primary)] border border-[var(--border-default)] shadow-dropdown p-1 z-50 animate-in fade-in duration-150">
            <button
              onClick={() => {
                setMenuOpen(false);
                setIsEditing(true);
              }}
              className="w-full text-left px-2 py-1.5 rounded text-[12px] flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <Pencil className="w-3 h-3" />
              <span>Rename</span>
            </button>

            <button
              onClick={() => {
                setMenuOpen(false);
                onDelete(id);
              }}
              className="w-full text-left px-2 py-1.5 rounded text-[12px] flex items-center gap-2 text-rose-500 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
