import React from 'react';
import { ArrowUp, Square } from 'lucide-react';

export interface SendButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  onStop?: () => void;
}

export const SendButton: React.FC<SendButtonProps> = ({
  onClick,
  isLoading = false,
  disabled = false,
  onStop,
}) => {
  if (isLoading && onStop) {
    return (
      <button
        type="button"
        onClick={onStop}
        className="w-8 h-8 rounded-sm bg-[var(--surface-active)] text-[var(--text-primary)] hover:bg-rose-500/20 hover:text-rose-500 transition-colors flex items-center justify-center shrink-0"
        title="Stop generation"
        aria-label="Stop generation"
      >
        <Square className="w-3.5 h-3.5 fill-current" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`w-8 h-8 rounded-sm transition-all duration-150 flex items-center justify-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
        disabled || isLoading
          ? 'bg-[var(--surface-hover)] text-[var(--text-disabled)] cursor-not-allowed opacity-60'
          : 'bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)] shadow-sm active:translate-y-[0.5px]'
      }`}
      title="Send message (Enter)"
      aria-label="Send message"
    >
      {isLoading ? (
        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        <ArrowUp className="w-4 h-4 stroke-[2.5]" />
      )}
    </button>
  );
};
