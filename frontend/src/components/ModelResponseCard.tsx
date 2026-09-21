import React, { useState } from 'react';
import { Check, Copy, Bot, Sparkles, Terminal } from 'lucide-react';

interface ModelResponseCardProps {
  response: string;
  model: string;
  provider: string;
  isSimulated: boolean;
}

export const ModelResponseCard: React.FC<ModelResponseCardProps> = ({
  response,
  model,
  provider,
  isSimulated,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm">
      {/* Response Header */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/70 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">Model Response</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {model}
              </span>
              {isSimulated && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  Simulated
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 transition-colors border border-slate-700/80"
          title="Copy response to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Formatted Content */}
      <div className="p-5 text-sm text-slate-200 leading-relaxed font-sans overflow-x-auto selection:bg-indigo-500 selection:text-white">
        <div className="prose prose-invert max-w-none prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-800 prose-pre:rounded-xl">
          <pre className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/90 overflow-x-auto text-xs font-mono text-slate-300 leading-normal whitespace-pre-wrap">
            {response}
          </pre>
        </div>
      </div>
    </div>
  );
};
