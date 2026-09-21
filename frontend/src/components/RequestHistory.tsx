import React, { useState } from 'react';
import { RequestHistoryItem } from '../types';
import { History, Search, Eye, AlertTriangle, Clock } from 'lucide-react';
import { RequestDetailModal } from './RequestDetailModal';

interface RequestHistoryProps {
  items: RequestHistoryItem[];
  onRefresh: () => void;
}

export const RequestHistory: React.FC<RequestHistoryProps> = ({ items, onRefresh }) => {
  const [selectedItem, setSelectedItem] = useState<RequestHistoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [complexityFilter, setComplexityFilter] = useState('');
  const [providerFilter, setProviderFilter] = useState('');

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.task_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.actual_model.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesComplexity = !complexityFilter || item.complexity === complexityFilter;
    const matchesProvider = !providerFilter || item.actual_provider === providerFilter;
    return matchesSearch && matchesComplexity && matchesProvider;
  });

  const getComplexityBadge = (complexity: string) => {
    switch (complexity) {
      case 'low':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">Low</span>;
      case 'medium':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase">Med</span>;
      case 'high':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase">High</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-300 uppercase">{complexity}</span>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            Audit Trace & Routing Logs
          </h2>
          <p className="text-xs text-zinc-400">Auditable trace of every task prompt, complexity score, and decision rationale.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search prompt, model..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#12121a] border border-[#222232] rounded-xl pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-48"
            />
          </div>

          <select
            value={complexityFilter}
            onChange={(e) => setComplexityFilter(e.target.value)}
            className="bg-[#12121a] border border-[#222232] rounded-xl px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Complexities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            className="bg-[#12121a] border border-[#222232] rounded-xl px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Providers</option>
            <option value="groq">Groq</option>
            <option value="gemini">Gemini</option>
            <option value="openrouter">OpenRouter</option>
            <option value="mock">Mock</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-[#12121a] border border-[#222230] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0e0e14] text-zinc-400 uppercase tracking-wider font-semibold border-b border-[#222230] text-[10px]">
              <tr>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Task Prompt</th>
                <th className="py-3 px-3 text-center">Complexity</th>
                <th className="py-3 px-3">Provider</th>
                <th className="py-3 px-3">Model</th>
                <th className="py-3 px-3 text-right">Latency</th>
                <th className="py-3 px-3 text-center">Failover</th>
                <th className="py-3 px-4 text-center">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1e2c] font-sans">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-zinc-500">
                    No requests found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className="hover:bg-[#181824] cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 text-zinc-500 font-mono text-[11px] whitespace-nowrap">
                      {new Date(item.created_at).toLocaleTimeString()}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-zinc-200 font-medium">
                      {item.prompt}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {getComplexityBadge(item.complexity)}
                    </td>
                    <td className="py-3 px-3 font-mono uppercase text-[10px] text-indigo-400 font-semibold">
                      {item.actual_provider}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-zinc-300 truncate max-w-[140px]">
                      {item.actual_model}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-cyan-400">
                      {Math.round(item.latency_ms)} ms
                    </td>
                    <td className="py-3 px-3 text-center">
                      {item.fallback_used ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-semibold">
                          <AlertTriangle className="w-3 h-3" /> Yes
                        </span>
                      ) : (
                        <span className="text-[10px] text-zinc-500">No</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(item);
                        }}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                        title="View inspection report"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <RequestDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
};
