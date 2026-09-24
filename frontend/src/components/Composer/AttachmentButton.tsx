import React, { useRef } from 'react';
import { Paperclip, Plus } from 'lucide-react';

export interface AttachmentButtonProps {
  onFileSelect: (fileContent: string, fileName: string) => void;
  onError: (errorMsg: string) => void;
  disabled?: boolean;
}

export const AttachmentButton: React.FC<AttachmentButtonProps> = ({
  onFileSelect,
  onError,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input so same file can be picked again if needed
    e.target.value = '';

    // Check size limit: 2MB
    if (file.size > 2 * 1024 * 1024) {
      onError('Unable to upload this file. File exceeds 2MB limit.');
      return;
    }

    // Attempt to read text / code files
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        onFileSelect(text, file.name);
      } else {
        onError('Unable to upload this file.');
      }
    };
    reader.onerror = () => {
      onError('Unable to upload this file.');
    };

    reader.readAsText(file);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileChange}
        accept=".txt,.md,.py,.js,.ts,.tsx,.jsx,.json,.html,.css,.sql,.csv,.yaml,.yml"
        disabled={disabled}
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-primary)] disabled:opacity-40"
        title="Attach file (.txt, .py, .md, .json, .csv)"
        aria-label="Attach file"
      >
        <Plus className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
        <span>Attach</span>
      </button>
    </>
  );
};
