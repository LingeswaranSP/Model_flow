import React from 'react';

export interface SuggestionCardProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  prompt: string;
  onClick: (prompt: string) => void;
}

export const SuggestionCard: React.FC<SuggestionCardProps> = ({
  title,
  subtitle,
  icon,
  prompt,
  onClick,
}) => {
  return (
    <button
      onClick={() => onClick(prompt)}
      className="group flex flex-col items-start p-3.5 rounded-md bg-[var(--surface-primary)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] hover:border-[var(--border-default)] transition-all duration-150 text-left shadow-subtle hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] select-none"
      title={`Use prompt: "${prompt}"`}
    >
      <div className="flex items-center gap-2 mb-1 text-[var(--accent-primary)]">
        <span className="w-4 h-4 shrink-0">{icon}</span>
        <span className="text-[13.5px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
          {title}
        </span>
      </div>
      {subtitle && (
        <p className="text-[12px] text-[var(--text-secondary)] line-clamp-1 leading-normal">
          {subtitle}
        </p>
      )}
    </button>
  );
};
