import {
  RouteResponse,
  TaskAnalysis,
  ModelRecord,
  ProvidersStatusResponse,
  AnalyticsOverview,
  RequestHistoryItem,
} from '../types';
const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api/v1`
  : '/api/v1';

export async function routeTask(
  prompt: string,
  forceProvider?: string,
  simulateFailure?: boolean
): Promise<RouteResponse> {
  const response = await fetch(`${API_BASE}/route`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      force_provider: forceProvider || null,
      simulate_failure: Boolean(simulateFailure),
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(err.detail || 'Failed to route task');
  }

  return response.json();
}

export async function analyzeTask(prompt: string): Promise<TaskAnalysis> {
  const response = await fetch(`${API_BASE}/tasks/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    throw new Error('Failed to analyze task');
  }

  return response.json();
}

export async function getModels(provider?: string): Promise<ModelRecord[]> {
  const url = provider ? `${API_BASE}/models?provider=${provider}` : `${API_BASE}/models`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch models');
  return response.json();
}

export async function getProviderStatus(): Promise<ProvidersStatusResponse> {
  const response = await fetch(`${API_BASE}/providers/status`);
  if (!response.ok) throw new Error('Failed to fetch provider status');
  return response.json();
}

export async function getAnalytics(): Promise<AnalyticsOverview> {
  const response = await fetch(`${API_BASE}/analytics`);
  if (!response.ok) throw new Error('Failed to fetch analytics');
  return response.json();
}

export async function getRequests(
  limit: number = 30,
  offset: number = 0,
  filter?: { complexity?: string; provider?: string; fallbackOnly?: boolean }
): Promise<{ items: RequestHistoryItem[]; count: number }> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString(),
  });
  if (filter?.complexity) params.append('complexity', filter.complexity);
  if (filter?.provider) params.append('provider', filter.provider);
  if (filter?.fallbackOnly) params.append('fallback_only', 'true');

  const response = await fetch(`${API_BASE}/requests?${params.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch requests');
  return response.json();
}

export async function getRequestById(id: string): Promise<RequestHistoryItem> {
  const response = await fetch(`${API_BASE}/requests/${id}`);
  if (!response.ok) throw new Error('Failed to fetch request detail');
  return response.json();
}

export async function checkHealth(): Promise<any> {
  const response = await fetch(`${API_BASE}/health`);
  return response.json();
}

export async function configureProvider(provider: string, apiKey: string): Promise<any> {
  const response = await fetch(`${API_BASE}/providers/configure`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider, api_key: apiKey }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Failed to configure provider' }));
    throw new Error(err.detail || 'Failed to configure provider');
  }
  return response.json();
}
