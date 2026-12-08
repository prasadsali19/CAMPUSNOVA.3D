import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  FileText,
  Flame,
  Image as ImageIcon,
  LayoutDashboard,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCampus } from '../context/CampusContext';
import {
  CampusIssue,
  ISSUE_CATEGORIES,
  ISSUE_SEVERITIES,
  ISSUE_STATUSES,
  IssueStatus,
  SEVERITY_COLORS,
  STATUS_COLORS,
} from '../types/campus';

const CATEGORY_PALETTE = [
  '#38bdf8',
  '#f97316',
  '#22c55e',
  '#a78bfa',
  '#ef4444',
  '#eab308',
  '#ec4899',
  '#64748b',
];

const CHART_TOOLTIP_PROPS = {
  contentStyle: {
    backgroundColor: '#0f172a',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '12px',
    fontSize: '12px',
    color: '#fef3c7',
  },
  itemStyle: { color: '#fef3c7' },
  labelStyle: { color: '#fef3c7', fontWeight: 600 },
};

export const AdminDashboardPage: React.FC = () => {
  const {
    issues,
    analytics,
    storageMode,
    updateIssueStatus,
    deleteIssue,
    resetDemoData,
  } = useCampus();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'overview' | 'reports'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [previewIssue, setPreviewIssue] = useState<CampusIssue | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (severityFilter !== 'All' && item.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.locationName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.reporterName.toLowerCase().includes(q)
      );
    });
  }, [issues, searchQuery, statusFilter, categoryFilter, severityFilter]);

  return (
    <div className="min-h-screen bg-[#060a11] text-slate-100 flex">
      {/* Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/10 bg-[#090f1b] p-5 justify-between shrink-0">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-cyanGlow">
              <MapPin className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="font-display font-bold text-lg text-white leading-none">
                FindIt <span className="text-cyan-400">Campus</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Admin Console</div>
            </div>
          </Link>

          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                activeTab === 'overview'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Analytics Overview
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                activeTab === 'reports'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-3">
                <FileText className="w-4 h-4" />
                All Reports
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-xs text-slate-300">
                {issues.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/?explore=1&heatmap=1')}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-orange-300 hover:bg-orange-500/10 transition"
            >
              <Flame className="w-4 h-4 text-orange-400" />
              3D Issue Heatmap
            </button>

            <Link
              to="/?explore=1"
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition"
            >
              <ExternalLink className="w-4 h-4" />
              3D Campus View
            </Link>
          </nav>
        </div>

        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-white/10 text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-200">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              {storageMode === 'supabase' ? 'Supabase Connected' : 'Local Demo Persistence'}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {storageMode === 'supabase'
                ? 'Synced live with PostgreSQL & Storage.'
                : 'Changes persist in browser storage. Add .env keys for Supabase.'}
            </p>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Seed Dataset
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070c16]/85 backdrop-blur-xl px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-white">
              Campus Analytics Dashboard
            </h1>
            <p className="text-xs text-slate-400">
              Dr. D. Y. Patil College of Engineering, Pune (Varale) • Maintenance Command
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Mobile view switcher */}
            <div className="flex lg:hidden rounded-xl bg-slate-900 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`px-3 py-1 rounded-lg text-xs font-medium ${
                  activeTab === 'overview' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                Analytics
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reports')}
                className={`px-3 py-1 rounded-lg text-xs font-medium ${
                  activeTab === 'reports' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                Reports ({issues.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate('/?explore=1&heatmap=1')}
              className="px-3.5 py-2 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-400/35 text-orange-300 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Flame className="w-3.5 h-3.5" />
              3D Heatmap
            </button>

            <Link
              to="/?explore=1"
              className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition"
            >
              Explore 3D →
            </Link>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-white/10 text-xs text-slate-200">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Admin
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* 6 KPI Stat Cards */}
          <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span>Total Reports</span>
                <BarChart3 className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="font-display font-bold text-2xl text-white mt-2">
                {analytics.total}
              </div>
              <div className="text-[11px] text-cyan-300 mt-1">All campus zones</div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span>Pending</span>
                <Clock className="w-4 h-4 text-orange-400" />
              </div>
              <div className="font-display font-bold text-2xl text-orange-300 mt-2">
                {analytics.pending}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Awaiting triage</div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span>Resolved</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-display font-bold text-2xl text-emerald-400 mt-2">
                {analytics.resolved}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Verified fixed</div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span>Critical Active</span>
                <AlertTriangle className="w-4 h-4 text-red-400" />
              </div>
              <div className="font-display font-bold text-2xl text-red-400 mt-2">
                {analytics.critical}
              </div>
              <div className="text-[11px] text-red-300/80 mt-1">High priority</div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span>Resolution Rate</span>
                <TrendingUp className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="font-display font-bold text-2xl text-white mt-2">
                {analytics.resolutionRate}%
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                  style={{ width: `${analytics.resolutionRate}%` }}
                />
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span>Top Hotspot</span>
                <Flame className="w-4 h-4 text-orange-400" />
              </div>
              <div className="font-display font-bold text-sm text-white mt-2 truncate">
                {analytics.mostReportedLocation.name}
              </div>
              <div className="text-[11px] text-orange-300 mt-1">
                {analytics.mostReportedLocation.count} reports logged
              </div>
            </div>
          </section>

          {/* Charts Grid (Overview Tab or Desktop Top Section) */}
          {activeTab === 'overview' && (
            <>
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* 1. Reports by Category (Donut) */}
                <div className="lg:col-span-4 glass-panel rounded-2xl p-5">
                  <h2 className="font-display font-semibold text-sm text-white mb-4">
                    Reports by Category
                  </h2>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.byCategory}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {analytics.byCategory.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip {...CHART_TOOLTIP_PROPS} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 mt-2">
                    {analytics.byCategory.slice(0, 6).map((c, idx) => (
                      <div key={c.name} className="flex items-center justify-between text-[11px] text-slate-300">
                        <span className="flex items-center gap-1.5 truncate">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length] }}
                          />
                          <span className="truncate">{c.name}</span>
                        </span>
                        <span className="font-mono text-slate-400">{c.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Daily Report Trends (Area Chart) */}
                <div className="lg:col-span-4 glass-panel rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-semibold text-sm text-white">
                      Daily Report Trends
                    </h2>
                    <Activity className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.dailyTrends}>
                        <defs>
                          <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                        <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                        <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                        <Tooltip {...CHART_TOOLTIP_PROPS} />
                        <Area
                          type="monotone"
                          dataKey="reports"
                          stroke="#22d3ee"
                          strokeWidth={2.5}
                          fill="url(#trendGrad)"
                          name="New Reports"
                        />
                        <Area
                          type="monotone"
                          dataKey="resolved"
                          stroke="#22c55e"
                          strokeWidth={2}
                          fillOpacity={0}
                          name="Resolved"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 3. Reports by Campus Location (Horizontal Bars) */}
                <div className="lg:col-span-4 glass-panel rounded-2xl p-5">
                  <h2 className="font-display font-semibold text-sm text-white mb-4">
                    Reports by Campus Location
                  </h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analytics.byLocation.slice(0, 6)}
                        layout="vertical"
                        margin={{ left: 10, right: 16 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                        <XAxis type="number" stroke="#64748b" fontSize={11} allowDecimals={false} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          stroke="#cbd5e1"
                          fontSize={10}
                          width={110}
                          tickFormatter={(v: string) =>
                            v.length > 16 ? `${v.slice(0, 15)}…` : v
                          }
                        />
                        <Tooltip {...CHART_TOOLTIP_PROPS} />
                        <Bar dataKey="count" fill="#38bdf8" radius={[0, 6, 6, 0]} name="Reports" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>

              {/* Second Row: Reports by Severity & Resolved vs Pending */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="glass-panel rounded-2xl p-5">
                  <h2 className="font-display font-semibold text-sm text-white mb-4">
                    Reports by Severity
                  </h2>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.bySeverity}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                        <Tooltip {...CHART_TOOLTIP_PROPS} />
                        <Bar dataKey="count" radius={[8, 8, 0, 0]} name="Issues">
                          {analytics.bySeverity.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={SEVERITY_COLORS[entry.name]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-panel rounded-2xl p-5">
                  <h2 className="font-display font-semibold text-sm text-white mb-4">
                    Resolved vs Pending Status Breakdown
                  </h2>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.resolvedVsPending}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                        <Tooltip {...CHART_TOOLTIP_PROPS} />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]} name="Count">
                          {analytics.resolvedVsPending.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={STATUS_COLORS[entry.name as IssueStatus] || '#38bdf8'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* Issue Reports Management Table */}
          <section className="glass-panel rounded-2xl p-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  Submitted Campus Issues ({filteredIssues.length})
                </h2>
                <p className="text-xs text-slate-400">
                  Review evidence, update workflow status, resolve, or inspect in 3D Heatmap.
                </p>
              </div>

              {/* Search & Filters */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, ID, location..."
                    className="pl-8 pr-3 py-2 rounded-xl bg-slate-900/90 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 w-48 sm:w-56"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900/90 border border-white/15 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="All">All Statuses</option>
                  {ISSUE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900/90 border border-white/15 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="All">All Severities</option>
                  {ISSUE_SEVERITIES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900/90 border border-white/15 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="All">All Categories</option>
                  {ISSUE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-3">Issue</th>
                    <th className="py-3 px-3">Location</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Severity</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Image</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {filteredIssues.map((issue) => (
                    <tr key={issue.id} className="hover:bg-white/[0.03] transition">
                      <td className="py-3.5 px-3 max-w-xs">
                        <div className="font-semibold text-white">{issue.title}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                          {issue.description}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                          {issue.id} • {issue.reporterName}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-300 whitespace-nowrap">
                        {issue.locationName}
                      </td>
                      <td className="py-3.5 px-3 text-slate-300 whitespace-nowrap">
                        {issue.category}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-950"
                          style={{ backgroundColor: SEVERITY_COLORS[issue.severity] }}
                        >
                          {issue.severity}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <select
                          value={issue.status}
                          onChange={(e) =>
                            updateIssueStatus(issue.id, e.target.value as IssueStatus)
                          }
                          style={{ color: STATUS_COLORS[issue.status] }}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-xs font-semibold focus:outline-none focus:border-cyan-400"
                        >
                          {ISSUE_STATUSES.map((s) => (
                            <option key={s} value={s} className="text-slate-100">
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {issue.imageUrl ? (
                          <button
                            type="button"
                            onClick={() => setPreviewIssue(issue)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 hover:bg-cyan-500/25 text-[11px]"
                          >
                            <ImageIcon className="w-3 h-3" /> View
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500">No photo</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {issue.status !== 'Resolved' && (
                            <button
                              type="button"
                              onClick={() => updateIssueStatus(issue.id, 'Resolved')}
                              title="Mark as Resolved"
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/30 text-[11px] font-medium"
                            >
                              Resolve
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/?explore=1&heatmap=1&focusBuilding=${issue.buildingId}`)
                            }
                            title="View in 3D Heatmap"
                            className="p-1.5 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 text-orange-300 border border-orange-400/30"
                          >
                            <Flame className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteId === issue.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                deleteIssue(issue.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 rounded-lg bg-red-500 text-white text-[11px] font-semibold"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(issue.id)}
                              title="Delete inappropriate report"
                              className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-400/30"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredIssues.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500 text-sm">
                        No reports match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* Image Lightbox Modal */}
      {previewIssue && previewIssue.imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewIssue(null)}
        >
          <div
            className="glass-panel-bright max-w-xl w-full rounded-3xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <h3 className="font-display font-bold text-sm text-white">
                  {previewIssue.title}
                </h3>
                <p className="text-[11px] text-slate-400">{previewIssue.locationName}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewIssue(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewIssue.imageUrl}
              alt={previewIssue.title}
              className="w-full max-h-[70vh] object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};
