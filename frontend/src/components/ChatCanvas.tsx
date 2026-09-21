import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  ArrowUp,
  Bot,
  User,
  Zap,
  Code2,
  LineChart,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from 'lucide-react';
import { RouteResponse } from '../types';
import { ModelComparisonTable } from './ModelComparisonTable';
import { MarkdownMessage } from './MarkdownMessage';

interface ChatCanvasProps {
  conversation: RouteResponse[];
  isLoading: boolean;
  currentPrompt: string | null;
  onRunPrompt: (prompt: string) => void;
}

export const ChatCanvas: React.FC<ChatCanvasProps> = ({
  conversation,
  isLoading,
  currentPrompt,
  onRunPrompt,
}) => {
  const [inputPrompt, setInputPrompt] = useState('');
  const [openMatrices, setOpenMatrices] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll when new messages arrive or loading starts
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.length, isLoading]);

  // Adjust textarea height dynamically
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputPrompt(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!inputPrompt.trim() || isLoading) return;
    onRunPrompt(inputPrompt.trim());
    setInputPrompt('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const toggleMatrix = (id: string) => {
    setOpenMatrices(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyResponse = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const demoScenarios = [
    {
      title: 'Low Complexity Math',
      prompt: 'What is 2 + 2?',
      badge: 'Fast & Cheap',
      icon: Zap,
      accent: 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-950/20',
    },
    {
      title: 'Python List De-duplication',
      prompt: 'Write a Python function to remove duplicates from a list.',
      badge: 'Coding Specialist',
      icon: Code2,
      accent: 'border-amber-500/30 text-amber-400 hover:bg-amber-950/20',
    },
    {
      title: 'Dataset Anomaly Diagnosis',
      prompt: 'Analyze this dataset, identify anomalies, explain possible causes, and provide recommendations.',
      badge: 'High Reasoning',
      icon: LineChart,
      accent: 'border-purple-500/30 text-purple-400 hover:bg-purple-950/20',
    },
  ];

  const hasMessages = conversation.length > 0 || (isLoading && currentPrompt);

  return (
    <div className="flex-1 flex flex-col justify-between max-w-4xl w-full mx-auto px-4 pb-36 pt-4">
      {/* 1. Empty State (Claude / Gemini style welcome) */}
      {!hasMessages && (
        <div className="flex-1 flex flex-col items-center justify-center text-center my-auto py-12 animate-in fade-in duration-300">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-400 flex items-center justify-center mb-6 shadow-glow-md">
            <Sparkles className="w-8 h-8 text-white animate-pulse-subtle" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
            Where should ModelFlow route your task?
          </h1>
          <p className="text-sm text-zinc-400 max-w-lg mb-8 leading-relaxed">
            "Don't use the most powerful AI for everything. Use the right AI for everything."
            ModelFlow dynamically routes tasks across free AI models based on complexity, speed, and cost.
          </p>

          {/* Quick Scenario Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-2xl text-left">
            {demoScenarios.map((demo, idx) => {
              const Icon = demo.icon;
              return (
                <button
                  key={idx}
                  onClick={() => onRunPrompt(demo.prompt)}
                  className={`p-3.5 rounded-2xl bg-[#14141c]/90 border transition-all text-xs flex flex-col justify-between gap-3 group ${demo.accent} hover:scale-[1.02] shadow-sm`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" />
                      {demo.title}
                    </span>
                  </div>
                  <p className="text-zinc-400 group-hover:text-zinc-300 text-[11px] leading-relaxed italic line-clamp-2">
                    "{demo.prompt}"
                  </p>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800/90 text-zinc-300 w-fit">
                    {demo.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Conversation Thread */}
      {hasMessages && (
        <div className="space-y-8 py-4 animate-in fade-in duration-200">
          {conversation.map((turn, index) => {
            const isMatrixOpen = Boolean(openMatrices[turn.request_id || index]);
            const isCopied = copiedId === (turn.request_id || index.toString());

            return (
              <div key={turn.request_id || index} className="space-y-6">
                {/* User Message Bubble */}
                <div className="flex items-start gap-3 justify-end">
                  <div className="max-w-2xl bg-[#1f1f2e] border border-[#2e2e42] rounded-2xl px-4 py-3 text-sm text-zinc-100 shadow-sm leading-relaxed whitespace-pre-wrap font-sans">
                    {turn.prompt}
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                </div>

                {/* ModelFlow Assistant Turn */}
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shrink-0 shadow-glow-sm mt-1">
                    <Bot className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-4">
                    {/* Routing & Reasoning Inspector (OpenAI / Gemini style) */}
                    <div className="rounded-2xl glass-panel p-4 space-y-3 shadow-md">
                      {/* Status Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          <span className="text-xs font-semibold text-white">
                            Routed to <strong className="text-indigo-400 font-bold">{turn.actual_model}</strong>
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 uppercase">
                            {turn.actual_provider}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                            {turn.task_analysis.task_type.toUpperCase()}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full uppercase border ${
                              turn.task_analysis.complexity === 'low'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : turn.task_analysis.complexity === 'medium'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                : 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                            }`}
                          >
                            {turn.task_analysis.complexity} ({Math.round(turn.task_analysis.complexity_score * 100)}%)
                          </span>
                        </div>
                      </div>

                      {/* Failover Alert Banner (if applicable) */}
                      {turn.fallback_used && (
                        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2.5">
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-amber-300">Automatic Failover Triggered</span>
                            <p className="text-[11px] text-amber-200/80 mt-0.5">{turn.fallback_reason}</p>
                            <div className="text-[10px] font-mono text-amber-400 mt-1">
                              Primary: {turn.selected_provider} → Failover: {turn.actual_provider}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Explainable Decision Narrative */}
                      <div className="text-xs text-zinc-300 leading-relaxed font-sans bg-[#121219] p-3 rounded-xl border border-[#222230]">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block mb-1">
                          Decision Rationale
                        </span>
                        {turn.decision_reason}
                      </div>

                      {/* Expand Tradeoff Matrix Toggle */}
                      <button
                        onClick={() => toggleMatrix(turn.request_id || index.toString())}
                        className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-indigo-300 transition-colors pt-1"
                      >
                        <span>{isMatrixOpen ? 'Hide' : 'Inspect'} Model Tradeoff Matrix ({turn.candidate_evaluations.length} evaluated)</span>
                        {isMatrixOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      {/* Expanded Comparison Matrix */}
                      {isMatrixOpen && (
                        <div className="pt-2 animate-in fade-in duration-150">
                          <ModelComparisonTable
                            candidates={turn.candidate_evaluations}
                            taskComplexity={turn.task_analysis.complexity}
                          />
                        </div>
                      )}
                    </div>

                    {/* Generated Response Card (Claude/Gemini style) */}
                    <div className="rounded-2xl glass-panel overflow-hidden border border-[#2b2b3b] shadow-xl">
                      {/* Card Header */}
                      <div className="flex items-center justify-between px-4 py-2.5 bg-[#14141c] border-b border-[#242432]">
                        <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="font-semibold text-white">{turn.actual_model}</span>
                          {turn.latency_is_simulated && (
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                              Simulated
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleCopyResponse(turn.response, turn.request_id || index.toString())}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-zinc-400 hover:text-white bg-[#1a1a26] hover:bg-[#232332] transition-colors border border-[#2a2a3a]"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400 text-[11px]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span className="text-[11px]">Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Formatted Rich Markdown Content */}
                      <div className="p-5 text-sm text-zinc-200 leading-relaxed font-sans">
                        <MarkdownMessage content={turn.response} />
                      </div>

                      {/* Metrics Footer Bar (Claude Workbench style) */}
                      <div className="px-4 py-3 bg-[#111118] border-t border-[#20202c] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-zinc-500 block">Direct Cost</span>
                          <span className="font-bold text-emerald-400 text-sm">$0.00</span>
                          <span className="text-[10px] text-zinc-400 block font-mono">
                            Saved ${(turn.cost_savings || 0).toFixed(4)}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-semibold text-zinc-500 block">Latency</span>
                          <span className="font-bold text-cyan-400 text-sm">
                            {Math.round(turn.latency_ms)} ms
                          </span>
                          <span className="text-[10px] text-zinc-400 block">
                            {turn.latency_is_simulated ? 'Simulated' : 'Measured'}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-semibold text-zinc-500 block">Benchmark</span>
                          <span className="font-bold text-indigo-400 text-sm">
                            {Math.round((turn.candidate_evaluations.find(c => c.selected)?.quality_score || 0.85) * 100)}%
                          </span>
                          <span className="text-[10px] text-zinc-400 block">Prototype rating</span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-semibold text-zinc-500 block">Tokens</span>
                          <span className="font-bold text-amber-400 text-sm font-mono">
                            {turn.input_tokens + turn.output_tokens}
                          </span>
                          <span className="text-[10px] text-zinc-400 block font-mono">
                            {turn.input_tokens} in / {turn.output_tokens} out
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pending / Loading Turn Indicator */}
          {isLoading && currentPrompt && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-start gap-3 justify-end">
                <div className="max-w-2xl bg-[#1f1f2e] border border-[#2e2e42] rounded-2xl px-4 py-3 text-sm text-zinc-100 shadow-sm leading-relaxed whitespace-pre-wrap font-sans">
                  {currentPrompt}
                </div>
                <div className="w-8 h-8 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 shrink-0">
                  <User className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shrink-0 shadow-glow-sm mt-1 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex-1 glass-panel rounded-2xl p-5 border border-indigo-500/20 space-y-3 shadow-lg">
                  <div className="flex items-center gap-2.5">
                    <div className="w-4 h-4 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                    <span className="text-xs font-semibold text-white tracking-wide">
                      ModelFlow is analyzing task complexity and routing...
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Evaluating model tradeoffs across latency, cost, and task capability to select the optimal model.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      )}

      {/* 3. Floating Prompt Composer (Pinned at bottom, Claude/ChatGPT style) */}
      <div className="fixed bottom-4 left-0 right-0 z-30 px-4">
        <div className="max-w-3xl mx-auto w-full">
          {/* Quick Preset Pills above composer */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {demoScenarios.map((demo, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setInputPrompt(demo.prompt)}
                className="whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-medium bg-[#161622]/90 hover:bg-[#202030] text-zinc-400 hover:text-zinc-200 border border-[#2a2a3c] transition-colors shadow-sm flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                {demo.title}
              </button>
            ))}
          </div>

          {/* Glowing Composer Box */}
          <div className="rounded-2xl glass-dropdown p-2 ai-composer-border shadow-2xl flex flex-col gap-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputPrompt}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything or paste code... ModelFlow will choose the right model"
              className="w-full bg-transparent border-0 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none font-sans max-h-44"
            />

            <div className="flex items-center justify-between pt-1 border-t border-[#252535] px-2">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                <span className="hidden sm:inline">Press <strong className="text-zinc-400">Enter</strong> to route</span>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading || !inputPrompt.trim()}
                className={`p-2 rounded-xl transition-all ${
                  isLoading || !inputPrompt.trim()
                    ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-glow-sm'
                }`}
                title="Send and Route"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <ArrowUp className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
