import React, { useRef, useEffect } from 'react';
import { RouteResponse } from '../../types';
import { UserMessage } from './UserMessage';
import { AssistantMessage } from './AssistantMessage';
import { TypingIndicator } from './TypingIndicator';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '../UI/Button';

export interface MessageListProps {
  conversation: RouteResponse[];
  isLoading: boolean;
  currentPrompt: string | null;
  error: string | null;
  onRetry?: () => void;
  onRegenerate?: (prompt: string) => void;
  onStop?: () => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  conversation,
  isLoading,
  currentPrompt,
  error,
  onRetry,
  onRegenerate,
  onStop,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.length, isLoading, currentPrompt, error]);

  return (
    <div className="flex-1 w-full max-w-[820px] mx-auto px-3 sm:px-6 py-4 space-y-6">
      {conversation.map((turn, index) => (
        <div key={turn.request_id || `turn-${index}`} className="space-y-4">
          <UserMessage content={turn.prompt} />
          {turn.response ? (
            <AssistantMessage turn={turn} onRegenerate={onRegenerate} />
          ) : (
            <div className="max-w-[760px] p-3 rounded-sm bg-[var(--surface-secondary)] border border-[var(--border-default)] text-small-ui text-[var(--text-secondary)]">
              No response was generated.
            </div>
          )}
        </div>
      ))}

      {/* Currently pending prompt while waiting for response */}
      {isLoading && currentPrompt && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <UserMessage content={currentPrompt} />
          <TypingIndicator onStop={onStop} />
        </div>
      )}

      {/* Error state */}
      {error && !isLoading && (
        <div className="max-w-[760px] my-4 p-4 rounded-md bg-[var(--surface-secondary)] border border-rose-500/30 text-[var(--text-primary)] shadow-subtle animate-in fade-in duration-150">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-[13.5px] font-semibold text-rose-600 dark:text-rose-400">
                {error.includes('fetch') || error.includes('network')
                  ? 'Something went wrong.'
                  : 'Unable to generate a response.'}
              </h4>
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                {error}
              </p>
              {onRetry && (
                <div className="mt-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={onRetry}
                    leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  >
                    Try again
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} className="h-4" />
    </div>
  );
};
