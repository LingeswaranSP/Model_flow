import {
  RouteResponse,
  TaskAnalysis,
  ModelRecord,
  ProvidersStatusResponse,
  AnalyticsOverview,
  RequestHistoryItem,
  User,
  AuthResponse,
  ConversationSummary,
  ConversationDetail,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api/v1`
  : '/api/v1';

export function getAuthToken(): string | null {
  return localStorage.getItem('modelflow_token');
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem('modelflow_token', token);
  } else {
    localStorage.removeItem('modelflow_token');
  }
}

function getHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(err.detail || 'Registration failed');
  }

  const data: AuthResponse = await response.json();
  setAuthToken(data.access_token);
  return data;
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(err.detail || 'Invalid email or password');
  }

  const data: AuthResponse = await response.json();
  setAuthToken(data.access_token);
  return data;
}

export async function getCurrentUser(): Promise<User | null> {
  const token = getAuthToken();
  if (!token) return null;

  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders(),
    });
    if (!response.ok) {
      setAuthToken(null);
      return null;
    }
    return response.json();
  } catch {
    return null;
  }
}

export async function routeTask(
  prompt: string,
  forceProvider?: string,
  simulateFailure?: boolean,
  conversationId?: string
): Promise<RouteResponse> {
  const response = await fetch(`${API_BASE}/route`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      prompt,
      force_provider: forceProvider || null,
      simulate_failure: Boolean(simulateFailure),
      conversation_id: conversationId || null,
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
    headers: getHeaders(),
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    throw new Error('Failed to analyze task');
  }

  return response.json();
}

export async function getModels(provider?: string): Promise<ModelRecord[]> {
  const url = provider ? `${API_BASE}/models?provider=${provider}` : `${API_BASE}/models`;
  const response = await fetch(url, { headers: getHeaders() });
  if (!response.ok) throw new Error('Failed to fetch models');
  return response.json();
}

export async function getProviderStatus(): Promise<ProvidersStatusResponse> {
  const response = await fetch(`${API_BASE}/providers/status`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Failed to fetch provider status');
  return response.json();
}

export async function getAnalytics(): Promise<AnalyticsOverview> {
  const response = await fetch(`${API_BASE}/analytics`, { headers: getHeaders() });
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

  const response = await fetch(`${API_BASE}/requests?${params.toString()}`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Failed to fetch requests');
  return response.json();
}

export async function getRequestById(id: string): Promise<RequestHistoryItem> {
  const response = await fetch(`${API_BASE}/requests/${id}`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Failed to fetch request detail');
  return response.json();
}

export async function deleteRequest(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/requests/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('Failed to delete request');
}

export async function updateRequestPrompt(id: string, prompt: string): Promise<{ id: string; prompt: string }> {
  const response = await fetch(`${API_BASE}/requests/${id}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ prompt }),
  });
  if (!response.ok) throw new Error('Failed to update request title');
  return response.json();
}

export async function getConversations(): Promise<{ items: ConversationSummary[]; total: number }> {
  const response = await fetch(`${API_BASE}/conversations`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Failed to fetch conversations');
  return response.json();
}

export async function getConversationById(id: string): Promise<ConversationDetail> {
  const response = await fetch(`${API_BASE}/conversations/${id}`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Failed to fetch conversation details');
  return response.json();
}

export async function updateConversationTitle(id: string, title: string): Promise<{ id: string; title: string }> {
  const response = await fetch(`${API_BASE}/conversations/${id}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ title }),
  });
  if (!response.ok) throw new Error('Failed to rename conversation');
  return response.json();
}

export async function deleteConversation(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/conversations/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('Failed to delete conversation');
}

export async function checkHealth(): Promise<any> {
  const response = await fetch(`${API_BASE}/health`);
  return response.json();
}

export async function configureProvider(provider: string, apiKey: string): Promise<any> {
  const response = await fetch(`${API_BASE}/providers/configure`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ provider, api_key: apiKey }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Failed to configure provider' }));
    throw new Error(err.detail || 'Failed to configure provider');
  }
  return response.json();
}
