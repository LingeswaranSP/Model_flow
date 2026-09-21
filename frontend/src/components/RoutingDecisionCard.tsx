import React from 'react';
import { RouteResponse } from '../types';
import { Cpu, CheckCircle2, AlertTriangle, ShieldAlert, ArrowRight, Gauge, Layers, Info } from 'lucide-react';

interface RoutingDecisionCardProps {
  decision: RouteResponse;
}

export const RoutingDecisionCard: React.FC<RoutingDecisionCardProps> = ({ decision }) => {
  const getComplexityStyle = (complexity: string) => {
    switch (complexity) {
      case 'low':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'medium':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'high':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  const formatTaskType = (type: string) => {
    return type.replace('_', ' ').toUpperCase();
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm space-y-4">
      {/* Header with Title & Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Routing Decision</h3>
            <p className="text-xs text-slate-400">Explainable multi-objective model selection</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Task Type Badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            {formatTaskType(decision.task_analysis.task_type)}
          </span>

          {/* Complexity Badge */}
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getComplexityStyle(decision.task_analysis.complexity)}`}>
            <Gauge className="w-3.5 h-3.5" />
            {decision.task_analysis.complexity.toUpperCase()} COMPLEXITY ({Math.round(decision.task_analysis.complexity_score * 100)}%)
          </span>
        </div>
      </div>

      {/* Fallback Banner if applicable */}
      {decision.fallback_used && (
        <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-200 shadow-lg shadow-amber-950/20">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold flex items-center gap-2 text-amber-300">
              <span>Automatic Provider Fallback Activated</span>
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-amber-500/20 border border-amber-500/30 uppercase tracking-wide">
                Seamless Failover
              </span>
            </div>
            <p className="text-amber-200/90 leading-relaxed">
              {decision.fallback_reason || `Primary provider '${decision.selected_provider}' was unavailable or failed. Safely rerouted to '${decision.actual_provider}'.`}
            </p>
            <div className="flex items-center gap-2 text-[11px] font-mono pt-1 text-amber-400">
              <span>Primary: {decision.selected_provider.toUpperCase()}</span>
              <ArrowRight className="w-3 h-3" />
              <span className="font-bold">Actual: {decision.actual_provider.toUpperCase()} ({decision.actual_model})</span>
            </div>
          </div>
        </div>
      )}

      {/* Selected Model Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Selected Model</span>
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">{decision.selected_model}</span>
          </div>
          <span className="text-[11px] text-slate-400 block font-mono">
            Provider: <strong className="text-indigo-300 uppercase">{decision.selected_provider}</strong>
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Required Capabilities</span>
          <div className="flex flex-wrap gap-1">
            {decision.task_analysis.required_capabilities.map((cap) => (
              <span key={cap} className="px-2 py-0.5 rounded text-[11px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono">
                {cap}
              </span>
            ))}
          </div>
          <span className="text-[11px] text-slate-500">Quality Req: {Math.round(decision.task_analysis.quality_requirement * 100)}%</span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Routing Objective Target</span>
          <div className="text-xs text-slate-300 font-mono space-y-0.5">
            <div>Speed Req: <strong className="text-cyan-400">{Math.round(decision.task_analysis.speed_requirement * 100)}%</strong></div>
            <div>Cost Sensitivity: <strong className="text-emerald-400">{Math.round(decision.task_analysis.cost_sensitivity * 100)}%</strong></div>
          </div>
        </div>
      </div>

      {/* Explainable Decision Narrative */}
      <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300 uppercase tracking-wider">
          <Info className="w-4 h-4 text-indigo-400" />
          Explainable Rationale
        </div>
        <p className="text-xs text-slate-200 leading-relaxed font-sans">
          {decision.decision_reason}
        </p>
      </div>
    </div>
  );
};
