import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Settings,
  User,
  FolderKanban,
  BarChart2,
  History,
  Server,
  Zap,
  LogIn,
  LogOut,
} from 'lucide-react';
import { NewChatButton } from './NewChatButton';
import { SearchConversations } from './SearchConversations';
import { ConversationItem } from './ConversationItem';
import { RequestHistoryItem, ProviderStatus, ConversationSummary } from '../../types';
import { useAuth } from '../../context/AuthContext';

export interface ProjectOption {
  id: string;
  name: string;
  color?: string;
}

export interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onNewChat: () => void;
  conversations: (ConversationSummary | RequestHistoryItem)[];
  activeConversationId: string | null;
  onSelectConversation: (item: any) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onDeleteConversation: (id: string) => void;
  onOpenSettings: () => void;
  projects?: ProjectOption[];
  activeProjectId?: string;
  onSelectProject?: (id: string) => void;
  onOpenAnalytics?: () => void;
  onOpenHistory?: () => void;
  onOpenProviders?: () => void;
  providers?: ProviderStatus[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggle,
  onNewChat,
  conversations,
  activeConversationId,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onOpenSettings,
  projects = [
    { id: 'general', name: 'General Space' },
    { id: 'coding', name: 'Engineering & Code' },
  ],
  activeProjectId = 'general',
  onSelectProject,
  onOpenAnalytics,
  onOpenHistory,
  onOpenProviders,
}) => {
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter((c: any) =>
    (c.title || c.prompt || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden transition-opacity duration-200"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-[var(--surface-primary)] border-r border-[var(--border-subtle)] transition-all duration-200 ease-in-out ${
          isOpen
            ? 'w-[260px] translate-x-0'
            : '-translate-x-full lg:translate-x-0 lg:w-0 lg:border-r-0 lg:overflow-hidden'
        }`}
        aria-label="Navigation sidebar"
      >
        {/* BRAND & COLLAPSE HEADER */}
        <div className="h-13 min-h-[52px] px-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between select-none">
          <div className="flex items-center gap-2.5 overflow-hidden">
            {/* Startup Brand Monogram */}
            <div
              className="w-7 h-7 rounded-sm bg-[var(--surface-active)] border border-[var(--border-default)] flex items-center justify-center text-[var(--accent-primary)] shrink-0 shadow-subtle"
              title="ModelFlow"
            >
              <Zap className="w-4 h-4 fill-[var(--accent-primary)]/15 stroke-[var(--accent-primary)]" />
            </div>

            <div className="leading-none">
              <span className="font-semibold text-[14px] text-[var(--text-primary)] tracking-tight">
                Model<span className="text-[var(--accent-primary)]">Flow</span>
              </span>
              <span className="text-[10px] text-[var(--text-tertiary)] block mt-0.5 font-medium">
                Workspace
              </span>
            </div>
          </div>

          <button
            onClick={onToggle}
            className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors hidden lg:block"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* TOP ACTION: NEW CHAT */}
        <div className="p-3">
          <NewChatButton onClick={onNewChat} />
        </div>

        {/* SEARCH CONVERSATIONS */}
        <div className="px-3 pb-2">
          <SearchConversations
            query={searchQuery}
            onQueryChange={setSearchQuery}
          />
        </div>

        {/* SCROLLABLE MAIN NAVIGATION & CONVERSATIONS */}
        <div className="flex-1 overflow-y-auto px-2 space-y-4">
          {/* PROJECTS SECTION */}
          <div>
            <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] select-none">
              Projects
            </div>
            <div className="space-y-0.5">
              {projects.map((proj) => {
                const isActive = proj.id === activeProjectId;
                return (
                  <button
                    key={proj.id}
                    onClick={() => onSelectProject?.(proj.id)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-sm text-[12.5px] transition-colors duration-150 flex items-center gap-2 select-none ${
                      isActive
                        ? 'bg-[var(--surface-active)] text-[var(--text-primary)] font-medium'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <FolderKanban className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{proj.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RECENT CONVERSATIONS SECTION */}
          <div>
            <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] flex items-center justify-between select-none">
              <span>Recent</span>
              {filteredConversations.length > 0 && (
                <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
                  {filteredConversations.length}
                </span>
              )}
            </div>

            <div className="space-y-0.5">
              {filteredConversations.length === 0 ? (
                <div className="px-2.5 py-3 text-[12px] text-[var(--text-tertiary)] italic">
                  {searchQuery ? 'No matching chats' : 'No conversations yet'}
                </div>
              ) : (
                filteredConversations.map((item: any) => (
                  <ConversationItem
                    key={item.id}
                    id={item.id}
                    title={item.title || item.prompt || 'Untitled chat'}
                    isActive={activeConversationId === item.id}
                    onSelect={() => onSelectConversation(item)}
                    onRename={onRenameConversation}
                    onDelete={onDeleteConversation}
                    provider={item.actual_provider}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {/* WORKSPACE TOOLS (Analytics, Audit History, Providers) */}
        {(onOpenAnalytics || onOpenHistory || onOpenProviders) && (
          <div className="px-2 py-2 border-t border-[var(--border-subtle)] space-y-0.5 text-[12.5px]">
            {onOpenAnalytics && (
              <button
                onClick={onOpenAnalytics}
                className="w-full text-left px-2.5 py-1.5 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors flex items-center gap-2"
              >
                <BarChart2 className="w-3.5 h-3.5 shrink-0 text-[var(--text-tertiary)]" />
                <span>Analytics & Cost Savings</span>
              </button>
            )}

            {onOpenHistory && (
              <button
                onClick={onOpenHistory}
                className="w-full text-left px-2.5 py-1.5 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors flex items-center gap-2"
              >
                <History className="w-3.5 h-3.5 shrink-0 text-[var(--text-tertiary)]" />
                <span>Request Audit History</span>
              </button>
            )}

            {onOpenProviders && (
              <button
                onClick={onOpenProviders}
                className="w-full text-left px-2.5 py-1.5 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors flex items-center gap-2"
              >
                <Server className="w-3.5 h-3.5 shrink-0 text-[var(--text-tertiary)]" />
                <span>Provider Quotas & Status</span>
              </button>
            )}
          </div>
        )}

        {/* BOTTOM DIVIDER & SETTINGS / ACCOUNT */}
        <div className="p-2 border-t border-[var(--border-subtle)] space-y-1 select-none">
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-sm text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <Settings className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
            <span>Settings</span>
          </button>

          {isAuthenticated && user ? (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm text-[12.5px] bg-[var(--surface-primary)] border border-[var(--border-subtle)] group">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-6 h-6 rounded-full bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30 flex items-center justify-center text-[10px] font-semibold text-[var(--accent-primary)] shrink-0">
                  {user.name
                    ? user.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()
                    : 'U'}
                </div>
                <div className="flex-1 min-w-0 leading-tight">
                  <span className="truncate block font-medium text-[var(--text-primary)]">
                    {user.name}
                  </span>
                  <span className="text-[10.5px] text-[var(--text-tertiary)] truncate block">
                    {user.email}
                  </span>
                </div>
              </div>
              <button
                onClick={logout}
                className="p-1 rounded text-[var(--text-tertiary)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('login')}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm text-[12.5px] font-medium text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 hover:bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/20 transition-colors cursor-pointer"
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
      </aside>
    </>
  );
};
