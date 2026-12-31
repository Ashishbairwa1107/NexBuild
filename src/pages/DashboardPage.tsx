import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Activity,
  CheckCircle2,
  Bookmark,
  PlusCircle,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge, Button, Card, EmptyState, ModeBadge, PageHeader, Skeleton } from '../components/ui';
import type { AITool, Project } from '../types';

interface OverviewData {
  stats: {
    totalProjects: number;
    inProgressProjects: number;
    completedProjects: number;
    planningProjects: number;
    savedPrompts: number;
    unreadNotifications: number;
  };
  recentProjects: Project[];
  recentActivities: Array<{ _id: string; summary: string; createdAt: string; action: string }>;
  recommendedTools: AITool[];
  domainBreakdown: Array<{ domain: string; count: number }>;
  aiStatus: { provider: string; mode: string; label: string };
}

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [quickIdea, setQuickIdea] = useState('');

  useEffect(() => {
    api
      .get<OverviewData>('/dashboard/overview')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const stats = data?.stats || {
    totalProjects: 0,
    inProgressProjects: 0,
    completedProjects: 0,
    planningProjects: 0,
    savedPrompts: 0,
    unreadNotifications: 0,
  };

  const statCards = [
    { label: 'Total Projects', value: stats.totalProjects, icon: FolderKanban, to: '/app/projects', tone: 'text-blue-500 bg-blue-500/10' },
    { label: 'In Progress', value: stats.inProgressProjects, icon: Activity, to: '/app/projects?status=in_progress', tone: 'text-violet-500 bg-violet-500/10' },
    { label: 'Completed', value: stats.completedProjects, icon: CheckCircle2, to: '/app/projects?status=completed', tone: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Saved Prompts', value: stats.savedPrompts, icon: Bookmark, to: '/app/saved-prompts', tone: 'text-cyan-500 bg-cyan-500/10' },
  ];

  const handleQuickCreate = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(quickIdea.trim() ? `/app/builder?idea=${encodeURIComponent(quickIdea.trim())}` : '/app/builder');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Builder'}`}
        subtitle="Track your active projects, launch AI analysis, and generate tool-specific development prompts."
        badge={<ModeBadge mode={data?.aiStatus?.mode} />}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/app/idea-validation">
              <Button variant="secondary">
                <Sparkles className="w-4 h-4" /> Validate Idea
              </Button>
            </Link>
            <Link to="/app/builder">
              <Button>
                <PlusCircle className="w-4 h-4" /> Create Project
              </Button>
            </Link>
          </div>
        }
      />

      {/* Quick Create Bar */}
      <Card className="p-4">
        <form onSubmit={handleQuickCreate} className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex items-center gap-2 text-brand-500 shrink-0 px-1">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-semibold">Quick Start</span>
          </div>
          <input
            value={quickIdea}
            onChange={(e) => setQuickIdea(e.target.value)}
            placeholder="Describe a new project idea to analyze instantly..."
            className="flex-1 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-500"
          />
          <Button type="submit" size="sm">
            Analyze Idea <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </form>
      </Card>

      {/* Interactive Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, to, tone }) => (
          <Link key={label} to={to}>
            <Card hover className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-muted">{label}</div>
                <div className="text-2xl font-bold mt-1">{value}</div>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recently Accessed Projects</h2>
            <Link to="/app/projects" className="text-xs text-brand-500 hover:underline">View all</Link>
          </div>

          {!data?.recentProjects?.length ? (
            <EmptyState
              icon={<FolderKanban className="w-6 h-6" />}
              title="No projects yet"
              description="Describe an idea in the AI Project Builder to get clarity scoring, tool recommendations, architecture, and prompts."
              action={<Link to="/app/builder"><Button>Create Your First Project</Button></Link>}
            />
          ) : (
            <div className="space-y-3">
              {data.recentProjects.map((p) => (
                <Link key={p._id} to={`/app/projects/${p._id}`}>
                  <Card hover className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm truncate">{p.name}</span>
                        <Badge tone="blue" className="capitalize">{p.primaryDomain.replace(/-/g, ' ')}</Badge>
                        {p.secondaryDomains?.length > 0 && (
                          <Badge tone="violet">+{p.secondaryDomains.length} hybrid</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted line-clamp-1">{p.description}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-semibold">{p.clarityScore}/100</div>
                        <div className="text-[10px] text-muted capitalize">{p.status.replace(/_/g, ' ')}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted" />
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          {/* Domain Distribution Chart */}
          {data?.domainBreakdown && data.domainBreakdown.length > 0 && (
            <Card>
              <h3 className="text-sm font-semibold mb-4">Projects by Primary Domain</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.domainBreakdown}>
                    <XAxis dataKey="domain" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0b1120',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Activity + Recommended Tools */}
        <div className="space-y-6">
          <Card className="space-y-3">
            <h2 className="text-sm font-semibold">Recent Activity</h2>
            {!data?.recentActivities?.length ? (
              <p className="text-xs text-muted">Activity will appear here as you create projects and prompts.</p>
            ) : (
              <div className="space-y-3">
                {data.recentActivities.map((act) => (
                  <div key={act._id} className="flex items-start gap-2.5 text-xs">
                    <Clock className="w-3.5 h-3.5 text-brand-500 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-slate-700 dark:text-slate-300 leading-snug">{act.summary}</p>
                      <span className="text-[10px] text-muted">{new Date(act.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recommended AI Tools</h2>
              <Link to="/tools" className="text-xs text-brand-500 hover:underline">Explore</Link>
            </div>
            <div className="space-y-2.5">
              {(data?.recommendedTools || []).slice(0, 5).map((tool) => (
                <Link
                  key={tool.slug}
                  to={`/tools/${tool.slug}`}
                  className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-850 transition"
                >
                  <div
                    className="w-8 h-8 rounded-lg text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: tool.accentColor || '#3b82f6' }}
                  >
                    {tool.iconLetter || tool.name[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium truncate">{tool.name}</div>
                    <div className="text-[11px] text-muted truncate">{tool.category}</div>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
