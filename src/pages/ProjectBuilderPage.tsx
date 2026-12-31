import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, ArrowRight, Wand2, Layers } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from '../components/ui';
import type { TechnologyDomain } from '../types';

export function ProjectBuilderPage() {
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const handoff = (location.state as any)?.fromValidation;

  const [domains, setDomains] = useState<TechnologyDomain[]>([]);
  const [name, setName] = useState(handoff?.name || '');
  const [description, setDescription] = useState(handoff?.description || params.get('idea') || '');
  const [primaryDomain, setPrimaryDomain] = useState(handoff?.primaryDomain || params.get('primary') || '');
  const [secondaryDomains, setSecondaryDomains] = useState<string[]>(
    params.get('secondary') ? params.get('secondary')!.split(',').filter(Boolean) : []
  );
  const [projectType, setProjectType] = useState('Full-Stack Application');
  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'intermediate' | 'advanced' | 'expert'>('intermediate');
  const [complexity, setComplexity] = useState<'low' | 'medium' | 'high' | 'enterprise'>('medium');
  const [stackInput, setStackInput] = useState<string>(
    Array.isArray(handoff?.preferredStack) ? handoff.preferredStack.join(', ') : ''
  );
  const [additionalRequirements, setAdditionalRequirements] = useState(handoff?.additionalRequirements || '');
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [preview, setPreview] = useState<{
    primaryDomain: string;
    secondaryDomains: string[];
    questionnaire: TechnologyDomain['questionnaire'];
    suggestedTools: Array<{ slug: string; name: string; fitLabel: string }>;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get<{ domains: TechnologyDomain[] }>('/domains').then((d) => setDomains(d.domains));
  }, []);

  const runPreview = async () => {
    if (description.trim().length < 8) {
      toast.info('Enter at least a short sentence describing your idea first.');
      return;
    }
    try {
      const res = await api.post('/projects/preview-analyze', {
        name,
        description,
        primaryDomain,
        secondaryDomains,
      });
      setPreview(res);
      if (!primaryDomain) setPrimaryDomain(res.primaryDomain);
      if (!secondaryDomains.length && res.secondaryDomains?.length) {
        setSecondaryDomains(res.secondaryDomains);
      }
      toast.success('Detected project domains and clarifying questions.');
    } catch (err: any) {
      toast.error(err.message || 'Preview failed');
    }
  };

  const toggleSecondary = (slug: string) => {
    if (slug === primaryDomain) return;
    setSecondaryDomains((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || description.trim().length < 10) {
      toast.error('Please enter a project name and a clear description (10+ characters).');
      return;
    }
    setSubmitting(true);
    try {
      const preferredStack = stackInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await api.post('/projects', {
        name: name.trim(),
        description: description.trim(),
        primaryDomain,
        secondaryDomains,
        projectType,
        experienceLevel,
        complexity,
        preferredStack,
        additionalRequirements,
        questionnaireAnswers: answers,
      });
      toast.success(`Project analyzed! Clarity Score: ${res.project.clarityScore}/100`);
      navigate(`/app/projects/${res.project._id}/analysis`);
    } catch (err: any) {
      toast.error(err.message || 'Could not create project.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeDomainObj = domains.find((d) => d.slug === (primaryDomain || preview?.primaryDomain));

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="AI Project Builder"
        subtitle="Describe your idea once. TechMind AI detects hybrid domains, scores requirement clarity, recommends tools, and prepares your blueprint."
      />

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <Card className="space-y-4">
            <Input
              label="Project Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., ChainGuard Fraud Detection Platform"
              required
            />
            <Textarea
              label="Project Idea / Description *"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="I want to develop an AI-powered blockchain fraud detection platform that analyzes wallet transactions and identifies suspicious wallet behavior for security analysts..."
              required
              hint="Include target users, core features, and goals for a higher Idea Clarity Score."
            />
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={runPreview}>
                <Wand2 className="w-3.5 h-3.5" /> Detect Domains & Questions
              </Button>
              <button
                type="button"
                onClick={() => {
                  setName('ChainGuard AI');
                  setDescription('I want to develop an AI-powered blockchain fraud detection platform that analyzes wallet transactions, scores suspicious wallet behavior, and alerts security analysts in real time via a React dashboard.');
                  setStackInput('React, TypeScript, Python, FastAPI, MongoDB, ethers.js');
                }}
                className="text-xs text-brand-500 hover:underline px-2"
              >
                Load sample hybrid idea
              </button>
            </div>
          </Card>

          {/* Optional Configuration */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Project Configuration</h2>
              <span className="text-[11px] text-muted">Optional — skip any field</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Select
                label="Primary Technology Domain"
                value={primaryDomain}
                onChange={(e) => setPrimaryDomain(e.target.value)}
              >
                <option value="">Auto-detect from description</option>
                {domains.map((d) => (
                  <option key={d.slug} value={d.slug}>{d.name}</option>
                ))}
              </Select>
              <Input
                label="Project Type"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                placeholder="e.g., Full-Stack Platform, MVP, Mobile App"
              />
              <Select
                label="Experience Level"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as any)}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </Select>
              <Select
                label="Expected Complexity"
                value={complexity}
                onChange={(e) => setComplexity(e.target.value as any)}
              >
                <option value="low">Low (Small MVP / Prototype)</option>
                <option value="medium">Medium (Standard SaaS / App)</option>
                <option value="high">High (Multi-module / Hybrid)</option>
                <option value="enterprise">Enterprise (High scale / Compliance)</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Secondary Domains (Hybrid Projects)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {domains.map((d) => {
                  const active = secondaryDomains.includes(d.slug);
                  const isPrimary = d.slug === primaryDomain;
                  return (
                    <button
                      key={d.slug}
                      type="button"
                      disabled={isPrimary}
                      onClick={() => toggleSecondary(d.slug)}
                      className={`px-2.5 py-1 text-xs rounded-md border transition ${
                        isPrimary
                          ? 'opacity-40 cursor-not-allowed border-slate-300 dark:border-slate-700'
                          : active
                          ? 'bg-violet-500/15 border-violet-500/50 text-violet-600 dark:text-violet-300'
                          : 'border-slate-200 dark:border-slate-800 text-muted hover:border-brand-500/40'
                      }`}
                    >
                      {d.shortName}
                    </button>
                  );
                })}
              </div>
            </div>

            <Input
              label="Preferred Technology Stack (comma-separated)"
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              placeholder="React, Node.js, MongoDB, Tailwind CSS"
            />
            <Textarea
              label="Additional Requirements / Constraints"
              rows={2}
              value={additionalRequirements}
              onChange={(e) => setAdditionalRequirements(e.target.value)}
              placeholder="e.g., Must run in demo mode without paid APIs, mobile-responsive, GDPR-aware..."
            />
          </Card>

          {/* Domain-specific Clarification Questions */}
          {activeDomainObj && activeDomainObj.questionnaire?.length > 0 && (
            <Card className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold">
                  Clarification Questions — {activeDomainObj.name}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Answering these optional questions boosts your Idea Clarity Score and removes assumptions.
                </p>
              </div>
              <div className="space-y-3">
                {activeDomainObj.questionnaire.map((q) => (
                  <Input
                    key={q.key}
                    label={q.label}
                    value={answers[q.key] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.key]: e.target.value }))}
                    placeholder={q.placeholder || 'Optional answer'}
                  />
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Side Summary Panel */}
        <div className="space-y-4">
          <Card className="space-y-4 sticky top-24">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-500" />
              <h3 className="text-sm font-semibold">Analysis Preview</h3>
            </div>

            {preview ? (
              <div className="space-y-3">
                <div>
                  <div className="text-[11px] text-muted mb-1">Detected Domains</div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="blue" className="capitalize">
                      {preview.primaryDomain.replace(/-/g, ' ')}
                    </Badge>
                    {preview.secondaryDomains.map((sd) => (
                      <Badge key={sd} tone="violet" className="capitalize">
                        {sd.replace(/-/g, ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted mb-1">Top Tool Matches</div>
                  <div className="space-y-1.5">
                    {preview.suggestedTools.map((t) => (
                      <div key={t.slug} className="flex items-center justify-between text-xs surface-subtle px-2.5 py-1.5">
                        <span className="font-medium">{t.name}</span>
                        <span className="text-[10px] text-muted">{t.fitLabel}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted leading-relaxed">
                Click <strong>Detect Domains & Questions</strong> to preview hybrid classification before saving, or submit directly for full project analysis.
              </p>
            )}

            <Button type="submit" loading={submitting} className="w-full" size="lg">
              <Sparkles className="w-4 h-4" /> Analyze & Create Project <ArrowRight className="w-4 h-4" />
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
}
