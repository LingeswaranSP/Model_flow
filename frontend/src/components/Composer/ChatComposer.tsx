import React, { useState, useRef } from 'react';
import { ChatInput } from './ChatInput';
import { AttachmentButton } from './AttachmentButton';
import { ToolButton } from './ToolButton';
import { SendButton } from './SendButton';
import { ModelSelector } from '../TopBar/ModelSelector';
import { AlertCircle, X } from 'lucide-react';

export interface ChatComposerProps {
  inputPrompt: string;
  setInputPrompt: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onStop?: () => void;
  routingMode: string;
  setRoutingMode: (mode: string) => void;
  simulateFailure: boolean;
  setSimulateFailure: (val: boolean) => void;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  attachedFileName?: string | null;
  onRemoveAttachment?: () => void;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  inputPrompt,
  setInputPrompt,
  onSubmit,
  isLoading,
  onStop,
  routingMode,
  setRoutingMode,
  simulateFailure,
  setSimulateFailure,
  inputRef,
  attachedFileName,
  onRemoveAttachment,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Unable to upload this file. File exceeds 2MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        setInputPrompt(
          inputPrompt ? `${inputPrompt}\n\n[File: ${file.name}]\n${text}` : text
        );
        setUploadError(null);
      } else {
        setUploadError('Unable to upload this file.');
      }
    };
    reader.onerror = () => {
      setUploadError('Unable to upload this file.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full max-w-[820px] mx-auto px-3 sm:px-4">
      {/* Upload Error Banner if triggered */}
      {uploadError && (
        <div className="mb-2 p-2.5 rounded-sm bg-[var(--surface-secondary)] border border-rose-500/30 text-[12.5px] text-rose-500 flex items-center justify-between shadow-subtle animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button
            onClick={() => setUploadError(null)}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Composer Container */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onFocus={() => setIsFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsFocused(false);
          }
        }}
        className={`relative rounded-md bg-[var(--surface-primary)] border transition-all duration-150 p-2 sm:p-2.5 shadow-composer dark:shadow-composer-dark ${
          isDragOver
            ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-soft)] bg-[var(--surface-hover)]'
            : isFocused
            ? 'border-[var(--border-strong)] ring-1 ring-[var(--accent-primary)]'
            : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'
        }`}
      >
        {/* Attachment Pill (if active) */}
        {attachedFileName && (
          <div className="flex items-center gap-1.5 mb-1.5 px-2 py-1 rounded bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-secondary)] w-fit">
            <span>📎 {attachedFileName}</span>
            {onRemoveAttachment && (
              <button
                type="button"
                onClick={onRemoveAttachment}
                className="hover:text-[var(--text-primary)]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {/* Text Input Area */}
        <ChatInput
          value={inputPrompt}
          onChange={setInputPrompt}
          onSubmit={onSubmit}
          disabled={isLoading}
          placeholder="Ask anything..."
          inputRef={inputRef}
        />

        {/* Bottom Toolbar */}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] mt-1 select-none">
          {/* Left Actions: Attach, Tools */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <AttachmentButton
              onFileSelect={(content, name) => {
                setInputPrompt(
                  inputPrompt ? `${inputPrompt}\n\n[File: ${name}]\n${content}` : content
                );
                setUploadError(null);
              }}
              onError={(err) => setUploadError(err)}
              disabled={isLoading}
            />

            <ToolButton
              simulateFailure={simulateFailure}
              onToggleSimulateFailure={setSimulateFailure}
              disabled={isLoading}
            />
          </div>

          {/* Right Actions: Model Selector & Send */}
          <div className="flex items-center gap-2">
            <ModelSelector
              currentModel={routingMode}
              onSelectModel={setRoutingMode}
              compact={true}
            />

            <SendButton
              onClick={onSubmit}
              isLoading={isLoading}
              disabled={!inputPrompt.trim()}
              onStop={onStop}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
