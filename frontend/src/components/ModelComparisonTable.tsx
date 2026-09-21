import React from 'react';
import { CandidateEvaluation } from '../types';
import { CheckCircle2, XCircle, ArrowUpRight, BarChart3, HelpCircle } from 'lucide-react';

interface ModelComparisonTableProps {
  candidates: CandidateEvaluation[];
  taskComplexity: string;
}

export const ModelComparisonTable: React.FC<ModelComparisonTableProps> = ({
  candidates,
  taskComplexity,
}) => {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">Model Tradeoff Comparison</h3>
            <p className="text-xs text-slate-400">
              Evaluated candidates scored by multi-objective algorithm for this {taskComplexity} complexity task
            </p>
          </div>
        </div>
        <span className="text-[11px] text-slate-500 hidden sm:block">
          All quality metrics labeled as Prototype Benchmark
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Model & Provider</th>
              <th className="py-3 px-3 text-center">Score</th>
              <th className="py-3 px-3 text-center">Quality</th>
              <th className="py-3 px-3 text-center">Speed</th>
              <th className="py-3 px-3 text-center">Cost</th>
              <th className="py-3 px-3 text-center">Capability</th>
              <th className="py-3 px-4 text-right">Status / Tradeoff</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 bg-slate-950/30 font-sans">
            {candidates.map((c) => {
              const isWinner = c.selected;
              return (
                <tr
                  key={c.model_id}
                  className={`transition-colors ${
                    isWinner
                      ? 'bg-indigo-950/40 font-semibold ring-1 ring-inset ring-indigo-500/40'
                      : 'hover:bg-slate-900/50 text-slate-300'
                  }`}
                >
                  {/* Model & Provider */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {isWinner ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                      )}
                      <div>
                        <div className="font-bold text-slate-200">{c.model_name}</div>
                        <div className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                          {c.provider}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Total Weighted Score */}
                  <td className="py-3 px-3 text-center font-mono">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                        isWinner
                          ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-500/50'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {Math.round(c.total_score * 100)}%
                    </span>
                  </td>

                  {/* Quality */}
                  <td className="py-3 px-3 text-center font-mono text-slate-300">
                    {Math.round(c.quality_score * 100)}%
                  </td>

                  {/* Speed */}
                  <td className="py-3 px-3 text-center font-mono text-slate-300">
                    {Math.round(c.speed_score * 100)}%
                  </td>

                  {/* Cost */}
                  <td className="py-3 px-3 text-center font-mono text-emerald-400">
                    Free ($0)
                  </td>

                  {/* Capability Match */}
                  <td className="py-3 px-3 text-center font-mono">
                    <span className="text-cyan-400">
                      {Math.round(c.capability_score * 100)}%
                    </span>
                  </td>

                  {/* Status / Notes */}
                  <td className="py-3 px-4 text-right">
                    {isWinner ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        Selected Winner
                      </span>
                    ) : !c.is_available ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800" title={c.availability_reason}>
                        <XCircle className="w-3 h-3 text-slate-500" />
                        Unavailable
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Alternative
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
