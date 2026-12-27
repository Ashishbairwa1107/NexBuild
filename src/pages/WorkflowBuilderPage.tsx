import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  GitBranch,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Download,
  Sparkles,
  CheckCircle2,
  ArrowDown as ArrowConn,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from '../components/ui';
import type { AITool, Project, Workflow, WorkflowStep } from '../types';

const EXAMPLE_DOMAINS = [
  { slug: 'web-development', label: 'Web Development' },
  { slug: 'ai-ml', label: 'AI / Machine Learning' },
  { slug: 'blockchain-web3', label: 'Blockchain / Web3' },
  { slug: 'mobile-development', label: 'Mobile App' },
  { slug: 'iot', label: 'IoT / Hardware' },
];

export function WorkflowBuilderPage() {
  const [params] = useSearchParams();
  const toast = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [tools, setTools] = useState<AITool[]>([]);
  const [savedWorkflows, setSavedWorkflows] = useState<Workflow[]>([]);
  const [activeWfId, setActiveWfId] = useState<string>('');
  const [name, setName] = useState('Web Development Pipeline');
  const [domainSlug, setDomainSlug] = useState('web-development');
  const [projectId, setProjectId] = useState(params.get('project') || '');
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [selectedStepId, setSelectedStepId] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    const [pRes, tRes, wRes] = await Promise.all([
      api.get<{ projects: Project[] }>('/projects?limit=50'),
      api.get<{ tools: AITool[] }>('/tools'),
      api.get<{ workflows: Workflow[] }>('/workflows'),
    ]);
    setProjects(pRes.projects);
    setTools(tRes.tools);
    setSavedWorkflows(wRes.workflows);

    if (wRes.workflows.length && !activeWfId) {
      const wf = wRes.workflows[0];
      setActiveWfId(wf._id);
      setName(wf.name);
      setDomainSlug(wf.domainSlug);
      setProjectId(typeof wf.projectId === 'string' ? wf.projectId : wf.projectId?._id || '');
      setSteps(wf.steps);
      if (wf.steps.length) setSelectedStepId(wf.steps[0].id);
    } else if (!steps.length) {
      loadTemplate('web-development');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const loadTemplate = async (slug: string) => {
    const projName = projects.find((p) => p._id === projectId)?.name || 'Your Project';
    const res = await api.get<{ steps: WorkflowStep[] }>(`/workflows/template?domainSlug=${slug}&projectName=${encodeURIComponent(projName)}`);
    setActiveWfId('');
    setDomainSlug(slug);
    setName(`${projName} — ${slug.replace(/-/g, ' ')} Workflow`);
    setSteps(res.steps);
    if (res.steps.length) setSelectedStepId(res.steps[0].id);
    toast.info(`Loaded ${slug.replace(/-/g, ' ')} example workflow.`);
  };

  const addStep = () => {
    const id = `s${Date.now()}`;
    const newStep: WorkflowStep = {
      id,
      order: steps.length + 1,
      title: 'New Development Step',
      description: 'Describe what needs to be accomplished in this stage.',
      phase: 'Development',
      toolSlug: 'cursor',
      toolName: 'Cursor',
      dependsOn: steps.length ? [steps[steps.length - 1].id] : [],
      instructions: '',
      deliverable: 'Deliverable artifact',
      estimatedHours: '4-8h',
      status: 'pending',
    };
    setSteps((prev) => [...prev, newStep]);
    setSelectedStepId(id);
  };

  const removeStep = (id: string) => {
    setSteps((prev) =>
      prev
        .filter((s) => s.id !== id)
        .map((s, idx) => ({
          ...s,
          order: idx + 1,
          dependsOn: s.dependsOn.filter((d) => d !== id),
        }))
    );
    if (selectedStepId === id) setSelectedStepId('');
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= steps.length) return;
    const copy = [...steps];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSteps(copy.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const updateStep = (id: string, patch: Partial<WorkflowStep>) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const generateInstructions = async (step: WorkflowStep) => {
    const projName = projects.find((p) => p._id === projectId)?.name || name;
    const res = await api.post<{ instructions: string }>('/workflows/step-instruction', {
      step,
      projectName: projName,
      domainSlug,
    });
    updateStep(step.id, { instructions: res.instructions });
    toast.success('Step instructions generated.');
  };

  const saveWorkflow = async () => {
    setSaving(true);
    try {
      if (activeWfId) {
        const res = await api.patch<{ workflow: Workflow }>(`/workflows/${activeWfId}`, { name, steps });
        setSavedWorkflows((prev) => prev.map((w) => (w._id === activeWfId ? res.workflow : w)));
        toast.success('Workflow updated.');
      } else {
        const res = await api.post<{ workflow: Workflow }>('/workflows', {
          name,
          domainSlug,
          projectId: projectId || null,
          steps,
        });
        setActiveWfId(res.workflow._id);
        setSavedWorkflows((prev) => [res.workflow, ...prev]);
        toast.success('Workflow saved to MongoDB.');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const exportMarkdown = () => {
    const md = [
      `# ${name}`,
      `Domain: ${domainSlug}`,
      '',
      ...steps.map(
        (s) => `## ${s.order}. ${s.title} (${s.phase})
- **Recommended Tool:** ${s.toolName || 'Unassigned'}
- **Depends On:** ${s.dependsOn.length ? s.dependsOn.join(', ') : 'None'}
- **Estimated Effort:** ${s.estimatedHours}
- **Status:** ${s.status}

${s.description}

### Instructions
\`\`\`text
${s.instructions || 'Click Generate Instructions in Workflow Builder.'}
\`\`\`
`
      ),
    ].join('\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selected = steps.find((s) => s.id === selectedStepId) || steps[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Workflow Builder"
        subtitle="Plan development stages, dependencies, and assign the best AI tool to every step. (Workflows generate instructions; external tools are not auto-executed.)"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={exportMarkdown}>
              <Download className="w-3.5 h-3.5" /> Export .md
            </Button>
            <Button size="sm" loading={saving} onClick={saveWorkflow}>
              <Save className="w-3.5 h-3.5" /> Save Workflow
            </Button>
          </>
        }
      />

      {/* Template / Saved Bar */}
      <Card className="p-4 flex flex-col lg:flex-row gap-3 items-start lg:items-end justify-between">
        <div className="grid sm:grid-cols-3 gap-3 w-full lg:flex-1">
          <Input label="Workflow Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Select label="Linked Project (Optional)" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">Standalone Workflow</option>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </Select>
          <Select
            label="Load Saved Workflow"
            value={activeWfId}
            onChange={(e) => {
              const wf = savedWorkflows.find((w) => w._id === e.target.value);
              if (!wf) { setActiveWfId(''); return; }
              setActiveWfId(wf._id);
              setName(wf.name);
              setDomainSlug(wf.domainSlug);
              setSteps(wf.steps);
              if (wf.steps.length) setSelectedStepId(wf.steps[0].id);
            }}
          >
            <option value="">— New / Unsaved —</option>
            {savedWorkflows.map((w) => <option key={w._id} value={w._id}>{w.name}</option>)}
          </Select>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLE_DOMAINS.map((d) => (
            <Button key={d.slug} size="sm" variant="secondary" onClick={() => loadTemplate(d.slug)}>
              {d.label}
            </Button>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Visual Pipeline */}
        <div className="lg:col-span-6 space-y-2">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-brand-500" /> Workflow Pipeline ({steps.length} steps)
            </h2>
            <Button size="sm" variant="outline" onClick={addStep}>
              <Plus className="w-3.5 h-3.5" /> Add Step
            </Button>
          </div>

          <div className="space-y-1">
            {steps.map((s, idx) => (
              <React.Fragment key={s.id}>
                <div
                  onClick={() => setSelectedStepId(s.id)}
                  className={`surface-card p-3.5 cursor-pointer transition border ${
                    selected?.id === s.id
                      ? 'border-brand-500 ring-1 ring-brand-500/30'
                      : 'hover:border-slate-400 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-brand-500 font-semibold">0{s.order}</span>
                        <span className="font-semibold text-sm truncate">{s.title}</span>
                        {s.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone="slate">{s.phase}</Badge>
                        {s.toolName && <Badge tone="blue">{s.toolName}</Badge>}
                        {s.dependsOn.length > 0 && <Badge tone="violet">After: {s.dependsOn.join(', ')}</Badge>}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => moveStep(idx, -1)} className="p-1 text-muted hover:text-white" title="Move up"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button onClick={() => moveStep(idx, 1)} className="p-1 text-muted hover:text-white" title="Move down"><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button onClick={() => removeStep(s.id)} className="p-1 text-rose-500 hover:bg-rose-500/10 rounded" title="Remove step"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <div className="flex justify-center py-0.5 text-slate-400 dark:text-slate-600">
                    <ArrowConn className="w-4 h-4" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Step Editor */}
        <div className="lg:col-span-6">
          {selected ? (
            <Card className="space-y-4 sticky top-24">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Edit Step #{selected.order}</h3>
                <Badge tone="slate" className="capitalize">{selected.status.replace(/_/g, ' ')}</Badge>
              </div>
              <Input label="Step Title" value={selected.title} onChange={(e) => updateStep(selected.id, { title: e.target.value })} />
              <div className="grid sm:grid-cols-2 gap-3">
                <Input label="Phase" value={selected.phase} onChange={(e) => updateStep(selected.id, { phase: e.target.value })} />
                <Select
                  label="Status"
                  value={selected.status}
                  onChange={(e) => updateStep(selected.id, { status: e.target.value as WorkflowStep['status'] })}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Select
                  label="Assigned AI Tool"
                  value={selected.toolSlug}
                  onChange={(e) => {
                    const tool = tools.find((t) => t.slug === e.target.value);
                    updateStep(selected.id, { toolSlug: e.target.value, toolName: tool?.name || e.target.value });
                  }}
                >
                  <option value="">Unassigned</option>
                  {tools.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                </Select>
                <Input label="Estimated Hours" value={selected.estimatedHours} onChange={(e) => updateStep(selected.id, { estimatedHours: e.target.value })} />
              </div>
              <Textarea label="Description" rows={2} value={selected.description} onChange={(e) => updateStep(selected.id, { description: e.target.value })} />
              <Input label="Deliverable" value={selected.deliverable} onChange={(e) => updateStep(selected.id, { deliverable: e.target.value })} />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Step Instructions</span>
                  <Button size="sm" variant="secondary" onClick={() => generateInstructions(selected)}>
                    <Sparkles className="w-3.5 h-3.5" /> Generate Instructions
                  </Button>
                </div>
                <textarea
                  rows={8}
                  value={selected.instructions}
                  onChange={(e) => updateStep(selected.id, { instructions: e.target.value })}
                  className="w-full p-3 text-xs font-mono rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800"
                />
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-center text-sm text-muted">Select or add a step to configure its tool and instructions.</Card>
          )}
        </div>
      </div>
    </div>
  );
}
