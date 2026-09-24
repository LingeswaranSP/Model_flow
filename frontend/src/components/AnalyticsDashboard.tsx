import React from 'react';
import { AnalyticsOverview } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Activity, DollarSign, Clock, AlertTriangle, Layers, TrendingUp } from 'lucide-react';

interface AnalyticsDashboardProps {
  analytics: AnalyticsOverview | null;
}

const COMPLEXITY_COLORS = ['#10b981', '#f59e0b', '#8b5cf6'];

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ analytics }) => {
  if (!analytics || analytics.total_requests === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center space-y-3 px-4">
        <div className="w-12 h-12 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-default)] flex items-center justify-center mx-auto text-[var(--text-tertiary)]">
          <Activity className="w-6 h-6 animate-pulse" />
        </div>
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
          No Telemetry Recorded Yet
        </h3>
        <p className="text-[12.5px] text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed">
          Execute tasks in the chat canvas to start accumulating live latency curves, complexity metrics, and cost savings telemetry.
        </p>
      </div>
    );
  }

  const complexityData = Object.entries(analytics.complexity_breakdown).map(([name, value]) => ({
    name: name.toUpperCase(),
    value,
  }));

  const providerData = Object.entries(analytics.provider_distribution).map(([name, count]) => ({
    name: name.toUpperCase(),
    requests: count,
  }));

  const latencyData = Object.entries(analytics.latency_by_model).map(([name, avgMs]) => ({
    name: name.length > 15 ? name.substring(0, 15) + '...' : name,
    latencyMs: Math.round(avgMs),
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="heading-section text-[var(--text-primary)] flex items-center gap-2">
          <Activity className="w-5 h-5 text-[var(--accent-primary)]" />
          Router Telemetry & Cost Observatory
        </h2>
        <p className="text-[12.5px] text-[var(--text-secondary)] mt-1">
          Live performance benchmarks, free-tier savings, and task distribution across all connected models.
        </p>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-[var(--text-secondary)] text-[12px] font-medium">
            <span>Total Tasks</span>
            <Activity className="w-4 h-4 text-[var(--accent-primary)]" />
          </div>
          <div className="text-2xl font-bold text-[var(--text-primary)]">
            {analytics.total_requests}
          </div>
          <span className="text-[11px] text-[var(--text-tertiary)]">Total prompts routed</span>
        </div>

        <div className="p-4 rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-[var(--text-secondary)] text-[12px] font-medium">
            <span>Direct Cost Saved</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-500">
            ${analytics.total_estimated_cost_saved.toFixed(4)}
          </div>
          <span className="text-[11px] text-[var(--text-tertiary)]">Vs commercial baseline</span>
        </div>

        <div className="p-4 rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-[var(--text-secondary)] text-[12px] font-medium">
            <span>Avg Latency</span>
            <Clock className="w-4 h-4 text-[var(--accent-primary)]" />
          </div>
          <div className="text-2xl font-bold text-[var(--text-primary)]">
            {Math.round(analytics.average_latency_ms)} ms
          </div>
          <span className="text-[11px] text-[var(--text-tertiary)]">Round-trip inference</span>
        </div>

        <div className="p-4 rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-[var(--text-secondary)] text-[12px] font-medium">
            <span>Failover Rate</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-500">
            {analytics.fallback_rate_pct}%
          </div>
          <span className="text-[11px] text-[var(--text-tertiary)]">Quota / outage recovery</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Complexity Distribution */}
        <div className="p-5 rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] shadow-subtle space-y-3">
          <h3 className="text-[12px] font-semibold text-[var(--text-primary)] flex items-center gap-2 uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Task Complexity Breakdown
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={complexityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={6}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {complexityData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COMPLEXITY_COLORS[index % COMPLEXITY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface-primary)',
                    borderColor: 'var(--border-default)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Provider Usage */}
        <div className="p-5 rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] shadow-subtle space-y-3">
          <h3 className="text-[12px] font-semibold text-[var(--text-primary)] flex items-center gap-2 uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Provider Request Volume
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="name" stroke="var(--text-tertiary)" fontSize={11} />
                <YAxis stroke="var(--text-tertiary)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface-primary)',
                    borderColor: 'var(--border-default)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="requests" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latency by Model */}
        <div className="p-5 rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] shadow-subtle space-y-3 lg:col-span-2">
          <h3 className="text-[12px] font-semibold text-[var(--text-primary)] flex items-center gap-2 uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            Average Execution Latency by Model (ms)
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="name" stroke="var(--text-tertiary)" fontSize={11} />
                <YAxis stroke="var(--text-tertiary)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface-primary)',
                    borderColor: 'var(--border-default)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="latencyMs" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
