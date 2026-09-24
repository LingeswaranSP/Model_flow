import React, { useState } from 'react';
import { RequestHistoryItem } from '../types';
import { History, Search, Eye, AlertTriangle } from 'lucide-react';
import { RequestDetailModal } from './RequestDetailModal';

interface RequestHistoryProps {
  items: RequestHistoryItem[];
  onRefresh: () => void;
  onSelectPrompt?: (item: RequestHistoryItem) => void;
}

export const RequestHistory: React.FC<RequestHistoryProps> = ({ items, onRefresh, onSelectPrompt }) => {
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
        return (
          <span className="px-2 py-0.5 rounded text-[10.5px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase">
            Low
          </span>
        );
      case 'medium':
        return (
          <span className="px-2 py-0.5 rounded text-[10.5px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 uppercase">
            Med
          </span>
        );
      case 'high':
        return (
          <span className="px-2 py-0.5 rounded text-[10.5px] font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 uppercase">
            High
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10.5px] font-semibold bg-[var(--surface-hover)] text-[var(--text-secondary)] uppercase">
            {complexity}
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="heading-section text-[var(--text-primary)] flex items-center gap-2">
            <History className="w-5 h-5 text-[var(--accent-primary)]" />
            Audit Trace & Routing Logs
          </h2>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
            Auditable trace of every task prompt, complexity score, and decision rationale.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-tertiary)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search prompt, model..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-sm pl-8 pr-3 py-1.5 text-[12px] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] w-48"
            />
          </div>

          <select
            value={complexityFilter}
            onChange={(e) => setComplexityFilter(e.target.value)}
            className="bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-sm px-2.5 py-1.5 text-[12px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
          >
            <option value="">All Complexities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            className="bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-sm px-2.5 py-1.5 text-[12px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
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
      <div className="bg-[var(--surface-primary)] border border-[var(--border-subtle)] rounded-md overflow-hidden shadow-subtle">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[var(--surface-secondary)] text-[var(--text-secondary)] uppercase tracking-wider font-semibold border-b border-[var(--border-subtle)] text-[10.5px]">
              <tr>
                <th className="py-2.5 px-4">Time</th>
                <th className="py-2.5 px-4">Task Prompt</th>
                <th className="py-2.5 px-3 text-center">Complexity</th>
                <th className="py-2.5 px-3">Provider</th>
                <th className="py-2.5 px-3">Model</th>
                <th className="py-2.5 px-3 text-right">Latency</th>
                <th className="py-2.5 px-3 text-center">Failover</th>
                <th className="py-2.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] font-sans">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[var(--text-tertiary)] italic">
                    No requests found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => {
                      if (onSelectPrompt) onSelectPrompt(item);
                      else setSelectedItem(item);
                    }}
                    className="hover:bg-[var(--surface-hover)] cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 text-[var(--text-tertiary)] font-mono text-[11px] whitespace-nowrap">
                      {new Date(item.created_at).toLocaleTimeString()}
                    </td>
                    <td className="py-2.5 px-4 max-w-xs truncate text-[var(--text-primary)] font-medium">
                      {item.prompt}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {getComplexityBadge(item.complexity)}
                    </td>
                    <td className="py-2.5 px-3 font-mono uppercase text-[10.5px] text-[var(--accent-primary)] font-semibold">
                      {item.actual_provider}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--text-secondary)] truncate max-w-[140px]">
                      {item.actual_model}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--text-secondary)]">
                      {Math.round(item.latency_ms)} ms
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {item.fallback_used ? (
                        <span className="inline-flex items-center gap-1 text-[10.5px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-semibold">
                          <AlertTriangle className="w-3 h-3" /> Yes
                        </span>
                      ) : (
                        <span className="text-[10.5px] text-[var(--text-tertiary)]">No</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(item);
                        }}
                        className="p-1.5 rounded hover:bg-[var(--surface-active)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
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
