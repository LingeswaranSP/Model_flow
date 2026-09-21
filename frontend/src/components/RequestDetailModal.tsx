import React from 'react';
import { RequestHistoryItem } from '../types';
import { X, AlertTriangle, Layers, Clock, DollarSign, Bot, User, Sparkles } from 'lucide-react';

interface RequestDetailModalProps {
  item: RequestHistoryItem | null;
  onClose: () => void;
}

export const RequestDetailModal: React.FC<RequestDetailModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[#12121a] border border-[#252535] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#20202e] bg-[#0e0e14] sticky top-0">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Task Inspection Trace</h3>
              <span className="text-[10px] font-mono text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
                {item.id.substring(0, 8)}...
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-0.5">{new Date(item.created_at).toLocaleString()}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-xs text-zinc-200">
          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-3 rounded-xl bg-[#0c0c12] border border-[#1e1e2c]">
              <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Domain</span>
              <span className="font-bold text-white mt-0.5 block uppercase">{item.task_type.replace('_', ' ')}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#0c0c12] border border-[#1e1e2c]">
              <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Complexity</span>
              <span className="font-bold text-amber-400 mt-0.5 block uppercase">
                {item.complexity} ({Math.round((item.complexity_score || 0.5) * 100)}%)
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#0c0c12] border border-[#1e1e2c]">
              <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Latency</span>
              <span className="font-bold text-cyan-400 mt-0.5 block">{Math.round(item.latency_ms)} ms</span>
            </div>
            <div className="p-3 rounded-xl bg-[#0c0c12] border border-[#1e1e2c]">
              <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Cost Savings</span>
              <span className="font-bold text-emerald-400 mt-0.5 block">${(item.estimated_cost || 0).toFixed(4)}</span>
            </div>
          </div>

          {/* Failover info */}
          {item.fallback_used && (
            <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-3 text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-300 block">Failover Executed</span>
                <p className="text-[11px] text-amber-200/90">{item.fallback_reason}</p>
                <div className="text-[10px] font-mono mt-1 text-amber-400">
                  Primary: {item.selected_provider} → Failover: {item.actual_provider} ({item.actual_model})
                </div>
              </div>
            </div>
          )}

          {/* Prompt */}
          <div className="space-y-1">
            <span className="font-semibold text-zinc-500 uppercase text-[10px]">User Input Prompt</span>
            <div className="p-3 rounded-xl bg-[#0b0b10] border border-[#1c1c28] font-mono text-zinc-200 whitespace-pre-wrap">
              {item.prompt}
            </div>
          </div>

          {/* Rationale */}
          {item.decision_reason && (
            <div className="space-y-1">
              <span className="font-semibold text-zinc-500 uppercase text-[10px]">Decision Rationale</span>
              <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/20 text-indigo-200">
                {item.decision_reason}
              </div>
            </div>
          )}

          {/* Response */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-zinc-500 uppercase text-[10px]">Model Output</span>
              <span className="font-mono text-[10px] text-zinc-500">
                In: {item.input_tokens} | Out: {item.output_tokens} tokens
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#0b0b10] border border-[#1c1c28] font-mono text-zinc-300 max-h-56 overflow-y-auto whitespace-pre-wrap">
              {item.response || '(No response text recorded)'}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#1e1e2c] bg-[#0e0e14] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-xs transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
