import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileText, FlaskConical, Copy, Download, Save, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, EmptyState, ModeBadge, PageHeader, Select, Skeleton } from '../components/ui';
import { MarkdownBlock } from '../components/common/MarkdownBlock';
import type { Project, ProjectDocument } from '../types';

interface DocType {
  type: string;
  category: 'documentation' | 'testing';
  title: string;
}

export function DocumentationPage() {
  const [params] = useSearchParams();
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState(params.get('project') || '');
  const [docTypes, setDocTypes] = useState<DocType[]>([]);
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [tab, setTab] = useState<'documentation' | 'testing'>('documentation');
  const [selectedDoc, setSelectedDoc] = useState<ProjectDocument | null>(null);
  const [editing, setEditing] = useState(false);
  const [generatingType, setGeneratingType] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ projects: Project[] }>('/projects?limit=50'),
      api.get<{ types: DocType[] }>('/documents/types'),
    ]).then(([pRes, tRes]) => {
      setProjects(pRes.projects);
      setDocTypes(tRes.types);
      if (!projectId && pRes.projects.length) setProjectId(pRes.projects[0]._id);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!projectId) return;
    api.get<{ documents: ProjectDocument[] }>(`/documents/project/${projectId}`).then((res) => {
      setDocuments(res.documents);
      const first = res.documents.find((d) => d.category === tab) || res.documents[0] || null;
      setSelectedDoc(first);
    });
  }, [projectId]);

  const generate = async (type: string) => {
    if (!projectId) return;
    setGeneratingType(type);
    try {
      const res = await api.post<{ document: ProjectDocument }>(`/documents/project/${projectId}/generate`, { type });
      setDocuments((prev) => {
        const rest = prev.filter((d) => d.type !== res.document.type);
        return [res.document, ...rest];
      });
      setSelectedDoc(res.document);
      setEditing(false);
      toast.success(`Generated ${res.document.title}.`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setGeneratingType('');
    }
  };

  const saveEdit = async () => {
    if (!selectedDoc) return;
    const res = await api.patch<{ document: ProjectDocument }>(`/documents/${selectedDoc._id}`, {
      title: selectedDoc.title,
      content: selectedDoc.content,
    });
    setSelectedDoc(res.document);
    setDocuments((prev) => prev.map((d) => (d._id === res.document._id ? res.document : d)));
    setEditing(false);
    toast.success('Document saved.');
  };

  const exportMd = () => {
    if (!selectedDoc) return;
    const blob = new Blob([selectedDoc.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedDoc.type}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredTypes = docTypes.filter((t) => t.category === tab);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documentation & Testing Generator"
        subtitle="Generate READMEs, project reports, API docs, architecture specs, roadmaps, and full testing checklists."
        actions={
          projects.length > 0 && (
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </Select>
          )
        }
      />

      {!projects.length && !loading ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="No projects available"
          description="Create a project first to generate tailored technical documentation and testing suites."
          action={<Link to="/app/builder"><Button>Create Project</Button></Link>}
        />
      ) : loading ? (
        <Skeleton className="h-72" />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="grid grid-cols-2 p-1 rounded-lg bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setTab('documentation')}
                className={`py-2 text-xs font-medium rounded-md inline-flex items-center justify-center gap-1.5 transition ${
                  tab === 'documentation' ? 'bg-white dark:bg-navy-800 shadow-sm text-brand-500' : 'text-muted'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Docs
              </button>
              <button
                onClick={() => setTab('testing')}
                className={`py-2 text-xs font-medium rounded-md inline-flex items-center justify-center gap-1.5 transition ${
                  tab === 'testing' ? 'bg-white dark:bg-navy-800 shadow-sm text-brand-500' : 'text-muted'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" /> Testing
              </button>
            </div>

            <div className="space-y-2">
              {filteredTypes.map((dt) => {
                const existing = documents.find((d) => d.type === dt.type);
                const isActive = selectedDoc?.type === dt.type;
                return (
                  <Card
                    key={dt.type}
                    className={`p-3 flex items-center justify-between gap-2 ${
                      isActive ? 'border-brand-500 ring-1 ring-brand-500/20' : ''
                    }`}
                  >
                    <button
                      onClick={() => { if (existing) { setSelectedDoc(existing); setEditing(false); } }}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="text-xs font-semibold truncate">{dt.title}</div>
                      <div className="mt-0.5">
                        {existing ? <Badge tone="emerald">Generated</Badge> : <span className="text-[10px] text-muted">Not generated yet</span>}
                      </div>
                    </button>
                    <Button
                      size="sm"
                      variant={existing ? 'secondary' : 'primary'}
                      loading={generatingType === dt.type}
                      onClick={() => generate(dt.type)}
                    >
                      <Sparkles className="w-3 h-3" /> {existing ? 'Regen' : 'Generate'}
                    </Button>
                  </Card>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8">
            {!selectedDoc ? (
              <EmptyState
                icon={<FileText className="w-6 h-6" />}
                title="Select or generate a document"
                description="Choose any documentation or testing module on the left to generate Markdown tailored to your project."
              />
            ) : (
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-semibold text-base">{selectedDoc.title}</h2>
                    <ModeBadge mode={selectedDoc.generationMode} />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => setEditing((e) => !e)}>
                      {editing ? 'Preview' : 'Edit'}
                    </Button>
                    {editing && (
                      <Button size="sm" onClick={saveEdit}><Save className="w-3.5 h-3.5" /> Save</Button>
                    )}
                    <Button size="sm" variant="secondary" onClick={async () => { await navigator.clipboard.writeText(selectedDoc.content); toast.success('Copied.'); }}>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </Button>
                    <Button size="sm" variant="secondary" onClick={exportMd}>
                      <Download className="w-3.5 h-3.5" /> .md
                    </Button>
                  </div>
                </div>

                {editing ? (
                  <textarea
                    rows={20}
                    value={selectedDoc.content}
                    onChange={(e) => setSelectedDoc({ ...selectedDoc, content: e.target.value })}
                    className="w-full p-4 text-xs sm:text-sm font-mono rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800"
                  />
                ) : (
                  <div className="max-h-[680px] overflow-y-auto pr-1">
                    <MarkdownBlock content={selectedDoc.content} />
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
