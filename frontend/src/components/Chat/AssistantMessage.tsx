import React from 'react';
import { Sparkles, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { RouteResponse } from '../../types';
import { MarkdownRenderer } from '../Markdown/MarkdownRenderer';
import { MessageActions } from './MessageActions';

export interface AssistantMessageProps {
  turn: RouteResponse;
  onRegenerate?: (prompt: string) => void;
}

export const AssistantMessage: React.FC<AssistantMessageProps> = ({
  turn,
  onRegenerate,
}) => {
  return (
    <div className="flex gap-3 sm:gap-4 my-6 max-w-[760px] animate-in fade-in duration-150">
      {/* Assistant Avatar */}
      <div
        className="w-7 h-7 rounded-sm bg-[var(--surface-active)] border border-[var(--border-default)] flex items-center justify-center text-[var(--accent-primary)] shrink-0 mt-0.5"
        title="ModelFlow Assistant"
        aria-label="Assistant Avatar"
      >
        <Sparkles className="w-3.5 h-3.5" />
      </div>

      {/* Main Document Content */}
      <div className="flex-1 min-w-0 space-y-2.5">
        {/* Model & Routing Header (Technical, calm) */}
        <div className="flex items-center flex-wrap gap-2 text-[12px] text-[var(--text-secondary)] select-none">
          <span className="font-semibold text-[var(--text-primary)]">
            {turn.actual_model || 'AI Assistant'}
          </span>

          {turn.actual_provider && (
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface-hover)] border border-[var(--border-subtle)] uppercase">
              {turn.actual_provider}
            </span>
          )}

          {turn.latency_ms > 0 && (
            <span className="text-[var(--text-tertiary)] flex items-center gap-1 font-mono text-[11px]">
              <Zap className="w-3 h-3 text-[var(--text-tertiary)]" />
              {Math.round(turn.latency_ms)}ms
            </span>
          )}

          {turn.cost_savings !== undefined && (
            <span className="text-emerald-500 font-mono text-[11px] flex items-center gap-0.5">
              <ShieldCheck className="w-3 h-3" />
              $0.00 Free Tier
            </span>
          )}
        </div>

        {/* Failover Alert Banner */}
        {turn.fallback_used && (
          <div className="px-3 py-1.5 rounded-sm bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[12px] flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>
              Failover: Primary ({turn.selected_provider}) failed, automatically routed to{' '}
              <strong>{turn.actual_provider}</strong>
            </span>
          </div>
        )}

        {/* Markdown Document Content (No giant bubble) */}
        <div className="text-body text-[var(--text-primary)] leading-relaxed">
          <MarkdownRenderer content={turn.response} />
        </div>

        {/* Action Controls: Copy, Like, Dislike, Regenerate */}
        <MessageActions
          content={turn.response}
          onRegenerate={onRegenerate ? () => onRegenerate(turn.prompt) : undefined}
        />
      </div>
    </div>
  );
};
