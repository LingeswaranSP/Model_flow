import React, { useRef } from 'react';
import { RouteResponse } from '../../types';
import { WelcomeScreen } from '../Welcome/WelcomeScreen';
import { MessageList } from './MessageList';
import { ChatComposer } from '../Composer/ChatComposer';

export interface ChatContainerProps {
  conversation: RouteResponse[];
  isLoading: boolean;
  currentPrompt: string | null;
  error: string | null;
  onSend: (prompt: string) => void;
  onRetry?: () => void;
  onRegenerate?: (prompt: string) => void;
  onStop?: () => void;
  routingMode: string;
  setRoutingMode: (mode: string) => void;
  simulateFailure: boolean;
  setSimulateFailure: (val: boolean) => void;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  conversation,
  isLoading,
  currentPrompt,
  error,
  onSend,
  onRetry,
  onRegenerate,
  onStop,
  routingMode,
  setRoutingMode,
  simulateFailure,
  setSimulateFailure,
}) => {
  const [inputPrompt, setInputPrompt] = React.useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    if (!inputPrompt.trim() || isLoading) return;
    onSend(inputPrompt.trim());
    setInputPrompt('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleSuggestionSelect = (prompt: string) => {
    setInputPrompt(prompt);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);
  };

  const hasMessages = conversation.length > 0 || (isLoading && currentPrompt);

  return (
    <div className="relative flex-1 flex flex-col h-full overflow-hidden bg-[var(--bg-primary)]">
      {/* Scrollable Message / Welcome Canvas */}
      <div className="flex-1 overflow-y-auto pb-40 pt-4 flex flex-col">
        {!hasMessages ? (
          <WelcomeScreen onSelectSuggestion={handleSuggestionSelect} />
        ) : (
          <MessageList
            conversation={conversation}
            isLoading={isLoading}
            currentPrompt={currentPrompt}
            error={error}
            onRetry={onRetry}
            onRegenerate={onRegenerate}
            onStop={onStop}
          />
        )}
      </div>

      {/* Floating Bottom Composer */}
      <div className="absolute bottom-0 left-0 right-0 z-30 pb-4 pt-6 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)] to-transparent pointer-events-none">
        <div className="pointer-events-auto">
          <ChatComposer
            inputPrompt={inputPrompt}
            setInputPrompt={setInputPrompt}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            onStop={onStop}
            routingMode={routingMode}
            setRoutingMode={setRoutingMode}
            simulateFailure={simulateFailure}
            setSimulateFailure={setSimulateFailure}
            inputRef={textareaRef}
          />
        </div>
      </div>
    </div>
  );
};
