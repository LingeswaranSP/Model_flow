import React, { useState, useRef, useEffect } from 'react';
import {
  BarChart2,
  History,
  Server,
  Settings,
  LogOut,
  LogIn,
  User as UserIcon,
  ChevronsUpDown,
  Sparkles,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export interface UserAccountMenuProps {
  onOpenAnalytics: () => void;
  onOpenHistory: () => void;
  onOpenProviders: () => void;
  onOpenSettings: () => void;
  placement?: 'top' | 'bottom';
  compact?: boolean;
}

export const UserAccountMenu: React.FC<UserAccountMenuProps> = ({
  onOpenAnalytics,
  onOpenHistory,
  onOpenProviders,
  onOpenSettings,
  placement = 'top',
  compact = false,
}) => {
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  const handleAction = (callback: () => void) => {
    setIsOpen(false);
    callback();
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* TRIGGER BUTTON */}
      {compact ? (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-1.5 px-2 py-1 rounded-full border transition-all duration-150 select-none ${
            isOpen
              ? 'bg-[var(--surface-active)] border-[var(--border-strong)] ring-1 ring-[var(--accent-primary)]/40'
              : 'bg-[var(--surface-hover)] hover:bg-[var(--surface-active)] border-[var(--border-subtle)]'
          }`}
          title="Account & Tools menu"
          aria-label="Account & Tools menu"
          aria-expanded={isOpen}
        >
          {isAuthenticated && user ? (
            <>
              <div className="w-5 h-5 rounded-full bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30 flex items-center justify-center text-[10px] font-semibold text-[var(--accent-primary)] shrink-0">
                {initials}
              </div>
              <span className="text-[12px] font-medium text-[var(--text-primary)] max-w-[85px] truncate">
                {user.name.split(' ')[0]}
              </span>
            </>
          ) : (
            <>
              <div className="w-5 h-5 rounded-full bg-[var(--surface-active)] border border-[var(--border-default)] flex items-center justify-center text-[11px] text-[var(--text-secondary)] shrink-0">
                <UserIcon className="w-3 h-3" />
              </div>
              <span className="text-[12px] font-medium text-[var(--text-secondary)]">Guest</span>
            </>
          )}
          <ChevronsUpDown className="w-3 h-3 text-[var(--text-tertiary)] opacity-70" />
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between gap-2.5 p-2 rounded-md transition-all duration-150 text-left select-none border ${
            isOpen
              ? 'bg-[var(--surface-active)] border-[var(--border-strong)] ring-1 ring-[var(--accent-primary)]/40'
              : 'bg-[var(--surface-primary)] hover:bg-[var(--surface-hover)] border-[var(--border-subtle)]'
          }`}
          aria-label="User account and workspace options"
          aria-expanded={isOpen}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {isAuthenticated && user ? (
              <div className="w-7 h-7 rounded-full bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30 flex items-center justify-center text-[11px] font-semibold text-[var(--accent-primary)] shrink-0 shadow-xs">
                {initials}
              </div>
            ) : (
              <div className="w-7 h-7 rounded-full bg-[var(--surface-active)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-secondary)] shrink-0 shadow-xs">
                <UserIcon className="w-3.5 h-3.5" />
              </div>
            )}

            <div className="flex-1 min-w-0 leading-tight">
              <span className="truncate block font-medium text-[12.5px] text-[var(--text-primary)]">
                {isAuthenticated && user ? user.name : 'Guest Account'}
              </span>
              <span className="text-[11px] text-[var(--text-tertiary)] truncate block mt-0.5">
                {isAuthenticated && user ? user.email : 'Local Session'}
              </span>
            </div>
          </div>

          <ChevronsUpDown className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0 opacity-70" />
        </button>
      )}

      {/* POPUP MENU */}
      {isOpen && (
        <div
          className={`absolute z-50 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-default)] shadow-2xl p-1.5 focus:outline-none transition-all duration-150 animate-in fade-in zoom-in-95 ${
            placement === 'top'
              ? 'bottom-full left-0 right-0 mb-2 w-full min-w-[260px]'
              : 'top-full right-0 mt-2 min-w-[260px]'
          }`}
          role="menu"
          aria-orientation="vertical"
        >
          {/* USER INFO HEADER */}
          <div className="px-2.5 py-2 border-b border-[var(--border-subtle)] mb-1 select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30 flex items-center justify-center text-[12px] font-semibold text-[var(--accent-primary)] shrink-0">
                {isAuthenticated && user ? initials : <UserIcon className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[13px] text-[var(--text-primary)] truncate">
                    {isAuthenticated && user ? user.name : 'Guest User'}
                  </span>
                  <span className="text-[9.5px] uppercase font-mono px-1 py-0.2 rounded bg-emerald-500/15 text-emerald-500 font-semibold shrink-0">
                    Active
                  </span>
                </div>
                <span className="text-[11px] text-[var(--text-tertiary)] truncate block mt-0.5">
                  {isAuthenticated && user ? user.email : 'Local Session'}
                </span>
              </div>
            </div>
          </div>

          {/* POPUP ACTIONS LIST */}
          <div className="space-y-0.5 text-[12.5px]">
            {/* Analytics & Cost Savings */}
            <button
              onClick={() => handleAction(onOpenAnalytics)}
              className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors group cursor-pointer"
              role="menuitem"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BarChart2 className="w-4 h-4 text-sky-500 shrink-0" />
                <div className="text-left leading-tight">
                  <span className="font-medium block text-[var(--text-primary)]">Analytics & Cost Savings</span>
                  <span className="text-[10.5px] text-[var(--text-tertiary)] block">Token savings & speed telemetry</span>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] opacity-50 group-hover:opacity-100 transition-opacity shrink-0" />
            </button>

            {/* Request Audit History */}
            <button
              onClick={() => handleAction(onOpenHistory)}
              className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors group cursor-pointer"
              role="menuitem"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <History className="w-4 h-4 text-amber-500 shrink-0" />
                <div className="text-left leading-tight">
                  <span className="font-medium block text-[var(--text-primary)]">Request Audit History</span>
                  <span className="text-[10.5px] text-[var(--text-tertiary)] block">Audit logs, latency & tokens</span>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] opacity-50 group-hover:opacity-100 transition-opacity shrink-0" />
            </button>

            {/* Provider Quotas & Status */}
            <button
              onClick={() => handleAction(onOpenProviders)}
              className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors group cursor-pointer"
              role="menuitem"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Server className="w-4 h-4 text-emerald-500 shrink-0" />
                <div className="text-left leading-tight">
                  <span className="font-medium block text-[var(--text-primary)]">Provider Quotas & Status</span>
                  <span className="text-[10.5px] text-[var(--text-tertiary)] block">Groq, Ollama, Gemini health</span>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] opacity-50 group-hover:opacity-100 transition-opacity shrink-0" />
            </button>

            {/* Settings */}
            <button
              onClick={() => handleAction(onOpenSettings)}
              className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors group cursor-pointer"
              role="menuitem"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Settings className="w-4 h-4 text-purple-400 shrink-0" />
                <div className="text-left leading-tight">
                  <span className="font-medium block text-[var(--text-primary)]">Settings</span>
                  <span className="text-[10.5px] text-[var(--text-tertiary)] block">API keys & routing simulation</span>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] opacity-50 group-hover:opacity-100 transition-opacity shrink-0" />
            </button>
          </div>

          {/* DIVIDER & AUTH ACTION */}
          <div className="mt-1 pt-1 border-t border-[var(--border-subtle)]">
            {isAuthenticated && user ? (
              <button
                onClick={() => {
                  setIsOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-sm text-[12.5px] font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                role="menuitem"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsOpen(false);
                  openAuthModal('login');
                }}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm text-[12.5px] font-medium text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 transition-colors cursor-pointer"
                role="menuitem"
              >
                <div className="flex items-center gap-2">
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in / Register</span>
                </div>
                <span className="text-[10px] uppercase font-mono px-1 py-0.5 rounded bg-[var(--accent-primary)]/15 font-semibold">
                  Auth
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
