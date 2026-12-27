import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  Network,
  GitBranch,
  FileText,
  Send,
  Upload,
  Trash2,
  Plus,
  Clock,
  CheckCircle2,
  Bot,
  Calculator,
  StickyNote,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, ClarityGauge, Input, ModeBadge, PageHeader, Skeleton, Textarea } from '../components/ui';
import { MarkdownBlock } from '../components/common/MarkdownBlock';
import type { Project, ProjectRequirement } from '../types';

export function ProjectWorkspacePage() {
  const { id } = useParams();
  const toast = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [reqData, setReqData] = useState<ProjectRequirement | null>(null);
  const [counts, setCounts] = useState({ prompts: 0, docs: 0, workflows: 0 });
  const [tab, setTab] = useState<'overview' | 'assistant' | 'notes' | 'estimates'>('overview');
  const [loading, setLoading] = useState(true);

  // Assistant state
  const [msg, setMsg] = useState('');
  const [asking, setAsking] = useState(false);

  // Notes state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get(`/projects/${id}`);
      setProject(data.project);
      setReqData(data.requirement);
      setCounts(data.counts || { prompts: 0, docs: 0, workflows: 0 });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const toggleStage = async (key: string) => {
    if (!project) return;
    const order: Array<'pending' | 'in_progress' | 'completed'> = ['pending', 'in_progress', 'completed'];
    const nextStages = project.stages.map((s) => {
      if (s.key !== key) return s;
      const nextStatus = order[(order.indexOf(s.status) + 1) % order.length];
      return { ...s, status: nextStatus, updatedAt: new Date().toISOString() };
    });
    const completedAll = nextStages.every((s) => s.status === 'completed');
    const anyInProg = nextStages.some((s) => s.status === 'in_progress');
    const status = completedAll ? 'completed' : anyInProg ? 'in_progress' : 'planning';

    const res = await api.patch<{ project: Project }>(`/projects/${project._id}`, { stages: nextStages, status });
    setProject(res.project);
    toast.success('Development stage updated.');
  };

  const askAssistant = async (text = msg) => {
    if (!text.trim() || !project) return;
    setAsking(true);
    setMsg('');
    try {
      const res = await api.post(`/projects/${project._id}/assistant`, { message: text });
      setProject({ ...project, assistantHistory: res.history });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setAsking(false);
    }
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !noteTitle.trim() || !noteContent.trim()) return;
    const res = await api.post(`/projects/${project._id}/notes`, { title: noteTitle, content: noteContent });
    setProject({ ...project, notes: res.notes });
    setNoteTitle('');
    setNoteContent('');
    toast.success('Note added to project knowledge base.');
  };

  const deleteNote = async (noteId: string) => {
    if (!project) return;
    const res = await api.delete(`/projects/${project._id}/notes/${noteId}`);
    setProject({ ...project, notes: res.notes });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !project) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.upload(`/projects/${project._id}/attachments`, fd);
      setProject({ ...project, attachments: res.attachments });
      toast.success(`Uploaded ${file.name}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (loading) return <Skeleton className="h-96" />;
  if (!project) return <Card>Project not found.</Card>;

  const quickQuestions = [
    'What should I develop next?',
    'Why did you recommend this technology?',
    'Generate the backend prompt',
    'Explain this architecture',
    'Generate test cases',
  ];

  return (
    <div className="space-y-6">
      <Link to="/app/projects" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-brand-500">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to My Projects
      </Link>

      <PageHeader
        title={project.name}
        subtitle={project.description}
        badge={
          <div className="flex items-center gap-1.5">
            <Badge tone="blue" className="capitalize">{project.primaryDomain.replace(/-/g, ' ')}</Badge>
            <ModeBadge mode={project.generationMode} />
          </div>
        }
        actions={
          <Link to={`/app/projects/${project._id}/analysis`}>
            <Button variant="secondary" size="sm">Full Analysis</Button>
          </Link>
        }
      />

      {/* Quick Module Launchers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link to={`/app/prompts?project=${project._id}`}>
          <Card hover className="p-4 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-brand-500 shrink-0" />
            <div><div className="text-xs font-semibold">Prompt Studio</div><div className="text-[11px] text-muted">{counts.prompts} saved</div></div>
          </Card>
        </Link>
        <Link to={`/app/architecture?project=${project._id}`}>
          <Card hover className="p-4 flex items-center gap-3">
            <Network className="w-5 h-5 text-violet-500 shrink-0" />
            <div><div className="text-xs font-semibold">Architecture</div><div className="text-[11px] text-muted">Diagrams & tree</div></div>
          </Card>
        </Link>
        <Link to={`/app/workflows?project=${project._id}`}>
          <Card hover className="p-4 flex items-center gap-3">
            <GitBranch className="w-5 h-5 text-emerald-500 shrink-0" />
            <div><div className="text-xs font-semibold">Workflows</div><div className="text-[11px] text-muted">{counts.workflows} saved</div></div>
          </Card>
        </Link>
        <Link to={`/app/documentation?project=${project._id}`}>
          <Card hover className="p-4 flex items-center gap-3">
            <FileText className="w-5 h-5 text-cyan-500 shrink-0" />
            <div><div className="text-xs font-semibold">Docs & Tests</div><div className="text-[11px] text-muted">{counts.docs} generated</div></div>
          </Card>
        </Link>
      </div>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
        {[
          { k: 'overview', label: 'Stage Tracker & Overview', icon: CheckCircle2 },
          { k: 'assistant', label: 'Project Assistant', icon: Bot },
          { k: 'notes', label: 'Notes & Files', icon: StickyNote },
          { k: 'estimates', label: 'Cost & Time Estimate', icon: Calculator },
        ].map(({ k, label, icon: Icon }) => (
          <button
            key={k}
            onClick={() => setTab(k as any)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition ${
              tab === k ? 'bg-brand-600 text-white' : 'text-muted hover:bg-slate-100 dark:hover:bg-navy-850'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Development Stage Tracker</h2>
              <span className="text-[11px] text-muted">Click a stage to cycle status</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {project.stages.map((s) => (
                <button
                  key={s.key}
                  onClick={() => toggleStage(s.key)}
                  className="surface-subtle p-3.5 text-left hover:border-brand-500/40 transition flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold">{s.label}</div>
                    <div className="text-[10px] text-muted capitalize mt-0.5">{s.status.replace(/_/g, ' ')}</div>
                  </div>
                  <Badge tone={s.status === 'completed' ? 'emerald' : s.status === 'in_progress' ? 'blue' : 'slate'}>
                    {s.status === 'completed' ? 'Done' : s.status === 'in_progress' ? 'Active' : 'Pending'}
                  </Badge>
                </button>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col items-center text-center justify-center gap-3">
            <ClarityGauge score={project.clarityScore} size={100} />
            <div className="text-sm font-semibold">Idea Clarity Score</div>
            <p className="text-xs text-muted">{reqData?.clarityExplanation || 'Review analysis to improve completeness.'}</p>
            <Link to={`/app/projects/${project._id}/analysis`}>
              <Button size="sm" variant="secondary">Inspect Breakdown</Button>
            </Link>
          </Card>
        </div>
      )}

      {tab === 'assistant' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-semibold">Dedicated Project Assistant — {project.name}</h2>
              <p className="text-[11px] text-muted">Isolated exclusively to this project's requirements, stack, and stages.</p>
            </div>
            {project.assistantHistory.length > 0 && (
              <Button
                size="sm"
                variant="ghost"
                onClick={async () => {
                  await api.delete(`/projects/${project._id}/assistant`);
                  setProject({ ...project, assistantHistory: [] });
                }}
              >
                Clear Chat
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quickQuestions.map((qq) => (
              <button
                key={qq}
                onClick={() => askAssistant(qq)}
                className="text-[11px] px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:border-brand-500/50 text-slate-600 dark:text-slate-300"
              >
                {qq}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto p-1">
            {project.assistantHistory.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted">Ask a question above to get project-context guidance.</div>
            ) : (
              project.assistantHistory.map((m, i) => (
                <div
                  key={m._id || i}
                  className={`p-3.5 rounded-xl border text-sm ${
                    m.role === 'user'
                      ? 'bg-brand-600/10 border-brand-500/30 ml-8'
                      : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-800 mr-4'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-muted mb-1">
                    <span className="uppercase font-semibold">{m.role === 'user' ? 'You' : 'Project Assistant'}</span>
                    {m.role === 'assistant' && <ModeBadge mode={m.source} />}
                  </div>
                  <MarkdownBlock content={m.content} />
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); askAssistant(); }}
            className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800"
          >
            <input
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder={`Ask about ${project.name}...`}
              className="flex-1 px-3.5 py-2 text-sm rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-brand-500"
            />
            <Button type="submit" loading={asking}><Send className="w-4 h-4" /> Send</Button>
          </form>
        </Card>
      )}

      {tab === 'notes' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <h2 className="text-sm font-semibold">Knowledge Base Notes</h2>
            <form onSubmit={addNote} className="space-y-3">
              <Input label="Note Title" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="e.g., Auth decision log" required />
              <Textarea label="Content" rows={3} value={noteContent} onChange={(e) => setNoteContent(e.target.value)} placeholder="Record specs, meeting notes, or tradeoffs..." required />
              <Button type="submit" size="sm"><Plus className="w-3.5 h-3.5" /> Add Note</Button>
            </form>
            <div className="space-y-2.5 pt-2">
              {project.notes.length === 0 ? (
                <p className="text-xs text-muted">No notes yet.</p>
              ) : (
                project.notes.map((n) => (
                  <div key={n._id} className="surface-subtle p-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold">{n.title}</span>
                      <button onClick={() => deleteNote(n._id)} className="text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <p className="text-xs text-muted whitespace-pre-wrap">{n.content}</p>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Supporting Project Documents</h2>
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-500">
                <Upload className="w-3.5 h-3.5" /> {uploading ? 'Uploading...' : 'Upload File'}
                <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
              </label>
            </div>
            <p className="text-[11px] text-muted">Allowed: PDF, TXT, MD, JSON, CSV, PNG, JPG, DOCX (max 5 MB).</p>
            <div className="space-y-2">
              {project.attachments.length === 0 ? (
                <p className="text-xs text-muted">No files uploaded yet.</p>
              ) : (
                project.attachments.map((f) => (
                  <div key={f._id} className="surface-subtle p-3 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{f.originalName}</div>
                      <div className="text-[10px] text-muted">{(f.size / 1024).toFixed(1)} KB</div>
                    </div>
                    <button
                      onClick={async () => {
                        const res = await api.delete(`/projects/${project._id}/attachments/${f._id}`);
                        setProject({ ...project, attachments: res.attachments });
                      }}
                      className="text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {tab === 'estimates' && project.estimates && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300">
            <strong>Disclaimer:</strong> {project.estimates.disclaimer}
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Card>
              <div className="text-xs text-muted flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Estimated Duration</div>
              <div className="text-xl font-bold mt-1">{project.estimates.durationRange}</div>
            </Card>
            <Card>
              <div className="text-xs text-muted">Complexity Tier</div>
              <div className="text-xl font-bold mt-1 capitalize">{project.estimates.complexity}</div>
            </Card>
            <Card>
              <div className="text-xs text-muted">Suggested Team Size</div>
              <div className="text-sm font-semibold mt-1.5">{project.estimates.teamSize}</div>
            </Card>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="space-y-2.5">
              <h3 className="text-sm font-semibold">Approximate Infrastructure Cost Ranges</h3>
              <div className="space-y-2">
                {project.estimates.infrastructureCosts.map((c) => (
                  <div key={c.item} className="surface-subtle p-2.5 flex items-center justify-between gap-2 text-xs">
                    <span>{c.item}</span>
                    <span className="font-mono font-medium">{c.range}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="space-y-2.5">
              <h3 className="text-sm font-semibold">Required Skills & Assumptions</h3>
              <ul className="list-disc ml-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {project.estimates.requiredSkills.map((s) => <li key={s}>{s}</li>)}
              </ul>
              <hr className="border-slate-200 dark:border-slate-800 my-2" />
              <ul className="list-disc ml-4 text-[11px] text-muted space-y-1">
                {project.estimates.assumptions.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
