import React, { useState } from 'react';
import {
  ChevronLeft,
  FolderKanban,
  Zap,
} from 'lucide-react';
import { NewChatButton } from './NewChatButton';
import { SearchConversations } from './SearchConversations';
import { ConversationItem } from './ConversationItem';
import { RequestHistoryItem, ProviderStatus, ConversationSummary } from '../../types';
import { UserAccountMenu } from '../Auth/UserAccountMenu';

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

        {/* BOTTOM USER ACCOUNT WITH POPUP FOR ANALYTICS, HISTORY, PROVIDERS & SETTINGS */}
        <div className="p-2 border-t border-[var(--border-subtle)] select-none">
          <UserAccountMenu
            onOpenAnalytics={onOpenAnalytics || (() => {})}
            onOpenHistory={onOpenHistory || (() => {})}
            onOpenProviders={onOpenProviders || (() => {})}
            onOpenSettings={onOpenSettings}
            placement="top"
          />
        </div>
      </aside>
    </>
  );
};
