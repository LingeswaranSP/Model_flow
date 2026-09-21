import React from 'react';
import { ProviderStatus } from '../types';
import { ShieldCheck, ExternalLink, AlertTriangle, CheckCircle, Info, KeyRound } from 'lucide-react';

interface ProviderStatusGridProps {
  providers: ProviderStatus[];
}

export const ProviderStatusGrid: React.FC<ProviderStatusGridProps> = ({ providers }) => {
  const getStatusBadge = (status: string, isAlwaysAvailable: boolean) => {
    if (isAlwaysAvailable) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
          <span className="w-2 h-2 rounded-full bg-blue-400"></span>
          Always Available
        </span>
      );
    }
    if (status === 'Available') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Available (Connected)
        </span>
      );
    }
    if (status === 'Rate Limited') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          Rate Limited
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
        <span className="w-2 h-2 rounded-full bg-slate-500"></span>
        Not Configured
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white tracking-tight">AI Provider Ecosystem Status</h2>
        <p className="text-xs text-slate-400">
          Real-time availability, free-tier quotas, and API credential states evaluated by the ModelFlow backend.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {providers.map((p) => (
          <div
            key={p.name}
            className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg backdrop-blur-sm space-y-3.5 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-white">{p.display_name}</h3>
                  <span className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">
                    ID: {p.name}
                  </span>
                </div>
                {getStatusBadge(p.status, p.is_always_available)}
              </div>

              {/* Free Tier Info */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Free-Tier Access Details
                </span>
                <p className="leading-relaxed text-slate-300">{p.free_tier_details}</p>
              </div>

              {/* Supported Models */}
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Supported Free Models
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {p.supported_models.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded-lg text-[11px] font-mono bg-slate-800/80 text-slate-300 border border-slate-700/80"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <div className="text-slate-400 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                <span>{p.is_configured ? 'Key configured in backend .env' : 'Key missing (Mock fallback active)'}</span>
              </div>
              <a
                href={p.doc_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
              >
                Official Docs
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
