import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RefreshCw, Save, Sparkles, Network, GitBranch, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, ClarityGauge, Input, ModeBadge, PageHeader, Skeleton, Textarea } from '../components/ui';
import type { Project, ProjectRequirement } from '../types';

export function ProjectAnalysisPage() {
  const { id } = useParams();
  const toast = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [reqData, setReqData] = useState<ProjectRequirement | null>(null);
  const [bestByCategory, setBestByCategory] = useState<Record<string, any>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get(`/projects/${id}`);
      setProject(data.project);
      setReqData(data.requirement);
      setBestByCategory(data.toolRecommendations?.bestByCategory || {});
      const initial: Record<string, string> = {};
      (data.requirement?.clarificationQuestions || []).forEach((q: any) => {
        initial[q.id] = q.answer || '';
      });
      setAnswers(initial);
    } catch (err: any) {
      toast.error(err.message || 'Could not load project analysis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleSaveAnalysis = async () => {
    if (!reqData) return;
    setSaving(true);
    try {
      await api.patch(`/projects/${id}/analysis`, {
        overview: reqData.overview,
        problemStatement: reqData.problemStatement,
        proposedSolution: reqData.proposedSolution,
        objectives: reqData.objectives,
        coreFeatures: reqData.coreFeatures,
        technicalRequirements: reqData.technicalRequirements,
        functionalRequirements: reqData.functionalRequirements,
        nonFunctionalRequirements: reqData.nonFunctionalRequirements,
        potentialChallenges: reqData.potentialChallenges,
      });
      setEditing(false);
      toast.success('Analysis updated.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReanalyze = async () => {
    setReanalyzing(true);
    try {
      const res = await api.post(`/projects/${id}/reanalyze`, { questionnaireAnswers: answers });
      setProject(res.project);
      setReqData(res.requirement);
      setBestByCategory(res.bestByCategory || {});
      toast.success(`Updated! New Clarity Score: ${res.project.clarityScore}/100`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setReanalyzing(false);
    }
  };

  if (loading) return <Skeleton className="h-96" />;
  if (!project || !reqData) return <Card>Project analysis not found.</Card>;

  return (
    <div className="space-y-6">
      <Link to={`/app/projects/${project._id}`} className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-brand-500">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to {project.name} Workspace
      </Link>

      <PageHeader
        title={`Project Intelligence — ${project.name}`}
        subtitle={`${project.primaryDomain.replace(/-/g, ' ')}${project.secondaryDomains?.length ? ' + ' + project.secondaryDomains.map((d) => d.replace(/-/g, ' ')).join(' + ') : ''}`}
        badge={<ModeBadge mode={reqData.generationMode} />}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setEditing((e) => !e)}>
              {editing ? 'Cancel Edit' : 'Edit Analysis'}
            </Button>
            {editing && (
              <Button size="sm" loading={saving} onClick={handleSaveAnalysis}>
                <Save className="w-3.5 h-3.5" /> Save Changes
              </Button>
            )}
            <Link to={`/app/prompts?project=${project._id}`}>
              <Button size="sm"><Sparkles className="w-3.5 h-3.5" /> Generate Prompts</Button>
            </Link>
          </>
        }
      />

      {/* Clarity Score Card */}
      <Card className="grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-3 flex flex-col items-center text-center gap-2">
          <ClarityGauge score={reqData.clarityScore} size={104} />
          <div className="text-xs font-semibold">Idea Clarity Score</div>
          <p className="text-[11px] text-muted leading-snug">Calculated from requirement completeness, not arbitrary estimates.</p>
        </div>
        <div className="md:col-span-9 space-y-3">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{reqData.clarityExplanation}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {reqData.clarityBreakdown.map((b) => (
              <div key={b.criterion} className="surface-subtle p-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium truncate">{b.criterion}</span>
                  <span className="font-mono text-[11px]">{b.score}/{b.maxScore}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-navy-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${b.status === 'complete' ? 'bg-emerald-500' : b.status === 'partial' ? 'bg-blue-500' : 'bg-amber-500'}`}
                    style={{ width: `${(b.score / b.maxScore) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Clarification Questions */}
      {reqData.clarificationQuestions?.length > 0 && (
        <Card className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Clarification Questions (Boost Clarity Score)</h2>
              <p className="text-xs text-muted">Answer missing details and re-analyze to remove assumptions.</p>
            </div>
            <Button size="sm" loading={reanalyzing} onClick={handleReanalyze}>
              <RefreshCw className="w-3.5 h-3.5" /> Save & Re-Analyze
            </Button>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {reqData.clarificationQuestions.map((q) => (
              <Input
                key={q.id}
                label={`${q.question} (${q.category})`}
                value={answers[q.id] || ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder={q.placeholder}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Overview / Problem / Solution */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { key: 'overview', label: 'Project Overview' },
          { key: 'problemStatement', label: 'Problem Statement' },
          { key: 'proposedSolution', label: 'Proposed Solution' },
        ].map(({ key, label }) => (
          <Card key={key} className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</h3>
            {editing ? (
              <Textarea
                rows={4}
                value={(reqData as any)[key] || ''}
                onChange={(e) => setReqData({ ...reqData, [key]: e.target.value })}
              />
            ) : (
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{(reqData as any)[key]}</p>
            )}
          </Card>
        ))}
      </div>

      {/* Requirements Lists */}
      <div className="grid md:grid-cols-2 gap-4">
        {[
          { key: 'objectives', label: 'Project Objectives' },
          { key: 'coreFeatures', label: 'Core Features' },
          { key: 'technicalRequirements', label: 'Technical Requirements' },
          { key: 'functionalRequirements', label: 'Functional Requirements' },
          { key: 'nonFunctionalRequirements', label: 'Non-Functional Requirements' },
          { key: 'potentialChallenges', label: 'Potential Technical Challenges' },
        ].map(({ key, label }) => (
          <Card key={key} className="space-y-2.5">
            <h3 className="text-sm font-semibold">{label}</h3>
            {editing ? (
              <Textarea
                rows={4}
                value={((reqData as any)[key] || []).join('\n')}
                onChange={(e) => setReqData({ ...reqData, [key]: e.target.value.split('\n').filter(Boolean) })}
                hint="One item per line"
              />
            ) : (
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {((reqData as any)[key] || []).map((item: string) => (
                  <li key={item} className="flex items-start gap-2">
                    {key === 'potentialChallenges' ? (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                    )}
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ))}
      </div>

      {/* Tech & Tool Recommendations */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="space-y-3">
          <h3 className="text-sm font-semibold">Technology Recommendations</h3>
          <div className="space-y-2.5">
            {reqData.technologyRecommendations.map((tr) => (
              <div key={tr.category} className="surface-subtle p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-brand-500">{tr.category}</span>
                  <span className="text-[11px] font-medium">{tr.primary}</span>
                </div>
                <p className="text-[11px] text-muted">{tr.rationale}</p>
                {tr.alternatives?.length > 0 && (
                  <div className="text-[10px] text-muted">Alternatives: {tr.alternatives.join(', ')}</div>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <h3 className="text-sm font-semibold">Recommended AI Tools by Role</h3>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {Object.entries(bestByCategory).map(([role, tool]: [string, any]) =>
              tool ? (
                <Link key={role} to={`/tools/${tool.slug}`} className="surface-subtle p-2.5 hover:border-brand-500/40 transition block">
                  <div className="text-[10px] uppercase tracking-wider text-muted">{role.replace(/_/g, ' ')}</div>
                  <div className="text-xs font-semibold mt-0.5">{tool.name}</div>
                  <div className="text-[10px] text-muted truncate">{tool.fitLabel}</div>
                </Link>
              ) : null
            )}
          </div>
        </Card>
      </div>

      {/* Domain-Specific Engine Insights */}
      {reqData.domainInsights && Object.keys(reqData.domainInsights).length > 0 && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold">Domain-Specific Intelligence Outputs</h2>
          {Object.entries(reqData.domainInsights).map(([k, section]) => (
            <Card key={k} className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge tone="violet">{String(section.engine || k)}</Badge>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {Object.entries(section)
                  .filter(([sk]) => sk !== 'engine')
                  .map(([sk, val]) => (
                    <div key={sk} className="surface-subtle p-3 space-y-1">
                      <div className="text-xs font-semibold capitalize">{sk.replace(/([A-Z])/g, ' $1')}</div>
                      {Array.isArray(val) ? (
                        <ul className="list-disc ml-4 text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                          {val.map((v) => <li key={v}>{v}</li>)}
                        </ul>
                      ) : (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">{String(val)}</p>
                      )}
                    </div>
                  ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Next Actions */}
      <div className="flex flex-wrap gap-3">
        <Link to={`/app/architecture?project=${project._id}`}>
          <Button variant="secondary"><Network className="w-4 h-4" /> Generate Architecture</Button>
        </Link>
        <Link to={`/app/workflows?project=${project._id}`}>
          <Button variant="secondary"><GitBranch className="w-4 h-4" /> Open Workflow Builder</Button>
        </Link>
      </div>
    </div>
  );
}
