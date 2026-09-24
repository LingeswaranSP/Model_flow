import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Sparkles, Cpu, Check } from 'lucide-react';

export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  badge: string;
  description: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: '',
    name: 'Auto-Optimal',
    provider: 'ModelFlow Router',
    badge: 'Recommended',
    description: 'Dynamically routes task to the best free model based on complexity and speed.',
  },
  {
    id: 'groq',
    name: 'Groq LPU',
    provider: 'groq',
    badge: 'Ultra Fast',
    description: 'Fast inference on Llama 3.3 70B and 3.1 8B via Groq Cloud.',
  },
  {
    id: 'gemini',
    name: 'Gemini Flash',
    provider: 'gemini',
    badge: 'Multimodal',
    description: 'Google Gemini 1.5 and 2.0 Flash models with high reasoning.',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter Free',
    provider: 'openrouter',
    badge: 'Community',
    description: 'Free open-weight community models.',
  },
  {
    id: 'mock',
    name: 'Mock Provider',
    provider: 'mock',
    badge: 'Simulated',
    description: 'Local deterministic simulation with synthetic latency.',
  },
];

export interface ModelSelectorProps {
  currentModel: string;
  onSelectModel: (id: string) => void;
  compact?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  currentModel,
  onSelectModel,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption =
    AVAILABLE_MODELS.find((m) => m.id === currentModel) || AVAILABLE_MODELS[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-sm font-medium transition-colors duration-150 select-none ${
          compact
            ? 'px-2 py-1 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)]'
            : 'px-2.5 py-1.5 text-[13px] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] shadow-subtle'
        }`}
        title="Select AI Model"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
        <span className="truncate max-w-[120px] sm:max-w-[180px]">
          {selectedOption.name}
        </span>
        <ChevronDown className="w-3 h-3 text-[var(--text-tertiary)] shrink-0" />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute right-0 mt-1.5 w-72 sm:w-80 rounded-md bg-[var(--surface-primary)] border border-[var(--border-default)] shadow-dropdown p-1 z-50 animate-in fade-in duration-150"
        >
          <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] border-b border-[var(--border-subtle)] mb-1">
            Model Routing Selection
          </div>

          <div className="space-y-0.5 max-h-80 overflow-y-auto">
            {AVAILABLE_MODELS.map((opt) => {
              const isSelected = (opt.id === '' && !currentModel) || opt.id === currentModel;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelectModel(opt.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2 rounded transition-colors duration-150 flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-[var(--surface-active)] text-[var(--text-primary)]'
                      : 'hover:bg-[var(--surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <div className="w-5 h-5 rounded flex items-center justify-center bg-[var(--surface-secondary)] border border-[var(--border-subtle)] shrink-0 mt-0.5 text-[var(--accent-primary)]">
                    <Cpu className="w-3 h-3" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-medium text-[13px] text-[var(--text-primary)]">
                        {opt.name}
                      </span>
                      <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-[var(--surface-hover)] text-[var(--text-tertiary)] border border-[var(--border-subtle)]">
                        {opt.badge}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[var(--text-secondary)] mt-0.5 line-clamp-2 leading-tight">
                      {opt.description}
                    </p>
                  </div>

                  {isSelected && (
                    <Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
