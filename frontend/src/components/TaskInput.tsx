import React, { useState } from 'react';
import { Play, Sparkles, Zap, Code2, LineChart, AlertTriangle, ArrowRight } from 'lucide-react';

interface TaskInputProps {
  onRun: (prompt: string, forceProvider?: string, simulateFailure?: boolean) => void;
  isLoading: boolean;
}

export const TaskInput: React.FC<TaskInputProps> = ({ onRun, isLoading }) => {
  const [prompt, setPrompt] = useState('Write a Python function to remove duplicates from a list.');
  const [forceProvider, setForceProvider] = useState<string>('');
  const [simulateFailure, setSimulateFailure] = useState<boolean>(false);

  const demoScenarios = [
    {
      id: 'demo-low',
      title: 'Low Complexity',
      category: 'General Math',
      badge: '⚡ Fast / Cheap',
      prompt: 'What is 2 + 2?',
      icon: Zap,
      color: 'hover:border-emerald-500/50 hover:bg-emerald-950/20 text-emerald-400',
    },
    {
      id: 'demo-med',
      title: 'Medium Complexity',
      category: 'Python Coding',
      badge: '💻 Coding Specialist',
      prompt: 'Write a Python function to remove duplicates from a list.',
      icon: Code2,
      color: 'hover:border-amber-500/50 hover:bg-amber-950/20 text-amber-400',
    },
    {
      id: 'demo-high',
      title: 'High Complexity',
      category: 'Diagnostic Analysis',
      badge: '📊 Deep Reasoning',
      prompt: 'Analyze this dataset, identify anomalies, explain possible causes, and provide recommendations.',
      icon: LineChart,
      color: 'hover:border-purple-500/50 hover:bg-purple-950/20 text-purple-400',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    onRun(prompt.trim(), forceProvider || undefined, simulateFailure);
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      {/* Demo Scenario Quick Selectors */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Quick Demo Scenarios
          </span>
          <span className="text-xs text-slate-500">Click to load preset task</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {demoScenarios.map((demo) => {
            const Icon = demo.icon;
            const isCurrent = prompt === demo.prompt;
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => setPrompt(demo.prompt)}
                className={`text-left p-3 rounded-xl border transition-all text-xs flex flex-col gap-1.5 ${
                  isCurrent
                    ? 'border-indigo-500 bg-indigo-950/30 shadow-sm shadow-indigo-500/20 ring-1 ring-indigo-500/30'
                    : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                } ${demo.color}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5" />
                    {demo.title}
                  </span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300">
                    {demo.badge}
                  </span>
                </div>
                <p className="text-slate-400 line-clamp-1 italic">"{demo.prompt}"</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Task Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="task-prompt" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Enter your task
          </label>
          <div className="relative">
            <textarea
              id="task-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., Write a Python function to remove duplicates, explain a concept, or analyze metrics..."
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none shadow-inner"
            />
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            {/* Force Provider (Optional) */}
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Routing Mode:</span>
              <select
                value={forceProvider}
                onChange={(e) => setForceProvider(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Auto-Optimal (Recommended)</option>
                <option value="groq">Force Groq Cloud</option>
                <option value="gemini">Force Google Gemini</option>
                <option value="openrouter">Force OpenRouter</option>
                <option value="mock">Force Mock Provider</option>
              </select>
            </div>

            {/* Simulate Failure Toggle */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 select-none hover:text-amber-400 transition-colors">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500"
              />
              <span className="flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-400" />
                Simulate Primary Failure (Test Fallback)
              </span>
            </label>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className={`px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-lg ${
              isLoading || !prompt.trim()
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-indigo-600/30 hover:shadow-indigo-600/50'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Routing & Generating...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                Run with ModelFlow
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
