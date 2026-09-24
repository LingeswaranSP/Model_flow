import React, { useRef, useEffect } from 'react';

export interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder?: string;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder = 'Ask anything...',
  inputRef,
}) => {
  const localRef = useRef<HTMLTextAreaElement>(null);
  const activeRef = inputRef || localRef;

  // Auto-grow textarea up to 180px
  useEffect(() => {
    const el = activeRef.current;
    if (el) {
      el.style.height = 'auto';
      const scrollHeight = el.scrollHeight;
      el.style.height = `${Math.min(scrollHeight, 180)}px`;
    }
  }, [value, activeRef]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <textarea
      ref={activeRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      placeholder={placeholder}
      rows={1}
      aria-label="Message prompt"
      className="w-full bg-transparent border-0 px-1 py-1.5 text-body text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none resize-none overflow-y-auto max-h-[180px] leading-relaxed transition-colors duration-150 disabled:opacity-50"
    />
  );
};
