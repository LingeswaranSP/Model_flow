import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar/Sidebar';
import { TopBar } from './components/TopBar/TopBar';
import { ChatContainer } from './components/Chat/ChatContainer';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { RequestHistory } from './components/RequestHistory';
import { ProviderStatusGrid } from './components/ProviderStatusGrid';
import { SettingsModal } from './components/UI/SettingsModal';
import { Toast, ToastItem } from './components/UI/Toast';
import { AuthModal } from './components/Auth/AuthModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  routeTask,
  getProviderStatus,
  getAnalytics,
  getRequests,
  deleteRequest,
  updateRequestPrompt,
  getConversations,
  getConversationById,
  updateConversationTitle,
  deleteConversation,
} from './services/api';
import {
  RouteResponse,
  ProviderStatus,
  AnalyticsOverview,
  RequestHistoryItem,
  ConversationSummary,
} from './types';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  // Navigation & View
  const [activeTab, setActiveTab] = useState<'chat' | 'analytics' | 'history' | 'providers'>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Chat & Conversation State
  const [conversation, setConversation] = useState<RouteResponse[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [conversationTitle, setConversationTitle] = useState('New Chat');
  const [currentPendingPrompt, setCurrentPendingPrompt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  // Routing Controls
  const [routingMode, setRoutingMode] = useState('');
  const [simulateFailure, setSimulateFailure] = useState(false);

  // Telemetry & Backend Data
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [history, setHistory] = useState<RequestHistoryItem[]>([]);

  // Toast Notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync theme with document element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [isDarkMode]);

  // Account-specific data load: reload when active user changes
  useEffect(() => {
    loadData();
    // Clear active chat workspace on user switch
    setConversation([]);
    setActiveConversationId(null);
    setConversationTitle('New Chat');
    setCurrentPendingPrompt(null);
    setError(null);
  }, [user?.id]);

  const loadData = async () => {
    try {
      const [provData, analyticsData, historyData, convData] = await Promise.all([
        getProviderStatus().catch(() => ({ providers: [], default_provider: 'mock' })),
        getAnalytics().catch(() => null),
        getRequests(30, 0).catch(() => ({ items: [], count: 0 })),
        getConversations().catch(() => ({ items: [], total: 0 })),
      ]);
      setProviders(provData.providers);
      setAnalytics(analyticsData);
      setHistory(historyData.items);
      setConversations(convData.items);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  // Keyboard Shortcuts (Ctrl/Cmd+N, Ctrl/Cmd+B)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewChat();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle Send Prompt
  // Handle Send Prompt
  const handleSendPrompt = async (prompt: string, forceProv?: string, simFail?: boolean) => {
    setCurrentPendingPrompt(prompt);
    setIsLoading(true);
    setError(null);
    setLastFailedPrompt(prompt);

    if (conversation.length === 0) {
      const trimmedTitle = prompt.length > 36 ? prompt.substring(0, 36) + '...' : prompt;
      setConversationTitle(trimmedTitle);
    }

    try {
      const result = await routeTask(
        prompt,
        forceProv !== undefined ? forceProv : routingMode || undefined,
        simFail !== undefined ? simFail : simulateFailure,
        activeConversationId || undefined
      );

      setConversation((prev) => [...prev, result]);
      if (result.conversation_id) {
        setActiveConversationId(result.conversation_id);
      }
      setLastFailedPrompt(null);

      // Refresh conversations, telemetry, and audit history in background
      const [convData, updatedAnalytics, updatedHistory] = await Promise.all([
        getConversations().catch(() => ({ items: [], total: 0 })),
        getAnalytics().catch(() => null),
        getRequests(30, 0).catch(() => ({ items: [], count: 0 })),
      ]);
      setConversations(convData.items);
      setAnalytics(updatedAnalytics);
      setHistory(updatedHistory.items);
    } catch (err: any) {
      const errMsg = err.message || 'Unable to generate a response.';
      setError(errMsg);
    } finally {
      setIsLoading(false);
      setCurrentPendingPrompt(null);
    }
  };

  const handleRetry = () => {
    if (lastFailedPrompt) {
      handleSendPrompt(lastFailedPrompt);
    }
  };

  const handleStop = () => {
    setIsLoading(false);
    setCurrentPendingPrompt(null);
    addToast('Generation stopped by user', 'info');
  };

  const handleNewChat = () => {
    setConversation([]);
    setActiveConversationId(null);
    setConversationTitle('New Chat');
    setCurrentPendingPrompt(null);
    setError(null);
    setActiveTab('chat');
  };

  const handleSelectConversation = async (item: ConversationSummary) => {
    try {
      setIsLoading(true);
      const detail = await getConversationById(item.id);
      setActiveConversationId(detail.id);
      setConversationTitle(detail.title || 'Conversation');
      setConversation(detail.turns || []);
      setCurrentPendingPrompt(null);
      setError(null);
      setActiveTab('chat');
    } catch (err) {
      console.error('Failed to load conversation turns:', err);
      setActiveConversationId(item.id);
      setConversationTitle(item.title || 'Conversation');
      setActiveTab('chat');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRecent = (item: RequestHistoryItem) => {
    const constructedTurn: RouteResponse = {
      request_id: item.id,
      conversation_id: (item as any).conversation_id || item.id,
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

    setConversation([constructedTurn]);
    setActiveConversationId((item as any).conversation_id || item.id);
    setConversationTitle(
      item.prompt.length > 36 ? item.prompt.substring(0, 36) + '...' : item.prompt
    );
    setCurrentPendingPrompt(null);
    setError(null);
    setActiveTab('chat');
  };

  const handleRenameConversation = async (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
    );
    setHistory((prev) =>
      prev.map((c) => (c.id === id ? { ...c, prompt: newTitle } : c))
    );
    if (activeConversationId === id) {
      setConversationTitle(newTitle);
    }
    try {
      await updateConversationTitle(id, newTitle);
      addToast('Conversation renamed', 'success');
    } catch {
      addToast('Failed to sync rename with server', 'error');
    }
  };

  const handleDeleteConversation = async (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    setHistory((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      handleNewChat();
    }
    try {
      await deleteConversation(id);
      addToast('Conversation deleted', 'info');
    } catch {
      addToast('Failed to delete on server', 'error');
    }
  };

  const handleShare = () => {
    if (conversation.length === 0) {
      addToast('No messages to share yet', 'info');
      return;
    }
    const summary = conversation
      .map((turn) => `User: ${turn.prompt}\n\nAssistant (${turn.actual_model}):\n${turn.response}`)
      .join('\n\n---\n\n');

    navigator.clipboard.writeText(summary);
    addToast('Conversation transcript copied to clipboard', 'success');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex font-sans antialiased overflow-hidden select-text">
      {/* Toast Notifications */}
      <Toast toasts={toasts} onDismiss={removeToast} />

      {/* SIDEBAR (~260px, collapsible, mobile drawer) */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onNewChat={handleNewChat}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAnalytics={() => setActiveTab('analytics')}
        onOpenHistory={() => setActiveTab('history')}
        onOpenProviders={() => setActiveTab('providers')}
        providers={providers}
      />

      {/* MAIN CONTENT WORKSPACE */}
      <div
        className={`flex-1 flex flex-col min-w-0 h-screen transition-all duration-200 ease-in-out ${
          sidebarOpen ? 'lg:pl-[260px]' : 'lg:pl-0'
        }`}
      >
        {/* TOP BAR */}
        <TopBar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          projectName="ModelFlow"
          conversationTitle={activeTab === 'chat' ? conversationTitle : activeTab.toUpperCase()}
          onShare={handleShare}
          routingMode={routingMode}
          setRoutingMode={setRoutingMode}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          activeTab={activeTab}
          onBackToChat={() => setActiveTab('chat')}
          onOpenAnalytics={() => setActiveTab('analytics')}
          onOpenHistory={() => setActiveTab('history')}
          onOpenProviders={() => setActiveTab('providers')}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {/* WORKSPACE CANVAS */}
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          {activeTab === 'chat' && (
            <ChatContainer
              conversation={conversation}
              isLoading={isLoading}
              currentPrompt={currentPendingPrompt}
              error={error}
              onSend={handleSendPrompt}
              onRetry={handleRetry}
              onRegenerate={handleSendPrompt}
              onStop={handleStop}
              routingMode={routingMode}
              setRoutingMode={setRoutingMode}
              simulateFailure={simulateFailure}
              setSimulateFailure={setSimulateFailure}
            />
          )}

          {activeTab === 'analytics' && (
            <div className="flex-1 overflow-y-auto pb-16 animate-in fade-in duration-150">
              <AnalyticsDashboard analytics={analytics} />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="flex-1 overflow-y-auto pb-16 animate-in fade-in duration-150">
              <RequestHistory
                items={history}
                onRefresh={loadData}
                onSelectPrompt={handleSelectRecent}
              />
            </div>
          )}

          {activeTab === 'providers' && (
            <div className="flex-1 overflow-y-auto pb-16 animate-in fade-in duration-150">
              <ProviderStatusGrid providers={providers} />
            </div>
          )}
        </main>
      </div>

      {/* SETTINGS & API KEYS MODAL */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onKeysUpdated={loadData}
        simulateFailure={simulateFailure}
        onToggleSimulateFailure={setSimulateFailure}
      />

      {/* USER LOGIN & REGISTRATION AUTH MODAL */}
      <AuthModal onSuccessToast={(msg) => addToast(msg, 'success')} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};
