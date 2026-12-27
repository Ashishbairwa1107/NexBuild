import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle, Search, Trash2, Archive, FolderKanban, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, ConfirmDialog, EmptyState, PageHeader, Select, Skeleton } from '../components/ui';
import type { Project, TechnologyDomain } from '../types';

export function MyProjectsPage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [domains, setDomains] = useState<TechnologyDomain[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(params.get('status') || 'all');
  const [domain, setDomain] = useState('all');
  const [sort, setSort] = useState('updatedAt');
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status, domain, sort });
      if (q.trim()) qs.set('q', q.trim());
      const data = await api.get<{ projects: Project[] }>(`/projects?${qs.toString()}`);
      setProjects(data.projects);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get<{ domains: TechnologyDomain[] }>('/domains').then((d) => setDomains(d.domains));
  }, []);

  useEffect(() => {
    load();
  }, [status, domain, sort]);

  const handleArchive = async (p: Project) => {
    const next = p.status === 'archived' ? 'planning' : 'archived';
    await api.patch(`/projects/${p._id}`, { status: next });
    toast.success(next === 'archived' ? 'Project archived.' : 'Project restored.');
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/projects/${deleteTarget._id}`);
      toast.success('Project deleted.');
      setDeleteTarget(null);
      load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const statusTone = (s: string) =>
    s === 'completed' ? 'emerald' : s === 'in_progress' ? 'blue' : s === 'archived' ? 'slate' : 'amber';

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Projects"
        subtitle="Manage your project workspaces, track progress stages, and open intelligence modules."
        actions={
          <Link to="/app/builder">
            <Button><PlusCircle className="w-4 h-4" /> New Project</Button>
          </Link>
        }
      />

      <Card className="p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search projects by name or description..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-brand-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setParams(e.target.value === 'all' ? {} : { status: e.target.value }); }}>
            <option value="all">All Statuses</option>
            <option value="planning">Planning</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </Select>
          <Select value={domain} onChange={(e) => setDomain(e.target.value)}>
            <option value="all">All Domains</option>
            {domains.map((d) => <option key={d.slug} value={d.slug}>{d.shortName}</option>)}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="updatedAt">Recently Updated</option>
            <option value="clarityScore">Highest Clarity</option>
            <option value="name">Name (A–Z)</option>
          </Select>
          <Button variant="secondary" size="sm" onClick={load}>Apply</Button>
        </div>
      </Card>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-6 h-6" />}
          title="No matching projects"
          description="Create a new project or adjust your filters to see saved workspaces."
          action={<Link to="/app/builder"><Button>Create Project</Button></Link>}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <Card key={p._id} className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link to={`/app/projects/${p._id}`} className="font-semibold text-base hover:text-brand-500 transition truncate block">
                    {p.name}
                  </Link>
                  <div className="flex items-center gap-1.5 flex-wrap mt-1">
                    <Badge tone={statusTone(p.status)} className="capitalize">{p.status.replace(/_/g, ' ')}</Badge>
                    <Badge tone="blue" className="capitalize">{p.primaryDomain.replace(/-/g, ' ')}</Badge>
                    {p.secondaryDomains?.length > 0 && <Badge tone="violet">+{p.secondaryDomains.length} hybrid</Badge>}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold">{p.clarityScore}/100</div>
                  <div className="text-[10px] text-muted">Clarity</div>
                </div>
              </div>

              <p className="text-xs text-muted line-clamp-2 leading-relaxed">{p.description}</p>

              <div className="pt-3 mt-auto border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => handleArchive(p)} title="Archive / Restore">
                    <Archive className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(p)} title="Delete project">
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Link to={`/app/projects/${p._id}/analysis`}>
                    <Button size="sm" variant="secondary">Analysis</Button>
                  </Link>
                  <Link to={`/app/projects/${p._id}`}>
                    <Button size="sm">Workspace <ArrowRight className="w-3.5 h-3.5" /></Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Permanently delete "${deleteTarget?.name}" along with its analysis, prompts, architecture, workflows, and documents?`}
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
