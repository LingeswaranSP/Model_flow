import React from 'react';
import { RequestHistoryItem } from '../types';
import { X, CheckCircle2, AlertTriangle, Clock, DollarSign, Layers, Cpu, Info } from 'lucide-react';

interface RequestDetailModalProps {
  item: RequestHistoryItem | null;
  onClose: () => void;
}

export const RequestDetailModal: React.FC<RequestDetailModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/50 sticky top-0">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Request Inspector</h3>
              <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                ID: {item.id.substring(0, 8)}...
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Recorded at {new Date(item.created_at).toLocaleString()}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs text-slate-200">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Task Category</span>
              <span className="font-bold text-slate-200 mt-1 block uppercase">{item.task_type.replace('_', ' ')}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Complexity</span>
              <span className="font-bold text-amber-400 mt-1 block uppercase">{item.complexity} ({Math.round((item.complexity_score || 0.5) * 100)}%)</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Latency</span>
              <span className="font-bold text-cyan-400 mt-1 block">{Math.round(item.latency_ms)} ms</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Cost Savings</span>
              <span className="font-bold text-emerald-400 mt-1 block">${(item.estimated_cost || 0).toFixed(4)}</span>
            </div>
          </div>

          {/* Fallback info if present */}
          {item.fallback_used && (
            <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-3.5 flex items-start gap-2.5 text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Fallback Encountered</span>
                <p className="text-[11px] text-amber-200/90">{item.fallback_reason}</p>
                <div className="text-[11px] font-mono mt-1 text-amber-400">
                  Primary: {item.selected_provider} → Actual: {item.actual_provider} ({item.actual_model})
                </div>
              </div>
            </div>
          )}

          {/* User Prompt */}
          <div className="space-y-1">
            <span className="font-semibold text-slate-400 uppercase text-[11px]">User Prompt</span>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 whitespace-pre-wrap">
              {item.prompt}
            </div>
          </div>

          {/* Rationale */}
          {item.decision_reason && (
            <div className="space-y-1">
              <span className="font-semibold text-slate-400 uppercase text-[11px]">Routing Rationale</span>
              <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/20 text-indigo-200">
                {item.decision_reason}
              </div>
            </div>
          )}

          {/* Generated Response */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-400 uppercase text-[11px]">Model Response</span>
              <span className="font-mono text-[10px] text-slate-500">
                In: {item.input_tokens} | Out: {item.output_tokens} tokens
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 max-h-60 overflow-y-auto whitespace-pre-wrap">
              {item.response || '(No response recorded)'}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
