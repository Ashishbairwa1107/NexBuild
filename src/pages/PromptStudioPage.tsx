import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Copy,
  Save,
  Download,
  RefreshCw,
  Minimize2,
  Maximize2,
  GitCompare,
  Wand2,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, Input, ModeBadge, PageHeader, Select, Textarea } from '../components/ui';
import type { GeneratedPrompt, Project } from '../types';

const MODULE_SCOPES = [
  { value: 'full_project', label: 'Full Project' },
  { value: 'frontend_ui', label: 'Frontend UI' },
  { value: 'backend_api', label: 'Backend & REST API' },
  { value: 'database_schema', label: 'Database Schema' },
  { value: 'auth_security', label: 'Authentication & Security' },
  { value: 'ml_pipeline', label: 'AI / ML Pipeline' },
  { value: 'smart_contracts', label: 'Smart Contracts / Web3' },
  { value: 'testing_suite', label: 'Testing & QA Suite' },
];

export function PromptStudioPage() {
  const [params] = useSearchParams();
  const toast = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [promptTools, setPromptTools] = useState<Array<{ slug: string; name: string }>>([]);
  const [selectedProjectId, setSelectedProjectId] = useState(params.get('project') || '');
  const [adHocName, setAdHocName] = useState('');
  const [adHocDesc, setAdHocDesc] = useState('');
  const [toolSlug, setToolSlug] = useState(params.get('tool') || 'google-antigravity');
  const [moduleScope, setModuleScope] = useState('full_project');
  const [customInstructions, setCustomInstructions] = useState('');

  const [generated, setGenerated] = useState<GeneratedPrompt | null>(null);
  const [editableContent, setEditableContent] = useState('');
  const [comparing, setComparing] = useState(false);
  const [compared, setCompared] = useState<GeneratedPrompt[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get<{ projects: Project[] }>('/projects?limit=50'),
      api.get<{ tools: Array<{ slug: string; name: string }> }>('/prompts/tools'),
    ]).then(([projRes, toolRes]) => {
      setProjects(projRes.projects);
      setPromptTools(toolRes.tools);
      if (!selectedProjectId && projRes.projects.length) {
        setSelectedProjectId(projRes.projects[0]._id);
      }
    });
  }, []);

  const runGenerate = async (variant: 'standard' | 'detailed' | 'simplified' | 'improved' = 'standard') => {
    if (!selectedProjectId && (!adHocName.trim() || !adHocDesc.trim())) {
      toast.info('Select a saved project or fill in a quick project name and description.');
      return;
    }
    setLoading(true);
    setComparing(false);
    try {
      const res = await api.post<{ prompt: GeneratedPrompt }>('/prompts/generate', {
        projectId: selectedProjectId || undefined,
        adHocProject: !selectedProjectId ? { name: adHocName, description: adHocDesc, primaryDomain: 'web-development' } : undefined,
        toolSlug,
        moduleScope,
        variant,
        customInstructions,
      });
      setGenerated(res.prompt);
      setEditableContent(res.prompt.content);
      toast.success(`Generated ${res.prompt.toolName} prompt (${variant}).`);
    } catch (err: any) {
      toast.error(err.message || 'Generation failed.');
    } finally {
      setLoading(false);
    }
  };

  const runCompare = async () => {
    if (!selectedProjectId) {
      toast.info('Select a saved project to compare tool-specific prompts side by side.');
      return;
    }
    setLoading(true);
    setComparing(true);
    try {
      const res = await api.post<{ prompts: GeneratedPrompt[] }>('/prompts/compare', {
        projectId: selectedProjectId,
        toolSlugs: ['google-antigravity', 'cursor', 'bolt', 'claude'],
        moduleScope,
      });
      setCompared(res.prompts);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editableContent.trim() || !generated) return;
    setSaving(true);
    try {
      const projName = projects.find((p) => p._id === selectedProjectId)?.name || adHocName || 'Project';
      await api.post('/prompts/saved', {
        projectId: selectedProjectId || null,
        title: `${projName} — ${generated.toolName} (${moduleScope.replace(/_/g, ' ')})`,
        toolSlug: generated.toolSlug,
        toolName: generated.toolName,
        moduleScope,
        variant: generated.variant,
        content: editableContent,
        generationMode: generated.generationMode,
      });
      toast.success('Prompt saved to Saved Prompts.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (text = editableContent) => {
    await navigator.clipboard.writeText(text);
    toast.success('Prompt copied to clipboard.');
  };

  const handleExport = () => {
    if (!editableContent) return;
    const blob = new Blob([editableContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `techmind-${toolSlug}-${moduleScope}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported as Markdown.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Tool Prompt Studio"
        subtitle="Write requirements once. Generate genuinely differentiated prompts structured for each AI tool's real workflow."
        badge={generated && <ModeBadge mode={generated.generationMode} />}
      />

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Controls */}
        <Card className="lg:col-span-4 space-y-4 h-fit">
          <Select
            label="Source Project"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
          >
            <option value="">Quick Ad-Hoc Idea (Unsaved)</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>{p.name}</option>
            ))}
          </Select>

          {!selectedProjectId && (
            <div className="space-y-3 p-3 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
              <Input label="Project Name" value={adHocName} onChange={(e) => setAdHocName(e.target.value)} placeholder="e.g., MediTrack" />
              <Textarea label="Brief Requirements" rows={3} value={adHocDesc} onChange={(e) => setAdHocDesc(e.target.value)} placeholder="Describe what you want to build..." />
            </div>
          )}

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Target AI Tool</span>
            <div className="grid grid-cols-2 gap-1.5">
              {promptTools.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => setToolSlug(t.slug)}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition ${
                    toolSlug === t.slug
                      ? 'bg-brand-600 text-white border-brand-500'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-500/40'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <Select label="Module Scope" value={moduleScope} onChange={(e) => setModuleScope(e.target.value)}>
            {MODULE_SCOPES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </Select>

          <Textarea
            label="Custom Instructions (Optional)"
            rows={2}
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder="e.g., Use PostgreSQL instead of MongoDB, include Docker..."
          />

          <div className="space-y-2 pt-1">
            <Button className="w-full" loading={loading && !comparing} onClick={() => runGenerate('standard')}>
              <Sparkles className="w-4 h-4" /> Generate Prompt
            </Button>
            <Button variant="secondary" className="w-full" loading={loading && comparing} onClick={runCompare}>
              <GitCompare className="w-4 h-4" /> Compare 4 Tools Side-by-Side
            </Button>
          </div>
        </Card>

        {/* Output */}
        <div className="lg:col-span-8 space-y-4">
          {comparing ? (
            <div className="grid md:grid-cols-2 gap-4">
              {compared.map((p) => (
                <Card key={p.toolSlug} className="space-y-2.5 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-sm">{p.toolName}</div>
                    <div className="flex items-center gap-1.5">
                      <Badge tone={p.qualityScore >= 80 ? 'emerald' : 'blue'}>{p.qualityScore}/100</Badge>
                      <Button size="sm" variant="ghost" onClick={() => handleCopy(p.content)}>
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <pre className="text-[11px] font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3 max-h-80 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                    {p.content}
                  </pre>
                </Card>
              ))}
            </div>
          ) : !generated ? (
            <Card className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-base">Ready to Engineer Your Prompt</h3>
              <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
                Select a project and target AI tool on the left, then click <strong>Generate Prompt</strong>. Each tool gets a genuinely distinct structure matching its real workflow.
              </p>
            </Card>
          ) : (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm">{generated.toolName}</span>
                  <Badge tone="violet" className="capitalize">{generated.variant}</Badge>
                  <Badge tone={generated.qualityScore >= 80 ? 'emerald' : 'blue'}>
                    Quality: {generated.qualityScore}/100
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => handleCopy()}>
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </Button>
                  <Button size="sm" variant="secondary" onClick={handleExport}>
                    <Download className="w-3.5 h-3.5" /> Export .md
                  </Button>
                  <Button size="sm" loading={saving} onClick={handleSave}>
                    <Save className="w-3.5 h-3.5" /> Save
                  </Button>
                </div>
              </div>

              {/* Refinement actions */}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => runGenerate('standard')}>
                  <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                </Button>
                <Button size="sm" variant="outline" onClick={() => runGenerate('improved')}>
                  <Wand2 className="w-3.5 h-3.5" /> Improve
                </Button>
                <Button size="sm" variant="outline" onClick={() => runGenerate('detailed')}>
                  <Maximize2 className="w-3.5 h-3.5" /> More Detailed
                </Button>
                <Button size="sm" variant="outline" onClick={() => runGenerate('simplified')}>
                  <Minimize2 className="w-3.5 h-3.5" /> Simplify
                </Button>
              </div>

              {/* Editable Prompt Area */}
              <textarea
                value={editableContent}
                onChange={(e) => setEditableContent(e.target.value)}
                rows={18}
                className="w-full p-4 text-xs sm:text-sm font-mono rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-brand-500"
              />

              {/* Quality Breakdown */}
              <div className="grid grid-cols-3 gap-3">
                <div className="surface-subtle p-2.5 text-center">
                  <div className="text-[10px] text-muted uppercase">Completeness</div>
                  <div className="text-sm font-bold">{generated.qualityBreakdown.completeness}/40</div>
                </div>
                <div className="surface-subtle p-2.5 text-center">
                  <div className="text-[10px] text-muted uppercase">Specificity</div>
                  <div className="text-sm font-bold">{generated.qualityBreakdown.specificity}/35</div>
                </div>
                <div className="surface-subtle p-2.5 text-center">
                  <div className="text-[10px] text-muted uppercase">Consistency</div>
                  <div className="text-sm font-bold">{generated.qualityBreakdown.consistency}/25</div>
                </div>
              </div>
              {generated.qualityBreakdown.notes?.length > 0 && (
                <div className="text-[11px] text-muted">
                  Suggestions: {generated.qualityBreakdown.notes.join(' · ')}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
