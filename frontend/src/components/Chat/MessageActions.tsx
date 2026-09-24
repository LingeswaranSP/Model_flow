import React, { useState } from 'react';
import { Copy, Check, ThumbsUp, ThumbsDown, RotateCcw } from 'lucide-react';

export interface MessageActionsProps {
  content: string;
  onRegenerate?: () => void;
}

export const MessageActions: React.FC<MessageActionsProps> = ({
  content,
  onRegenerate,
}) => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'liked' | 'disliked' | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLike = () => {
    setFeedback((prev) => (prev === 'liked' ? null : 'liked'));
  };

  const handleDislike = () => {
    setFeedback((prev) => (prev === 'disliked' ? null : 'disliked'));
  };

  return (
    <div className="flex items-center gap-1 text-[var(--text-tertiary)] pt-2 select-none">
      {/* Copy */}
      <button
        onClick={handleCopy}
        className="flex items-center gap-1 px-2 py-1 rounded text-[12px] font-medium hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
        title="Copy response"
        aria-label="Copy response"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-emerald-500">Copied</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>Copy</span>
          </>
        )}
      </button>

      {/* Like */}
      <button
        onClick={handleLike}
        className={`flex items-center gap-1 px-2 py-1 rounded text-[12px] font-medium transition-colors ${
          feedback === 'liked'
            ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]'
            : 'hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
        }`}
        title="Good response"
        aria-label="Good response"
      >
        <ThumbsUp className="w-3.5 h-3.5" />
        <span>Like</span>
      </button>

      {/* Dislike */}
      <button
        onClick={handleDislike}
        className={`flex items-center gap-1 px-2 py-1 rounded text-[12px] font-medium transition-colors ${
          feedback === 'disliked'
            ? 'text-rose-500 bg-rose-500/10'
            : 'hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
        }`}
        title="Poor response"
        aria-label="Poor response"
      >
        <ThumbsDown className="w-3.5 h-3.5" />
        <span>Dislike</span>
      </button>

      {/* Regenerate */}
      {onRegenerate && (
        <button
          onClick={onRegenerate}
          className="flex items-center gap-1 px-2 py-1 rounded text-[12px] font-medium hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          title="Regenerate response"
          aria-label="Regenerate response"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Regenerate</span>
        </button>
      )}
    </div>
  );
};
