import React, { useEffect, useState } from 'react';
import { Shield, Users, Wrench, FileCode2, Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, Input, Modal, PageHeader, Select, Skeleton, Textarea } from '../components/ui';
import type { AITool } from '../types';

export function AdminDashboardPage() {
  const toast = useToast();
  const [tab, setTab] = useState<'overview' | 'users' | 'tools' | 'templates'>('overview');
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [tools, setTools] = useState<AITool[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [toolModal, setToolModal] = useState(false);
  const [newTool, setNewTool] = useState({ name: '', category: 'AI Coding Assistants', description: '', officialWebsite: '', vendor: '', tagline: '' });

  const [tplModal, setTplModal] = useState(false);
  const [newTpl, setNewTpl] = useState({ toolSlug: 'cursor', toolName: 'Cursor', title: '', templateBody: '', description: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, uRes, tRes, tplRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/tools'),
        api.get('/admin/templates'),
      ]);
      setStats(sRes.stats);
      setLogs(sRes.recentLogs || []);
      setUsers(uRes.users || []);
      setTools(tRes.tools || []);
      setTemplates(tplRes.templates || []);
    } catch (err: any) {
      toast.error(err.message || 'Admin access required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleUserActive = async (u: any) => {
    await api.patch(`/admin/users/${u._id}`, { isActive: !u.isActive });
    toast.success(`User ${u.isActive ? 'deactivated' : 'reactivated'}.`);
    load();
  };

  const toggleUserRole = async (u: any) => {
    const next = u.role === 'admin' ? 'user' : 'admin';
    await api.patch(`/admin/users/${u._id}`, { role: next });
    toast.success(`Updated role to ${next}.`);
    load();
  };

  const submitTool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/tools', {
        ...newTool,
        iconLetter: newTool.name.slice(0, 2).toUpperCase(),
        domains: ['web-development'],
        strengths: ['Configured by administrator'],
        limitations: ['Verify latest docs on vendor site'],
      });
      toast.success('AI tool saved to registry.');
      setToolModal(false);
      setNewTool({ name: '', category: 'AI Coding Assistants', description: '', officialWebsite: '', vendor: '', tagline: '' });
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const submitTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/templates', newTpl);
      toast.success('Prompt template saved.');
      setTplModal(false);
      setNewTpl({ toolSlug: 'cursor', toolName: 'Cursor', title: '', templateBody: '', description: '' });
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading) return <Skeleton className="h-96" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Manage platform users, AI tool registry entries, prompt templates, and audit logs (role-protected server-side)."
        badge={<Badge tone="violet"><Shield className="w-3 h-3" /> Administrator</Badge>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {[
          { label: 'Users', val: stats?.users },
          { label: 'Projects', val: stats?.projects },
          { label: 'AI Tools', val: stats?.tools },
          { label: 'Domains', val: stats?.domains },
          { label: 'Templates', val: stats?.templates },
          { label: 'Saved Prompts', val: stats?.prompts },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <div className="text-[11px] text-muted">{s.label}</div>
            <div className="text-2xl font-bold mt-1">{s.val ?? 0}</div>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
        {[
          { k: 'overview', label: 'Activity Logs', icon: Shield },
          { k: 'users', label: 'Users', icon: Users },
          { k: 'tools', label: 'AI Tools Registry', icon: Wrench },
          { k: 'templates', label: 'Prompt Templates', icon: FileCode2 },
        ].map(({ k, label, icon: Icon }) => (
          <button
            key={k}
            onClick={() => setTab(k as any)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition ${
              tab === k ? 'bg-violet-600 text-white' : 'text-muted hover:bg-slate-100 dark:hover:bg-navy-850'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <Card className="space-y-3">
          <h2 className="text-sm font-semibold">Recent Platform Activity</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {logs.map((l) => (
              <div key={l._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-medium">{l.userId?.email || 'User'}:</span>{' '}
                  <span className="text-muted">{l.summary}</span>
                </div>
                <span className="text-[10px] text-muted shrink-0">{new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'users' && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-muted">
              <tr>
                <th className="p-3.5">Name</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-3.5 font-medium">{u.name}</td>
                  <td className="p-3.5 text-muted">{u.email}</td>
                  <td className="p-3.5"><Badge tone={u.role === 'admin' ? 'violet' : 'slate'}>{u.role}</Badge></td>
                  <td className="p-3.5"><Badge tone={u.isActive ? 'emerald' : 'rose'}>{u.isActive ? 'Active' : 'Disabled'}</Badge></td>
                  <td className="p-3.5 text-right space-x-1.5">
                    <Button size="sm" variant="secondary" onClick={() => toggleUserRole(u)}>Toggle Role</Button>
                    <Button size="sm" variant="ghost" onClick={() => toggleUserActive(u)}>{u.isActive ? 'Disable' : 'Enable'}</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'tools' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setToolModal(true)}><Plus className="w-3.5 h-3.5" /> Add AI Tool</Button>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {tools.map((t) => (
              <Card key={t.slug} className="p-4 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{t.name}</div>
                  <div className="text-[11px] text-muted">{t.category}</div>
                </div>
                {t._id && (
                  <button
                    onClick={async () => { await api.delete(`/admin/tools/${t._id}`); toast.success('Removed.'); load(); }}
                    className="text-rose-500 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setTplModal(true)}><Plus className="w-3.5 h-3.5" /> Add Prompt Template</Button>
          </div>
          <div className="space-y-2.5">
            {templates.map((tpl) => (
              <Card key={tpl._id} className="p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{tpl.title}</span>
                    <Badge tone="blue">{tpl.toolName}</Badge>
                    <Badge tone="slate">{tpl.status}</Badge>
                  </div>
                  <p className="text-xs text-muted">{tpl.description || tpl.templateBody}</p>
                </div>
                <button
                  onClick={async () => { await api.delete(`/admin/templates/${tpl._id}`); toast.success('Deleted.'); load(); }}
                  className="text-rose-500 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Modal open={toolModal} onClose={() => setToolModal(false)} title="Add AI Tool to Registry">
        <form onSubmit={submitTool} className="space-y-3">
          <Input label="Tool Name *" value={newTool.name} onChange={(e) => setNewTool({ ...newTool, name: e.target.value })} required />
          <Select label="Category *" value={newTool.category} onChange={(e) => setNewTool({ ...newTool, category: e.target.value })}>
            <option>AI Coding Assistants</option>
            <option>AI Website Builders</option>
            <option>AI Application Builders</option>
            <option>AI Research Tools</option>
            <option>AI/ML Development Tools</option>
            <option>AI Design Tools</option>
            <option>AI Automation Tools</option>
            <option>Blockchain Development Tools</option>
            <option>Mobile Development Tools</option>
            <option>Hardware and Engineering Tools</option>
          </Select>
          <Input label="Vendor" value={newTool.vendor} onChange={(e) => setNewTool({ ...newTool, vendor: e.target.value })} />
          <Input label="Official Website *" type="url" value={newTool.officialWebsite} onChange={(e) => setNewTool({ ...newTool, officialWebsite: e.target.value })} placeholder="https://..." required />
          <Textarea label="Description *" rows={3} value={newTool.description} onChange={(e) => setNewTool({ ...newTool, description: e.target.value })} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setToolModal(false)}>Cancel</Button>
            <Button type="submit">Save Tool</Button>
          </div>
        </form>
      </Modal>

      <Modal open={tplModal} onClose={() => setTplModal(false)} title="Add Prompt Template">
        <form onSubmit={submitTemplate} className="space-y-3">
          <Input label="Tool Slug *" value={newTpl.toolSlug} onChange={(e) => setNewTpl({ ...newTpl, toolSlug: e.target.value })} required />
          <Input label="Tool Name *" value={newTpl.toolName} onChange={(e) => setNewTpl({ ...newTpl, toolName: e.target.value })} required />
          <Input label="Template Title *" value={newTpl.title} onChange={(e) => setNewTpl({ ...newTpl, title: e.target.value })} required />
          <Textarea label="Template Structure / Body *" rows={4} value={newTpl.templateBody} onChange={(e) => setNewTpl({ ...newTpl, templateBody: e.target.value })} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setTplModal(false)}>Cancel</Button>
            <Button type="submit">Save Template</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
