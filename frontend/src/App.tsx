import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TaskInput } from './components/TaskInput';
import { RoutingDecisionCard } from './components/RoutingDecisionCard';
import { MetricsBar } from './components/MetricsBar';
import { ModelResponseCard } from './components/ModelResponseCard';
import { ModelComparisonTable } from './components/ModelComparisonTable';
import { ProviderStatusGrid } from './components/ProviderStatusGrid';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { RequestHistory } from './components/RequestHistory';
import { routeTask, getProviderStatus, getAnalytics, getRequests } from './services/api';
import { RouteResponse, ProviderStatus, AnalyticsOverview, RequestHistoryItem } from './types';
import { Sparkles, AlertCircle, Zap, Shield, Cpu, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'router' | 'analytics' | 'history' | 'providers'>('router');
  const [decision, setDecision] = useState<RouteResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [history, setHistory] = useState<RequestHistoryItem[]>([]);

  // Load initial provider statuses, history and analytics
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [provData, analyticsData, historyData] = await Promise.all([
        getProviderStatus().catch(() => ({ providers: [], default_provider: 'mock' })),
        getAnalytics().catch(() => null),
        getRequests(30, 0).catch(() => ({ items: [], count: 0 })),
      ]);
      setProviders(provData.providers);
      setAnalytics(analyticsData);
      setHistory(historyData.items);
    } catch (err: any) {
      console.error('Failed to load initial data:', err);
    }
  };

  const handleRunTask = async (
    prompt: string,
    forceProvider?: string,
    simulateFailure?: boolean
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await routeTask(prompt, forceProvider, simulateFailure);
      setDecision(result);
      // Refresh analytics and history after routing
      const [updatedAnalytics, updatedHistory] = await Promise.all([
        getAnalytics().catch(() => null),
        getRequests(30, 0).catch(() => ({ items: [], count: 0 })),
      ]);
      setAnalytics(updatedAnalytics);
      setHistory(updatedHistory.items);
    } catch (err: any) {
      setError(err.message || 'Routing request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        providers={providers}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Error Alert */}
        {error && (
          <div className="bg-rose-950/60 border border-rose-500/50 rounded-2xl p-4 flex items-center gap-3 text-rose-200 text-xs shadow-lg shadow-rose-950/20">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div className="flex-1">
              <strong className="block font-semibold">Routing Error:</strong>
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-rose-400 hover:text-rose-200 text-xs underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tab 1: Router Playground */}
        {activeTab === 'router' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Mission Banner */}
            <div className="bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-slate-950 border border-indigo-500/20 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Core Principle
                </span>
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  "Don't use the most powerful AI for everything. Use the right AI for everything."
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  ModelFlow evaluates prompt complexity, model capabilities, latency, and cost to select the optimal free-tier or mock AI model.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={loadData}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-xs flex items-center gap-1.5"
                  title="Refresh Provider & Stats Data"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sync</span>
                </button>
              </div>
            </div>

            {/* Task Input Section */}
            <TaskInput onRun={handleRunTask} isLoading={isLoading} />

            {/* Decision and Execution Results */}
            {decision ? (
              <div className="space-y-5">
                {/* 1. Routing Decision Card */}
                <RoutingDecisionCard decision={decision} />

                {/* 2. Key Metrics Bar */}
                <MetricsBar decision={decision} />

                {/* 3. Generated Response Card */}
                <ModelResponseCard
                  response={decision.response}
                  model={decision.actual_model}
                  provider={decision.actual_provider}
                  isSimulated={decision.latency_is_simulated}
                />

                {/* 4. Model Tradeoff Comparison Table */}
                <ModelComparisonTable
                  candidates={decision.candidate_evaluations}
                  taskComplexity={decision.task_analysis.complexity}
                />
              </div>
            ) : (
              /* Empty Initial State */
              <div className="border border-dashed border-slate-800 rounded-2xl p-10 text-center space-y-2 bg-slate-900/30">
                <Cpu className="w-8 h-8 text-slate-600 mx-auto" />
                <h3 className="text-sm font-semibold text-slate-300">Ready to Route</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Select one of the demo scenarios above or enter your own custom task to see the intelligent router in action.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Analytics Dashboard */}
        {activeTab === 'analytics' && (
          <div className="animate-in fade-in duration-200">
            <AnalyticsDashboard analytics={analytics} />
          </div>
        )}

        {/* Tab 3: Request History Log */}
        {activeTab === 'history' && (
          <div className="animate-in fade-in duration-200">
            <RequestHistory items={history} onRefresh={loadData} />
          </div>
        )}

        {/* Tab 4: Provider Ecosystem Status */}
        {activeTab === 'providers' && (
          <div className="animate-in fade-in duration-200">
            <ProviderStatusGrid providers={providers} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/80 py-5 mt-10 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">ModelFlow</span>
            <span>&bull;</span>
            <span>Intelligent Free-Tier AI Model Routing Architecture</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>FastAPI &bull; React &bull; SQLAlchemy &bull; Tailwind</span>
            <span>&bull;</span>
            <span className="text-slate-400">Zero API Key Requirement in Mock Mode</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
