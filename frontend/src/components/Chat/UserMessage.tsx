import React from 'react';

export interface UserMessageProps {
  content: string;
}

export const UserMessage: React.FC<UserMessageProps> = ({ content }) => {
  return (
    <div className="flex justify-end my-4 animate-in fade-in duration-150">
      <div className="max-w-[85%] sm:max-w-[75%] rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] px-4 py-2.5 text-[var(--text-primary)] text-body leading-relaxed whitespace-pre-wrap select-text shadow-subtle">
        {content}
      </div>
    </div>
  );
};
