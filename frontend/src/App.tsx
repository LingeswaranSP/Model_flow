import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { ChatCanvas } from './components/ChatCanvas';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { RequestHistory } from './components/RequestHistory';
import { ProviderStatusGrid } from './components/ProviderStatusGrid';
import { ConnectKeysModal } from './components/ConnectKeysModal';
import { routeTask, getProviderStatus, getAnalytics, getRequests } from './services/api';
import { RouteResponse, ProviderStatus, AnalyticsOverview, RequestHistoryItem } from './types';
import { AlertCircle } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'analytics' | 'history' | 'providers'>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversation, setConversation] = useState<RouteResponse[]>([]);
  const [currentPendingPrompt, setCurrentPendingPrompt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [routingMode, setRoutingMode] = useState('');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [connectKeysOpen, setConnectKeysOpen] = useState(false);

  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [history, setHistory] = useState<RequestHistoryItem[]>([]);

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
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  const handleRunTask = async (prompt: string, forceProv?: string, simFail?: boolean) => {
    setCurrentPendingPrompt(prompt);
    setIsLoading(true);
    setError(null);

    try {
      const result = await routeTask(
        prompt,
        forceProv || routingMode || undefined,
        simFail !== undefined ? simFail : simulateFailure
      );
      setConversation((prev) => [...prev, result]);
      setCurrentPendingPrompt(null);
      // Refresh background history and analytics
      const [updatedAnalytics, updatedHistory] = await Promise.all([
        getAnalytics().catch(() => null),
        getRequests(30, 0).catch(() => ({ items: [], count: 0 })),
      ]);
      setAnalytics(updatedAnalytics);
      setHistory(updatedHistory.items);
    } catch (err: any) {
      setError(err.message || 'ModelFlow routing execution failed.');
    } finally {
      setIsLoading(false);
      setCurrentPendingPrompt(null);
    }
  };

  const handleSelectRecent = (item: RequestHistoryItem) => {
    // Construct RouteResponse from history item
    const constructedDecision: RouteResponse = {
      request_id: item.id,
      prompt: item.prompt,
      response: item.response || '',
      task_analysis: {
        task_type: item.task_type,
        complexity: item.complexity as any,
        complexity_score: item.complexity_score || 0.5,
        quality_requirement: 0.8,
        speed_requirement: 0.8,
        cost_sensitivity: 0.8,
        required_capabilities: [item.task_type],
        rationale: item.decision_reason || 'Retrieved from history log.',
      },
      selected_model: item.selected_model,
      selected_provider: item.selected_provider,
      fallback_used: item.fallback_used,
      fallback_reason: item.fallback_reason,
      actual_provider: item.actual_provider,
      actual_model: item.actual_model,
      provider_cost: item.provider_cost,
      provider_cost_label: '$0.00 (Free Tier)',
      estimated_standard_cost: item.estimated_cost,
      cost_savings: Math.max(0, item.estimated_cost - item.provider_cost),
      latency_ms: item.latency_ms,
      latency_is_simulated: item.latency_is_simulated,
      input_tokens: item.input_tokens,
      output_tokens: item.output_tokens,
      decision_reason: item.decision_reason || 'Historical routing decision.',
      candidate_evaluations: item.candidate_evaluations || [],
      status: item.status,
      created_at: item.created_at,
    };
    setConversation([constructedDecision]);
    setCurrentPendingPrompt(null);
    setActiveTab('chat');
  };

  const handleNewTask = () => {
    setConversation([]);
    setCurrentPendingPrompt(null);
    setActiveTab('chat');
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-[#ececf1] flex font-sans">
      {/* Sidebar (Claude / ChatGPT style) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onNewTask={handleNewTask}
        recentRequests={history}
        onSelectRecent={handleSelectRecent}
        providers={providers}
      />

      {/* Main Workspace Canvas */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          sidebarOpen ? 'lg:pl-64' : 'lg:pl-16'
        }`}
      >
        {/* Top Navbar */}
        <TopNavbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          routingMode={routingMode}
          setRoutingMode={setRoutingMode}
          simulateFailure={simulateFailure}
          setSimulateFailure={setSimulateFailure}
          onRefreshData={loadData}
          onOpenConnectKeys={() => setConnectKeysOpen(true)}
        />

        {/* Global Error Alert */}
        {error && (
          <div className="max-w-4xl mx-auto w-full px-4 mt-3">
            <div className="bg-rose-950/60 border border-rose-500/40 rounded-xl p-3 text-rose-200 text-xs flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-rose-400 hover:text-rose-200 underline font-medium"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {activeTab === 'chat' && (
            <ChatCanvas
              conversation={conversation}
              isLoading={isLoading}
              currentPrompt={currentPendingPrompt}
              onRunPrompt={(prompt) => handleRunTask(prompt, routingMode, simulateFailure)}
            />
          )}

          {activeTab === 'analytics' && (
            <div className="pb-16 animate-in fade-in duration-200">
              <AnalyticsDashboard analytics={analytics} />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="pb-16 animate-in fade-in duration-200">
              <RequestHistory items={history} onRefresh={loadData} />
            </div>
          )}

          {activeTab === 'providers' && (
            <div className="pb-16 animate-in fade-in duration-200">
              <ProviderStatusGrid providers={providers} />
            </div>
          )}
        </main>
      </div>

      {/* Connect Real AI API Keys Modal */}
      <ConnectKeysModal
        isOpen={connectKeysOpen}
        onClose={() => setConnectKeysOpen(false)}
        onKeysUpdated={loadData}
      />
    </div>
  );
};
