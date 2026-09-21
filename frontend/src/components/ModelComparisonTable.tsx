import React from 'react';
import { CandidateEvaluation } from '../types';
import { CheckCircle2, XCircle, BarChart3, HelpCircle } from 'lucide-react';

interface ModelComparisonTableProps {
  candidates: CandidateEvaluation[];
  taskComplexity: string;
}

export const ModelComparisonTable: React.FC<ModelComparisonTableProps> = ({
  candidates,
  taskComplexity,
}) => {
  return (
    <div className="bg-[#12121a] border border-[#222232] rounded-2xl p-4 shadow-xl space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <BarChart3 className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white tracking-tight">Evaluated Model Tradeoffs</h3>
            <p className="text-[11px] text-zinc-400">
              Scored via multi-objective weighting for this {taskComplexity} complexity task
            </p>
          </div>
        </div>
        <span className="text-[10px] text-zinc-500 hidden sm:block font-mono">
          Prototype Benchmark
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#222230]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0e0e14] text-zinc-400 font-semibold uppercase tracking-wider border-b border-[#222230] text-[10px]">
            <tr>
              <th className="py-2.5 px-3">Model</th>
              <th className="py-2.5 px-2 text-center">Score</th>
              <th className="py-2.5 px-2 text-center">Quality</th>
              <th className="py-2.5 px-2 text-center">Speed</th>
              <th className="py-2.5 px-2 text-center">Cost</th>
              <th className="py-2.5 px-2 text-center">Cap Match</th>
              <th className="py-2.5 px-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e1e2c] bg-[#101017] font-sans text-xs">
            {candidates.map((c) => {
              const isWinner = c.selected;
              return (
                <tr
                  key={c.model_id}
                  className={`transition-colors ${
                    isWinner
                      ? 'bg-indigo-950/30 font-semibold ring-1 ring-inset ring-indigo-500/30'
                      : 'hover:bg-[#161622] text-zinc-300'
                  }`}
                >
                  {/* Model & Provider */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      {isWinner ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-zinc-700 shrink-0" />
                      )}
                      <div>
                        <div className="font-semibold text-white text-xs">{c.model_name}</div>
                        <div className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
                          {c.provider}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Total Weighted Score */}
                  <td className="py-2.5 px-2 text-center font-mono">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        isWinner
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {Math.round(c.total_score * 100)}%
                    </span>
                  </td>

                  {/* Quality */}
                  <td className="py-2.5 px-2 text-center font-mono text-zinc-300 text-[11px]">
                    {Math.round(c.quality_score * 100)}%
                  </td>

                  {/* Speed */}
                  <td className="py-2.5 px-2 text-center font-mono text-zinc-300 text-[11px]">
                    {Math.round(c.speed_score * 100)}%
                  </td>

                  {/* Cost */}
                  <td className="py-2.5 px-2 text-center font-mono text-emerald-400 text-[11px]">
                    Free ($0)
                  </td>

                  {/* Capability Match */}
                  <td className="py-2.5 px-2 text-center font-mono text-cyan-400 text-[11px]">
                    {Math.round(c.capability_score * 100)}%
                  </td>

                  {/* Status / Notes */}
                  <td className="py-2.5 px-3 text-right">
                    {isWinner ? (
                      <span className="inline-flex items-center text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        Winner
                      </span>
                    ) : !c.is_available ? (
                      <span
                        className="inline-flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800"
                        title={c.availability_reason}
                      >
                        <XCircle className="w-3 h-3 text-zinc-600" />
                        Unavailable
                      </span>
                    ) : (
                      <span className="text-[10px] text-zinc-500">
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
