import React, { useState, useRef, useEffect } from 'react';
import { Wrench, AlertTriangle, ShieldCheck, Cpu } from 'lucide-react';

export interface ToolButtonProps {
  simulateFailure: boolean;
  onToggleSimulateFailure: (val: boolean) => void;
  disabled?: boolean;
}

export const ToolButton: React.FC<ToolButtonProps> = ({
  simulateFailure,
  onToggleSimulateFailure,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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
    <div className="relative inline-block" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[12.5px] font-medium transition-colors duration-150 border ${
          simulateFailure
            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] border-[var(--border-subtle)]'
        } focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-primary)] disabled:opacity-40`}
        title="Routing and simulation tools"
        aria-label="Tools"
      >
        <Wrench className="w-3.5 h-3.5" />
        <span>Tools</span>
        {simulateFailure && (
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        )}
      </button>

      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 w-72 p-2 rounded-md bg-[var(--surface-primary)] border border-[var(--border-default)] shadow-dropdown z-50 text-[13px] animate-in fade-in duration-150">
          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] border-b border-[var(--border-subtle)] mb-1.5">
            Routing Controls
          </div>

          <label className="flex items-start gap-2.5 p-2 rounded hover:bg-[var(--surface-hover)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => onToggleSimulateFailure(e.target.checked)}
              className="mt-0.5 rounded accent-[var(--accent-primary)]"
            />
            <div className="flex-1">
              <div className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>Simulate Provider Failure</span>
              </div>
              <p className="text-[11.5px] text-[var(--text-secondary)] mt-0.5 leading-normal">
                Forces primary provider to fail to test instantaneous automatic failover.
              </p>
            </div>
          </label>
        </div>
      )}
    </div>
  );
};
