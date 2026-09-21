import React from 'react';
import {
  MessageSquarePlus,
  Compass,
  BarChart3,
  History,
  Server,
  Zap,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Code2,
} from 'lucide-react';
import { ProviderStatus, RequestHistoryItem } from '../types';

interface SidebarProps {
  activeTab: 'chat' | 'analytics' | 'history' | 'providers';
  setActiveTab: (tab: 'chat' | 'analytics' | 'history' | 'providers') => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onNewTask: () => void;
  recentRequests: RequestHistoryItem[];
  onSelectRecent: (item: RequestHistoryItem) => void;
  providers: ProviderStatus[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  onNewTask,
  recentRequests,
  onSelectRecent,
  providers,
}) => {
  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-[#101015] border-r border-[#22222d] transition-all duration-300 ease-in-out ${
          isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full lg:w-16 lg:translate-x-0'
        }`}
      >
        {/* Top Branding & New Chat Button */}
        <div className="p-3 border-b border-[#22222d] flex items-center justify-between">
          <div className={`flex items-center gap-2.5 overflow-hidden ${!isOpen && 'lg:justify-center'}`}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-500 to-cyan-400 flex items-center justify-center shrink-0 shadow-glow-sm">
              <Zap className="w-4 h-4 text-white" />
            </div>
            {isOpen && (
              <div className="leading-tight">
                <span className="font-bold text-sm text-white tracking-tight flex items-center gap-1.5">
                  Model<span className="text-cyan-400">Flow</span>
                  <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    AI
                  </span>
                </span>
                <span className="text-[10px] text-zinc-400 font-medium block">Intelligent Model Router</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-[#1a1a23] transition-colors hidden lg:block"
            title={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* New Task Button (ChatGPT / Claude style) */}
        <div className="p-3">
          <button
            onClick={onNewTask}
            className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold bg-[#1a1a24] hover:bg-[#232330] border border-[#2a2a38] text-white transition-all shadow-sm ${
              !isOpen && 'lg:px-0'
            }`}
            title="Start new task"
          >
            <MessageSquarePlus className="w-4 h-4 text-indigo-400 shrink-0" />
            {isOpen && <span>New Task</span>}
          </button>
        </div>

        {/* Primary Navigation */}
        <div className="px-2 py-1 space-y-0.5">
          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'chat'
                ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161620]'
            } ${!isOpen && 'lg:justify-center lg:px-0'}`}
            title="Router Canvas"
          >
            <Compass className="w-4 h-4 shrink-0" />
            {isOpen && <span>Router Canvas</span>}
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'analytics'
                ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161620]'
            } ${!isOpen && 'lg:justify-center lg:px-0'}`}
            title="Analytics & Savings"
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            {isOpen && <span>Analytics & Savings</span>}
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'history'
                ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161620]'
            } ${!isOpen && 'lg:justify-center lg:px-0'}`}
            title="Audit History"
          >
            <History className="w-4 h-4 shrink-0" />
            {isOpen && <span>Audit History</span>}
          </button>

          <button
            onClick={() => setActiveTab('providers')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'providers'
                ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161620]'
            } ${!isOpen && 'lg:justify-center lg:px-0'}`}
            title="Provider Status"
          >
            <Server className="w-4 h-4 shrink-0" />
            {isOpen && <span>Providers & Quotas</span>}
          </button>
        </div>

        {/* Recent Prompts List (Claude / ChatGPT style) */}
        {isOpen && (
          <div className="flex-1 overflow-y-auto px-3 py-3 border-t border-[#22222d] mt-2 space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 px-2 block mb-1">
              Recent Activity
            </span>
            {recentRequests.length === 0 ? (
              <p className="text-[11px] text-zinc-500 px-2 italic">No tasks routed yet</p>
            ) : (
              recentRequests.slice(0, 10).map((req) => (
                <button
                  key={req.id}
                  onClick={() => onSelectRecent(req)}
                  className="w-full text-left p-2 rounded-lg hover:bg-[#181822] text-zinc-400 hover:text-zinc-200 transition-colors text-xs flex items-center gap-2 group"
                >
                  <Clock className="w-3.5 h-3.5 text-zinc-500 group-hover:text-indigo-400 shrink-0" />
                  <span className="truncate flex-1">{req.prompt}</span>
                  <span className="text-[9px] font-mono uppercase px-1 py-0.2 rounded bg-zinc-800 text-zinc-400">
                    {req.actual_provider}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        {/* Footer: Live Provider Health Dots */}
        <div className="p-3 border-t border-[#22222d] bg-[#0c0c10]">
          {isOpen ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Free Provider Status
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">100% Free</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                {providers.map((p) => (
                  <div key={p.name} className="flex items-center gap-1.5 bg-[#14141c] px-2 py-1 rounded-md border border-[#242430]">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        p.is_always_available
                          ? 'bg-blue-400'
                          : p.status === 'Available'
                          ? 'bg-emerald-400'
                          : p.status === 'Rate Limited'
                          ? 'bg-amber-400'
                          : 'bg-zinc-600'
                      }`}
                    />
                    <span className="truncate text-zinc-300 font-medium">{p.display_name.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 py-1">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="ModelFlow Active" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
