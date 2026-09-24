import React from 'react';
import { Sparkles, Square } from 'lucide-react';

export interface TypingIndicatorProps {
  onStop?: () => void;
  statusText?: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  onStop,
  statusText = 'Analyzing task & generating response...',
}) => {
  return (
    <div className="flex gap-3 sm:gap-4 my-6 max-w-[760px] animate-in fade-in duration-150">
      <div
        className="w-7 h-7 rounded-sm bg-[var(--surface-active)] border border-[var(--border-default)] flex items-center justify-center text-[var(--accent-primary)] shrink-0 mt-0.5 animate-pulse"
        aria-label="Assistant thinking"
      >
        <Sparkles className="w-3.5 h-3.5" />
      </div>

      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2.5">
          {/* Subtle three-dot wave */}
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-bounce [animation-delay:-0.3s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-bounce [animation-delay:-0.15s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-bounce" />
          </div>

          <span className="text-[12.5px] text-[var(--text-secondary)] font-medium">
            {statusText}
          </span>

          {onStop && (
            <button
              onClick={onStop}
              className="ml-auto flex items-center gap-1 px-2 py-0.5 rounded text-[11.5px] text-[var(--text-secondary)] hover:text-rose-500 hover:bg-rose-500/10 border border-[var(--border-subtle)] transition-colors"
              title="Stop generation"
            >
              <Square className="w-2.5 h-2.5 fill-current" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
