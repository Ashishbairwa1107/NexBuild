import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Copy, Trash2, Search, Download, Sparkles, Edit3 } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, Modal, PageHeader, Skeleton } from '../components/ui';
import type { GeneratedPrompt } from '../types';

export function SavedPromptsPage() {
  const toast = useToast();
  const [prompts, setPrompts] = useState<GeneratedPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [editItem, setEditItem] = useState<GeneratedPrompt | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GeneratedPrompt | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      const res = await api.get<{ prompts: GeneratedPrompt[] }>(`/prompts/saved${qs}`);
      setPrompts(res.prompts);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const copyPrompt = async (content: string) => {
    await navigator.clipboard.writeText(content);
    toast.success('Copied to clipboard.');
  };

  const exportPrompt = (p: GeneratedPrompt) => {
    const blob = new Blob([p.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(p.title || 'prompt').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveEdit = async () => {
    if (!editItem?._id) return;
    await api.patch(`/prompts/saved/${editItem._id}`, {
      title: editItem.title,
      content: editItem.content,
    });
    toast.success('Saved prompt updated.');
    setEditItem(null);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await api.delete(`/prompts/saved/${deleteTarget._id}`);
    toast.success('Prompt deleted.');
    setDeleteTarget(null);
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saved Prompts"
        subtitle="Your reusable library of tool-specific engineering prompts."
        actions={
          <Link to="/app/prompts">
            <Button><Sparkles className="w-4 h-4" /> Open Prompt Studio</Button>
          </Link>
        }
      />

      <Card className="p-3.5 flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search saved prompts..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-brand-500"
          />
        </div>
        <Button variant="secondary" size="sm" onClick={load}>Search</Button>
      </Card>

      {loading ? (
        <Skeleton className="h-48" />
      ) : prompts.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="w-6 h-6" />}
          title="No saved prompts yet"
          description="Generate a tailored prompt in Prompt Studio and click Save to keep it here."
          action={<Link to="/app/prompts"><Button>Generate First Prompt</Button></Link>}
        />
      ) : (
        <div className="space-y-3">
          {prompts.map((p) => (
            <Card key={p._id} className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{p.title}</div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="blue">{p.toolName}</Badge>
                    <Badge tone="violet" className="capitalize">{p.variant}</Badge>
                    <Badge tone={p.qualityScore >= 80 ? 'emerald' : 'slate'}>Score: {p.qualityScore}/100</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button size="sm" variant="secondary" onClick={() => copyPrompt(p.content)}><Copy className="w-3.5 h-3.5" /> Copy</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditItem(p)}><Edit3 className="w-3.5 h-3.5" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => exportPrompt(p)}><Download className="w-3.5 h-3.5" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(p)}><Trash2 className="w-3.5 h-3.5 text-rose-500" /></Button>
                </div>
              </div>
              <pre className="text-[11px] font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3 max-h-40 overflow-y-auto whitespace-pre-wrap">
                {p.content}
              </pre>
            </Card>
          ))}
        </div>
      )}

      <Modal open={Boolean(editItem)} onClose={() => setEditItem(null)} title="Edit Saved Prompt" size="lg">
        {editItem && (
          <div className="space-y-4">
            <Input label="Title" value={editItem.title || ''} onChange={(e) => setEditItem({ ...editItem, title: e.target.value })} />
            <textarea
              rows={14}
              value={editItem.content}
              onChange={(e) => setEditItem({ ...editItem, content: e.target.value })}
              className="w-full p-3 text-xs font-mono rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-300 dark:border-slate-700"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditItem(null)}>Cancel</Button>
              <Button onClick={saveEdit}>Save Changes</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Saved Prompt"
        message={`Remove "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
