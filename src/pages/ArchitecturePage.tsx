import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Network, FolderTree, Copy, RefreshCw, ShieldCheck, Layers } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, EmptyState, PageHeader, Select, Skeleton } from '../components/ui';
import { DiagramViewer } from '../components/common/DiagramViewer';
import type { Project, ProjectArchitecture } from '../types';

export function ArchitecturePage() {
  const [params] = useSearchParams();
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState(params.get('project') || '');
  const [arch, setArch] = useState<ProjectArchitecture | null>(null);
  const [activeDiagram, setActiveDiagram] = useState<'system' | 'er' | 'apiFlow' | 'userJourney' | 'component'>('system');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api.get<{ projects: Project[] }>('/projects?limit=50').then((res) => {
      setProjects(res.projects);
      if (!projectId && res.projects.length) setProjectId(res.projects[0]._id);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!projectId) return;
    setLoading(true);
    api
      .get<{ architecture: ProjectArchitecture | null }>(`/architecture/${projectId}`)
      .then((d) => setArch(d.architecture))
      .finally(() => setLoading(false));
  }, [projectId]);

  const generate = async () => {
    if (!projectId) return;
    setGenerating(true);
    try {
      const res = await api.post<{ architecture: ProjectArchitecture }>(`/architecture/${projectId}/generate`);
      setArch(res.architecture);
      toast.success('Architecture diagrams and folder structure generated.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const copyTree = async () => {
    if (!arch?.folderStructure?.treeText) return;
    await navigator.clipboard.writeText(arch.folderStructure.treeText);
    toast.success('Folder structure copied.');
  };

  const tabs: Array<{ key: typeof activeDiagram; label: string }> = [
    { key: 'system', label: 'System Architecture' },
    { key: 'er', label: 'Database ER' },
    { key: 'apiFlow', label: 'API Flow' },
    { key: 'userJourney', label: 'User Journey' },
    { key: 'component', label: 'Components' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Architecture & Structure Generator"
        subtitle="Generate domain-appropriate visual diagrams (SVG/PNG/PDF/Mermaid) and folder layouts tailored to your project."
        actions={
          projects.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
              </Select>
              <Button loading={generating} onClick={generate}>
                <RefreshCw className="w-4 h-4" /> {arch ? 'Regenerate' : 'Generate Architecture'}
              </Button>
            </div>
          )
        }
      />

      {!projects.length && !loading ? (
        <EmptyState
          icon={<Network className="w-6 h-6" />}
          title="Create a project first"
          description="Architecture diagrams and folder structures are generated from your saved project requirements and domain stack."
          action={<Link to="/app/builder"><Button>Create Project</Button></Link>}
        />
      ) : loading ? (
        <Skeleton className="h-80" />
      ) : !arch ? (
        <EmptyState
          icon={<Layers className="w-6 h-6" />}
          title="No architecture generated yet"
          description="Click Generate Architecture to build System, ER, API Flow, User Journey, and Component diagrams plus a domain-specific folder layout."
          action={<Button loading={generating} onClick={generate}>Generate Architecture</Button>}
        />
      ) : (
        <div className="space-y-6">
          {/* Interactive Diagrams */}
          <Card className="space-y-4">
            <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3 no-print">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveDiagram(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    activeDiagram === t.key
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 dark:bg-navy-850 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <DiagramViewer diagram={arch.diagrams[activeDiagram]} />
          </Card>

          {/* Folder Structure */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderTree className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-semibold">Domain-Specific Project Structure</h3>
              </div>
              <Button size="sm" variant="secondary" onClick={copyTree}>
                <Copy className="w-3.5 h-3.5" /> Copy Tree
              </Button>
            </div>
            <p className="text-xs text-muted">{arch.folderStructure.rationale}</p>
            <pre className="p-4 rounded-xl bg-navy-950 border border-slate-800 text-xs font-mono text-emerald-300/90 overflow-x-auto leading-relaxed">
              {arch.folderStructure.treeText}
            </pre>
          </Card>

          {/* Architecture Layers */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="space-y-2">
              <h3 className="text-sm font-semibold">Frontend Architecture</h3>
              <Badge tone="blue">{arch.frontendArchitecture?.framework}</Badge>
              <p className="text-xs text-muted">{arch.frontendArchitecture?.stateStrategy}</p>
              <ul className="list-disc ml-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {(arch.frontendArchitecture?.highlights || []).map((h) => <li key={h}>{h}</li>)}
              </ul>
            </Card>
            <Card className="space-y-2">
              <h3 className="text-sm font-semibold">Backend & API Architecture</h3>
              <Badge tone="violet">{arch.backendArchitecture?.runtime}</Badge>
              <p className="text-xs text-muted">{arch.backendArchitecture?.pattern}</p>
              <ul className="list-disc ml-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {(arch.apiArchitecture?.conventions || []).map((h) => <li key={h}>{h}</li>)}
              </ul>
            </Card>
            <Card className="space-y-2">
              <h3 className="text-sm font-semibold">Database & Auth Flow</h3>
              <Badge tone="emerald">{arch.databaseArchitecture?.engine}</Badge>
              <p className="text-xs text-muted">{arch.databaseArchitecture?.indexing}</p>
              <ol className="list-decimal ml-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {(arch.authFlow?.steps || []).map((s) => <li key={s}>{s}</li>)}
              </ol>
            </Card>
            <Card className="space-y-2">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" /> Security Architecture
              </h3>
              <ul className="list-disc ml-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {(arch.securityArchitecture || []).map((s) => <li key={s}>{s}</li>)}
              </ul>
            </Card>
          </div>

          <Card className="space-y-3">
            <h3 className="text-sm font-semibold">External Services & Cloud Infrastructure</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(arch.externalServices || []).map((svc) => (
                <div key={svc.name} className="surface-subtle p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{svc.name}</span>
                    <Badge tone={svc.optional ? 'slate' : 'blue'}>{svc.optional ? 'Optional' : 'Core'}</Badge>
                  </div>
                  <p className="text-[11px] text-muted">{svc.purpose}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
