import React from 'react';
import { Search, X } from 'lucide-react';

export interface SearchConversationsProps {
  query: string;
  onQueryChange: (q: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export const SearchConversations: React.FC<SearchConversationsProps> = ({
  query,
  onQueryChange,
  inputRef,
}) => {
  return (
    <div className="relative flex items-center w-full">
      <Search className="w-3.5 h-3.5 text-[var(--text-tertiary)] absolute left-2.5 pointer-events-none shrink-0" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search conversations..."
        aria-label="Search conversations"
        className="w-full pl-8 pr-7 py-1.5 rounded-sm bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[12.5px] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--border-strong)] focus:bg-[var(--surface-primary)] transition-all duration-150"
      />
      {query && (
        <button
          onClick={() => onQueryChange('')}
          className="absolute right-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-0.5 rounded"
          title="Clear search"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
