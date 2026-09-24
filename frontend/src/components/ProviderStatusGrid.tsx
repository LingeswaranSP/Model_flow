import React from 'react';
import { ProviderStatus } from '../types';
import { ShieldCheck, ExternalLink, KeyRound } from 'lucide-react';

interface ProviderStatusGridProps {
  providers: ProviderStatus[];
}

export const ProviderStatusGrid: React.FC<ProviderStatusGridProps> = ({ providers }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h2 className="heading-section text-[var(--text-primary)] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          Free-Tier AI Provider Ecosystem
        </h2>
        <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
          Live connection status, active rate limits, and configuration status across free AI APIs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {providers.map((p) => {
          const isAvailable = p.is_always_available || p.status === 'Available';
          const isRateLimited = p.status === 'Rate Limited';

          return (
            <div
              key={p.name}
              className="p-5 rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] shadow-subtle flex flex-col justify-between space-y-4 hover:border-[var(--border-default)] transition-colors"
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-[14px] text-[var(--text-primary)]">
                      {p.display_name}
                    </h3>
                    <span className="text-[10.5px] text-[var(--text-tertiary)] font-mono uppercase">
                      ID: {p.name}
                    </span>
                  </div>

                  {p.is_always_available ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-500 border border-blue-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      Always Available
                    </span>
                  ) : isAvailable ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Connected
                    </span>
                  ) : isRateLimited ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                      Rate Limited
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--surface-hover)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-tertiary)]" />
                      Not Configured
                    </span>
                  )}
                </div>

                {/* Free Tier Info */}
                <div className="p-3 rounded-sm bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-secondary)] space-y-1">
                  <span className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider block">
                    Free Tier Quota & Architecture
                  </span>
                  <p className="leading-relaxed">{p.free_tier_details}</p>
                </div>

                {/* Supported Models */}
                <div>
                  <span className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider block mb-1.5">
                    Supported Free Models
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {p.supported_models.map((m) => (
                      <span
                        key={m}
                        className="px-2 py-0.5 rounded text-[10.5px] font-mono bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11.5px] text-[var(--text-secondary)]">
                <div className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                  <span>
                    {p.is_configured
                      ? 'API key active in server memory'
                      : 'Key missing (Mock fallback active)'}
                  </span>
                </div>
                <a
                  href={p.doc_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-[var(--accent-primary)] hover:underline font-medium"
                >
                  Docs
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
