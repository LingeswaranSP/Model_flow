import React from 'react';
import { RequestHistoryItem } from '../types';
import { X, AlertTriangle, Layers, Clock, DollarSign, Bot, User, Sparkles } from 'lucide-react';
import { Modal } from './UI/Modal';
import { Button } from './UI/Button';

interface RequestDetailModalProps {
  item: RequestHistoryItem | null;
  onClose: () => void;
}

export const RequestDetailModal: React.FC<RequestDetailModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <Modal
      isOpen={Boolean(item)}
      onClose={onClose}
      title="Task Inspection Trace"
      description={new Date(item.created_at).toLocaleString()}
      maxWidth="3xl"
    >
      <div className="space-y-4 text-xs text-[var(--text-primary)]">
        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="p-3 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold block">
              Domain
            </span>
            <span className="font-bold text-[var(--text-primary)] mt-0.5 block uppercase">
              {item.task_type.replace('_', ' ')}
            </span>
          </div>

          <div className="p-3 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold block">
              Complexity
            </span>
            <span className="font-bold text-amber-500 mt-0.5 block uppercase">
              {item.complexity} ({Math.round((item.complexity_score || 0.5) * 100)}%)
            </span>
          </div>

          <div className="p-3 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold block">
              Latency
            </span>
            <span className="font-bold text-[var(--accent-primary)] mt-0.5 block">
              {Math.round(item.latency_ms)} ms
            </span>
          </div>

          <div className="p-3 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold block">
              Cost Savings
            </span>
            <span className="font-bold text-emerald-500 mt-0.5 block">
              ${(item.estimated_cost || 0).toFixed(4)}
            </span>
          </div>
        </div>

        {/* Failover info */}
        {item.fallback_used && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-md p-3 text-amber-600 dark:text-amber-400 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Failover Executed</span>
              <p className="text-[11.5px] mt-0.5">{item.fallback_reason}</p>
              <div className="text-[10.5px] font-mono mt-1 opacity-90">
                Primary: {item.selected_provider} → Failover: {item.actual_provider} ({item.actual_model})
              </div>
            </div>
          </div>
        )}

        {/* Prompt */}
        <div className="space-y-1">
          <span className="font-semibold text-[var(--text-tertiary)] uppercase text-[10px]">
            User Input Prompt
          </span>
          <div className="p-3 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] font-mono text-[var(--text-primary)] text-[12.5px] whitespace-pre-wrap">
            {item.prompt}
          </div>
        </div>

        {/* Rationale */}
        {item.decision_reason && (
          <div className="space-y-1">
            <span className="font-semibold text-[var(--text-tertiary)] uppercase text-[10px]">
              Decision Rationale
            </span>
            <div className="p-3 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-[12.5px]">
              {item.decision_reason}
            </div>
          </div>
        )}

        {/* Response */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text-tertiary)] uppercase text-[10px]">
              Model Output ({item.actual_model})
            </span>
            <span className="font-mono text-[10px] text-[var(--text-tertiary)]">
              In: {item.input_tokens} | Out: {item.output_tokens} tokens
            </span>
          </div>
          <div className="p-3 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] font-mono text-[var(--text-primary)] text-[12px] max-h-56 overflow-y-auto whitespace-pre-wrap">
            {item.response || '(No response text recorded)'}
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-end">
          <Button size="sm" variant="secondary" onClick={onClose}>
            Close Inspector
          </Button>
        </div>
      </div>
    </Modal>
  );
};
