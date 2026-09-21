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
import { Activity, DollarSign, Clock, AlertTriangle, Layers, TrendingUp, Sparkles } from 'lucide-react';

interface AnalyticsDashboardProps {
  analytics: AnalyticsOverview | null;
}

const COMPLEXITY_COLORS = ['#10b981', '#f59e0b', '#8b5cf6'];

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ analytics }) => {
  if (!analytics || analytics.total_requests === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[#161622] border border-[#252535] flex items-center justify-center mx-auto text-zinc-500">
          <Activity className="w-6 h-6 animate-pulse" />
        </div>
        <h3 className="text-sm font-semibold text-white">No Telemetry Recorded Yet</h3>
        <p className="text-xs text-zinc-400 max-w-sm mx-auto">
          Execute tasks in the Router Canvas to start accumulating live latency curves, complexity metrics, and cost savings telemetry.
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
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-400" />
          Router Telemetry & Cost Observatory
        </h2>
        <p className="text-xs text-zinc-400">
          Live performance benchmarks, free-tier savings, and task distribution across all connected models.
        </p>
      </div>

      {/* KPI Stat Cards (Claude / OpenAI Platform style) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#12121a] border border-[#222230] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Total Tasks</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">{analytics.total_requests}</div>
          <span className="text-[10px] text-zinc-500">Total prompts routed</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#12121a] border border-[#222230] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Direct Cost Saved</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">
            ${analytics.total_estimated_cost_saved.toFixed(4)}
          </div>
          <span className="text-[10px] text-zinc-500">Vs commercial baseline</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#12121a] border border-[#222230] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Avg Response Latency</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400">
            {Math.round(analytics.average_latency_ms)} ms
          </div>
          <span className="text-[10px] text-zinc-500">Round-trip inference</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#12121a] border border-[#222230] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Failover Rate</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">
            {analytics.fallback_rate_pct}%
          </div>
          <span className="text-[10px] text-zinc-500">Quota / outage recovery</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Complexity Distribution */}
        <div className="p-5 rounded-2xl bg-[#12121a] border border-[#222230] shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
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
                  {complexityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COMPLEXITY_COLORS[index % COMPLEXITY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#14141d', borderColor: '#2b2b3b', borderRadius: '0.75rem' }}
                  itemStyle={{ color: '#f4f4f5' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Provider Usage */}
        <div className="p-5 rounded-2xl bg-[#12121a] border border-[#222230] shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
            Provider Request Volume
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f2e" />
                <XAxis dataKey="name" stroke="#525266" fontSize={10} />
                <YAxis stroke="#525266" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#14141d', borderColor: '#2b2b3b', borderRadius: '0.75rem' }}
                  itemStyle={{ color: '#38bdf8' }}
                />
                <Bar dataKey="requests" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latency by Model */}
        <div className="p-5 rounded-2xl bg-[#12121a] border border-[#222230] shadow-sm space-y-3 lg:col-span-2">
          <h3 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Average Execution Latency by Model (ms)
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f2e" />
                <XAxis dataKey="name" stroke="#525266" fontSize={10} />
                <YAxis stroke="#525266" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#14141d', borderColor: '#2b2b3b', borderRadius: '0.75rem' }}
                  itemStyle={{ color: '#fbbf24' }}
                />
                <Bar dataKey="latencyMs" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
