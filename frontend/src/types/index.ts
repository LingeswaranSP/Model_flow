export interface TaskAnalysis {
  task_type: string;
  complexity: 'low' | 'medium' | 'high';
  complexity_score: number;
  quality_requirement: number;
  speed_requirement: number;
  cost_sensitivity: number;
  required_capabilities: string[];
  rationale: string;
}

export interface CandidateEvaluation {
  model_id: string;
  model_name: string;
  provider: string;
  total_score: number;
  quality_score: number;
  speed_score: number;
  cost_score: number;
  capability_score: number;
  score_type: string;
  is_available: boolean;
  availability_reason: string;
  selected: boolean;
  notes?: string;
}

export interface RouteResponse {
  request_id: string;
  conversation_id?: string;
  prompt: string;
  response: string;
  task_analysis: TaskAnalysis;
  selected_model: string;
  selected_provider: string;
  fallback_used: boolean;
  fallback_reason?: string | null;
  actual_provider: string;
  actual_model: string;
  provider_cost: number;
  provider_cost_label: string;
  estimated_standard_cost: number;
  cost_savings: number;
  latency_ms: number;
  latency_is_simulated: boolean;
  input_tokens: number;
  output_tokens: number;
  decision_reason: string;
  candidate_evaluations: CandidateEvaluation[];
  status: string;
  created_at: string;
}

export interface ModelRecord {
  id: string;
  name: string;
  provider: string;
  model_name: string;
  quality_score: number;
  speed_score: number;
  cost_score: number;
  capabilities: string[];
  is_active: boolean;
  score_type: string;
  description?: string;
}

export interface ProviderStatus {
  name: string;
  display_name: string;
  status: string; // 'Available' | 'Not Configured' | 'Rate Limited' | 'Always Available'
  is_configured: boolean;
  is_always_available: boolean;
  supported_models: string[];
  free_tier_details: string;
  doc_url: string;
  message?: string;
}

export interface ProvidersStatusResponse {
  providers: ProviderStatus[];
  default_provider: string;
}

export interface AnalyticsOverview {
  total_requests: number;
  average_latency_ms: number;
  total_estimated_cost_saved: number;
  fallback_rate_pct: number;
  complexity_breakdown: Record<string, number>;
  provider_distribution: Record<string, number>;
  model_distribution: Record<string, number>;
  latency_by_model: Record<string, number>;
  recent_activity_timeline: Array<{
    date: string;
    requests: number;
    cost_saved: number;
  }>;
}

export interface RequestHistoryItem {
  id: string;
  prompt: string;
  prompt_preview: string;
  response?: string;
  response_preview: string;
  task_type: string;
  complexity: string;
  complexity_score: number;
  selected_model: string;
  selected_provider: string;
  fallback_used: boolean;
  fallback_reason?: string | null;
  actual_provider: string;
  actual_model: string;
  input_tokens: number;
  output_tokens: number;
  provider_cost: number;
  estimated_cost: number;
  latency_ms: number;
  latency_is_simulated: boolean;
  status: string;
  decision_reason?: string;
  candidate_evaluations?: CandidateEvaluation[];
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ConversationSummary {
  id: string;
  user_id?: string | null;
  title: string;
  message_count?: number;
  last_prompt?: string | null;
  last_response?: string | null;
  actual_model?: string | null;
  actual_provider?: string | null;
  created_at: string;
  updated_at: string;
  // Fallbacks for Sidebar components
  prompt?: string;
}

export interface ConversationDetail {
  id: string;
  user_id?: string | null;
  title: string;
  created_at: string;
  updated_at: string;
  turns: RouteResponse[];
}
