import React from 'react';
import {
  Menu,
  Share2,
  Sun,
  Moon,
  ShieldCheck,
  FolderKanban,
  LogIn,
  User as UserIcon,
} from 'lucide-react';
import { ModelSelector } from './ModelSelector';
import { IconButton } from '../UI/IconButton';
import { useAuth } from '../../context/AuthContext';

export interface TopBarProps {
  onToggleSidebar: () => void;
  projectName?: string;
  conversationTitle?: string;
  onShare: () => void;
  routingMode: string;
  setRoutingMode: (mode: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onToggleSidebar,
  projectName = 'General',
  conversationTitle = 'New Chat',
  onShare,
  routingMode,
  setRoutingMode,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const { user, isAuthenticated, openAuthModal } = useAuth();

  return (
    <header className="h-13 min-h-[52px] px-3 sm:px-4 bg-[var(--bg-primary)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 select-none transition-colors duration-150 sticky top-0 z-20">
      {/* Left: Sidebar toggle + Project / Conversation Name */}
      <div className="flex items-center gap-2.5 min-w-0">
        <IconButton
          size="sm"
          variant="ghost"
          onClick={onToggleSidebar}
          tooltip="Toggle sidebar (Ctrl+B)"
          className="text-[var(--text-secondary)]"
        >
          <Menu className="w-4 h-4" />
        </IconButton>

        <div className="flex items-center gap-1.5 text-[13px] min-w-0">
          <span className="text-[var(--text-tertiary)] flex items-center gap-1 shrink-0 font-medium">
            <FolderKanban className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{projectName}</span>
          </span>
          <span className="text-[var(--text-tertiary)]">/</span>
          <span className="font-semibold text-[var(--text-primary)] truncate max-w-[140px] sm:max-w-[240px] md:max-w-[340px]">
            {conversationTitle}
          </span>
        </div>
      </div>

      {/* Right: Model Selector, Share, Theme Toggle, Auth */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Model Selector */}
        <ModelSelector
          currentModel={routingMode}
          onSelectModel={setRoutingMode}
        />

        {/* Share Button */}
        <button
          onClick={onShare}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] transition-colors duration-150"
          title="Share conversation"
          aria-label="Share conversation"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Share</span>
        </button>

        {/* Theme Toggle Button */}
        <IconButton
          size="sm"
          variant="ghost"
          onClick={onToggleDarkMode}
          tooltip={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="text-[var(--text-secondary)]"
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </IconButton>

        {/* User Account / Sign In Pill */}
        {isAuthenticated && user ? (
          <div
            className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-full bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)]"
            title={`Signed in as ${user.email}`}
          >
            <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="font-medium max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
          </div>
        ) : (
          <button
            onClick={() => openAuthModal('login')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[12.5px] font-medium text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/30 transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
