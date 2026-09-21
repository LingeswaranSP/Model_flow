import React from 'react';
import { RouteResponse } from '../types';
import { DollarSign, Clock, Award, Hash, Zap } from 'lucide-react';

interface MetricsBarProps {
  decision: RouteResponse;
}

export const MetricsBar: React.FC<MetricsBarProps> = ({ decision }) => {
  const formatCost = (cost: number) => {
    if (cost === 0) return '$0.00';
    return `$${cost.toFixed(4)}`;
  };

  const formatLatency = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* 1. Cost Metric Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-sm space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            Model Cost
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
            Free Tier
          </span>
        </div>
        <div className="text-2xl font-black text-emerald-400 tracking-tight">
          $0.00
        </div>
        <div className="text-[11px] text-slate-400">
          Saved <strong className="text-slate-200">{formatCost(decision.cost_savings)}</strong> vs standard commercial API
        </div>
      </div>

      {/* 2. Latency Metric Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-sm space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            Latency
          </span>
          {decision.latency_is_simulated ? (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-medium">
              Simulated
            </span>
          ) : (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
              Live Measured
            </span>
          )}
        </div>
        <div className="text-2xl font-black text-cyan-400 tracking-tight">
          {formatLatency(decision.latency_ms)}
        </div>
        <div className="text-[11px] text-slate-400">
          Total round-trip inference execution time
        </div>
      </div>

      {/* 3. Quality Score Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-sm space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-indigo-400" />
            Quality Rating
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
            Prototype Score
          </span>
        </div>
        <div className="text-2xl font-black text-indigo-400 tracking-tight">
          {Math.round((decision.candidate_evaluations.find(c => c.selected)?.quality_score || 0.85) * 100)}%
        </div>
        <div className="text-[11px] text-slate-400">
          Relative capability benchmark index
        </div>
      </div>

      {/* 4. Token Consumption Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-sm space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5 text-amber-400" />
            Token Count
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
            {decision.input_tokens + decision.output_tokens} Total
          </span>
        </div>
        <div className="text-2xl font-black text-amber-400 tracking-tight font-mono">
          {decision.input_tokens + decision.output_tokens}
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          In: {decision.input_tokens} | Out: {decision.output_tokens}
        </div>
      </div>
    </div>
  );
};
