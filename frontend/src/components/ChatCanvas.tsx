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
  DollarSign,
  AlertTriangle,
} from 'lucide-react';
import { RouteResponse } from '../types';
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
            ModelFlow dynamically routes tasks across free AI models to maximize performance and achieve 100% cost reduction.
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
            const turnKey = turn.request_id || index.toString();
            const isCopied = copiedId === turnKey;

            return (
              <div key={turnKey} className="space-y-4">
                {/* User Message Bubble */}
                <div className="flex items-start gap-3 justify-end">
                  <div className="max-w-2xl bg-[#1f1f2e] border border-[#2e2e42] rounded-2xl px-4 py-3 text-sm text-zinc-100 shadow-sm leading-relaxed whitespace-pre-wrap font-sans">
                    {turn.prompt}
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                </div>

                {/* ModelFlow Assistant Response Card */}
                <div className="flex items-start gap-3">
                  {/* Bot Avatar */}
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shrink-0 shadow-glow-sm mt-1">
                    <Bot className="w-4 h-4" />
                  </div>

                  {/* Clean Result Card: Model Used + Cost Reduction */}
                  <div className="flex-1 min-w-0 rounded-2xl glass-panel overflow-hidden border border-[#2b2b3b] shadow-xl">
                    {/* Header Bar: Model Used & Cost Reduction */}
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#14141c] border-b border-[#242432]">
                      {/* Left: Model Used */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-zinc-400 font-medium">Model:</span>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1a1a26] border border-[#2e2e42]">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="text-xs font-bold text-white">
                            {turn.actual_model}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 uppercase">
                          {turn.actual_provider}
                        </span>
                      </div>

                      {/* Right: Cost Reduction + Copy Button */}
                      <div className="flex items-center gap-2.5">
                        {/* Cost Reduction Pill */}
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 shadow-sm">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Cost: <strong className="text-white">$0.00</strong></span>
                          <span className="text-emerald-400 font-normal">
                            (Saved ${(turn.cost_savings || 0).toFixed(4)})
                          </span>
                        </div>

                        {/* Copy Response Button */}
                        <button
                          onClick={() => handleCopyResponse(turn.response, turnKey)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-zinc-400 hover:text-white bg-[#1a1a26] hover:bg-[#232332] transition-colors border border-[#2a2a3a]"
                          title="Copy response"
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
                    </div>

                    {/* Failover Alert Banner (if applicable) */}
                    {turn.fallback_used && (
                      <div className="p-3 bg-amber-950/40 border-b border-amber-500/30 text-xs text-amber-200 flex items-center gap-2 px-4">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>Failover: Primary ({turn.selected_provider}) failed, automatically routed to <strong>{turn.actual_provider}</strong></span>
                      </div>
                    )}

                    {/* HERO CONTENT: Clear AI-Generated Response */}
                    <div className="p-5 sm:p-6 text-sm sm:text-[15px] text-zinc-100 leading-relaxed font-sans bg-[#0d0d14]">
                      <MarkdownMessage content={turn.response} />
                    </div>

                    {/* Bottom Summary Bar: Model & Cost Reduction Focus */}
                    <div className="px-4 py-2.5 bg-[#111118] border-t border-[#20202c] flex flex-wrap items-center justify-between text-xs text-zinc-400">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">Model used:</span>
                        <span className="text-zinc-200 font-medium">{turn.actual_model}</span>
                        <span className="text-zinc-600">•</span>
                        <span className="text-zinc-400">{Math.round(turn.latency_ms)}ms latency</span>
                      </div>

                      <div className="flex items-center gap-2 text-emerald-400 font-medium">
                        <span className="text-zinc-500">Cost reduction:</span>
                        <span className="font-bold text-emerald-300">100% Free Tier</span>
                        <span className="text-zinc-500 font-normal">
                          ($0.00 actual vs ${(turn.estimated_standard_cost || 0).toFixed(4)} standard cost)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pending / Loading Turn Indicator */}
          {isLoading && currentPrompt && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-start gap-3 justify-end">
                <div className="max-w-2xl bg-[#1f1f2e] border border-[#2e2e42] rounded-2xl px-4 py-3 text-sm text-zinc-100 shadow-sm leading-relaxed whitespace-pre-wrap font-sans">
                  {currentPrompt}
                </div>
                <div className="w-8 h-8 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shrink-0 shadow-glow-sm mt-1 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex-1 glass-panel rounded-2xl p-4 border border-indigo-500/20 space-y-2 shadow-lg">
                  <div className="flex items-center gap-2.5">
                    <div className="w-4 h-4 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                    <span className="text-xs font-semibold text-white tracking-wide">
                      Routing to optimal model & reducing costs...
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Selecting the best free AI provider for your prompt.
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
              className="w-full bg-transparent border-0 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-400 focus:outline-none resize-none font-sans max-h-44"
            />

            <div className="flex items-center justify-between pt-1 border-t border-[#252535] px-2">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                <span className="hidden sm:inline">Press <strong className="text-zinc-300">Enter</strong> to route</span>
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
