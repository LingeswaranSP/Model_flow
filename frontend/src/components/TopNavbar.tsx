import React, { useState } from 'react';
import {
  Menu,
  ChevronDown,
  Sparkles,
  Zap,
  AlertTriangle,
  RefreshCw,
  Cpu,
  Layers,
  Check,
  Globe,
  KeyRound,
} from 'lucide-react';

interface TopNavbarProps {
  onToggleSidebar: () => void;
  routingMode: string;
  setRoutingMode: (mode: string) => void;
  simulateFailure: boolean;
  setSimulateFailure: (sim: boolean) => void;
  onRefreshData: () => void;
  onOpenConnectKeys: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  onToggleSidebar,
  routingMode,
  setRoutingMode,
  simulateFailure,
  setSimulateFailure,
  onRefreshData,
  onOpenConnectKeys,
}) => {
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);

  const modelOptions = [
    {
      id: '',
      name: 'ModelFlow Auto-Optimal',
      badge: 'Smart Router',
      desc: 'Intelligently analyzes task complexity & routes to the right free model',
      color: 'text-indigo-400',
    },
    {
      id: 'groq',
      name: 'Groq Cloud LPU',
      badge: 'High Speed',
      desc: 'Ultra-fast Llama 3.1 8B & 3.3 70B inference engine',
      color: 'text-cyan-400',
    },
    {
      id: 'gemini',
      name: 'Google Gemini',
      badge: 'Multimodal / Code',
      desc: 'Gemini 1.5 & 2.0 Flash models via Google AI Studio',
      color: 'text-blue-400',
    },
    {
      id: 'openrouter',
      name: 'OpenRouter Free',
      badge: 'Community',
      desc: 'Select free community-hosted open-weights models',
      color: 'text-purple-400',
    },
    {
      id: 'mock',
      name: 'Mock Provider',
      badge: 'Offline Sim',
      desc: 'Deterministic simulated models with synthetic latency',
      color: 'text-emerald-400',
    },
  ];

  const currentOption = modelOptions.find((m) => m.id === routingMode) || modelOptions[0];

  return (
    <header className="sticky top-0 z-20 h-14 bg-[#0d0d12]/80 backdrop-blur-md border-b border-[#20202a] px-4 flex items-center justify-between">
      {/* Left: Sidebar Toggle & Model Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#181822] transition-colors"
          title="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Model Selector Dropdown (Claude / OpenAI style) */}
        <div className="relative">
          <button
            onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#15151e] hover:bg-[#1c1c28] border border-[#262634] text-xs font-semibold text-white transition-all shadow-sm group"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 group-hover:rotate-12 transition-transform" />
            <span className="truncate max-w-[170px] sm:max-w-none">{currentOption.name}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-mono hidden sm:inline">
              {currentOption.badge}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          </button>

          {modelDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setModelDropdownOpen(false)}
              />
              <div className="absolute left-0 mt-2 w-80 rounded-2xl glass-dropdown shadow-2xl p-2 z-50 space-y-1 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Routing Policy Override
                </div>
                {modelOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setRoutingMode(opt.id);
                      setModelDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start gap-2.5 text-xs ${
                      routingMode === opt.id
                        ? 'bg-indigo-600/20 border border-indigo-500/40 text-white'
                        : 'hover:bg-[#1f1f2c] text-zinc-300'
                    }`}
                  >
                    <div className="p-1.5 rounded-lg bg-[#14141e] border border-[#2b2b3b] shrink-0 mt-0.5">
                      <Cpu className={`w-3.5 h-3.5 ${opt.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">{opt.name}</span>
                        {routingMode === opt.id && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Controls: Failover Switch & Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Simulate Failover Switch */}
        <label
          className={`flex items-center gap-2 px-2.5 py-1 rounded-xl border text-xs cursor-pointer select-none transition-all ${
            simulateFailure
              ? 'bg-amber-950/30 border-amber-500/50 text-amber-300 shadow-sm shadow-amber-900/30'
              : 'bg-[#14141c] border-[#252533] text-zinc-400 hover:text-zinc-200'
          }`}
          title="Inject artificial primary API failure to demonstrate real-time fallback"
        >
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="hidden"
          />
          <span className={`w-2 h-2 rounded-full ${simulateFailure ? 'bg-amber-400 animate-ping' : 'bg-zinc-600'}`} />
          <span className="hidden sm:inline font-medium">Test Failover</span>
          <span className="sm:hidden font-medium">Failover</span>
        </label>

        {/* Connect API Keys Button */}
        <button
          onClick={onOpenConnectKeys}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 hover:text-white text-xs font-semibold transition-all shadow-sm"
          title="Connect free Google Gemini, Groq, or OpenRouter keys"
        >
          <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline">Connect Real AI</span>
          <span className="sm:hidden">Keys</span>
        </button>

        {/* Sync Data */}
        <button
          onClick={onRefreshData}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#181824] transition-colors"
          title="Refresh metrics & provider health"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* Free Tier Indicator Badge */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Zero Cost ($0.00)</span>
        </div>
      </div>
    </header>
  );
};
