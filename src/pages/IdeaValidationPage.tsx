import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  History,
  GitCompare,
  Trash2,
  RotateCcw,
  Plus,
  Search,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Select,
  Skeleton,
  Textarea,
} from '../components/ui';
import { IdeaValidationResults } from '../components/validation/IdeaValidationResults';
import {
  DOMAIN_SLUG_MAP,
  TARGET_DOMAIN_OPTIONS,
  type IdeaValidationInput,
  type IdeaValidationRecord,
} from '../types/ideaValidation';

const EMPTY_FORM: IdeaValidationInput = {
  projectName: '',
  ideaDescription: '',
  problemStatement: '',
  targetDomain: 'Web Development',
  targetAudience: '',
  geographicTarget: 'Global',
  expectedBudget: '',
  availableTime: '',
  existingSolutions: '',
  additionalInfo: '',
};

export function IdeaValidationPage() {
  const toast = useToast();
  const navigate = useNavigate();

  const [view, setView] = useState<'form' | 'results' | 'history'>('form');
  const [form, setForm] = useState<IdeaValidationInput>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [analyzing, setAnalyzing] = useState(false);

  const [activeRecord, setActiveRecord] = useState<IdeaValidationRecord | null>(null);
  const [history, setHistory] = useState<IdeaValidationRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');

  const [deleteTarget, setDeleteTarget] = useState<IdeaValidationRecord | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const qs = new URLSearchParams();
      if (searchQ.trim()) qs.set('q', searchQ.trim());
      if (domainFilter !== 'all') qs.set('domain', domainFilter);
      const res = await api.get<{ validations: IdeaValidationRecord[] }>(
        `/idea-validation/history${qs.toString() ? `?${qs.toString()}` : ''}`
      );
      setHistory(res.validations || []);
    } catch (err: any) {
      toast.error(err.message || 'Could not load validation history.');
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [domainFilter]);

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (form.projectName.trim().length < 2) errs.projectName = 'Enter at least 2 characters.';
    if (form.ideaDescription.trim().length < 15) errs.ideaDescription = 'Describe your idea in at least 15 characters.';
    if (form.problemStatement.trim().length < 10) errs.problemStatement = 'Explain the problem in at least 10 characters.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setAnalyzing(true);
    try {
      if (editingId) {
        const res = await api.patch<{ validation: IdeaValidationRecord }>(
          `/idea-validation/${editingId}`,
          { ...form, reanalyze: true }
        );
        setActiveRecord(res.validation);
        setEditingId(null);
        toast.success(`Updated & re-analyzed! Score: ${res.validation.scores.overall}/100`);
      } else {
        const res = await api.post<{ validation: IdeaValidationRecord }>(
          '/idea-validation/analyze',
          form
        );
        setActiveRecord(res.validation);
        toast.success(`Idea validated! Overall score: ${res.validation.scores.overall}/100`);
      }
      setView('results');
      loadHistory();
    } catch (err: any) {
      toast.error(err.message || 'Validation failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReanalyzeActive = async () => {
    if (!activeRecord) return;
    setAnalyzing(true);
    try {
      const res = await api.patch<{ validation: IdeaValidationRecord }>(
        `/idea-validation/${activeRecord._id}`,
        { reanalyze: true }
      );
      setActiveRecord(res.validation);
      loadHistory();
      toast.success(`Re-analyzed! Score: ${res.validation.scores.overall}/100`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const startEditActive = () => {
    if (!activeRecord) return;
    setForm({
      projectName: activeRecord.projectName,
      ideaDescription: activeRecord.ideaDescription,
      problemStatement: activeRecord.problemStatement,
      targetDomain: activeRecord.targetDomain,
      targetAudience: activeRecord.inputs.targetAudience || '',
      geographicTarget: activeRecord.inputs.geographicTarget || 'Global',
      expectedBudget: activeRecord.inputs.expectedBudget || '',
      availableTime: activeRecord.inputs.availableTime || '',
      existingSolutions: activeRecord.inputs.existingSolutions || '',
      additionalInfo: activeRecord.inputs.additionalInfo || '',
    });
    setEditingId(activeRecord._id);
    setView('form');
  };

  const handleConvertToBlueprint = () => {
    if (!activeRecord) return;
    const primarySlug = DOMAIN_SLUG_MAP[activeRecord.targetDomain] || 'web-development';
    const extraNotes = [
      `Problem Statement: ${activeRecord.problemStatement}`,
      activeRecord.inputs.targetAudience ? `Target Audience: ${activeRecord.inputs.targetAudience}` : '',
      `Geographic Scope: ${activeRecord.inputs.geographicTarget}`,
      activeRecord.inputs.expectedBudget ? `Budget: ${activeRecord.inputs.expectedBudget}` : '',
      activeRecord.inputs.availableTime ? `Timeline: ${activeRecord.inputs.availableTime}` : '',
      `Validation Score: ${activeRecord.scores.overall}/100 (${activeRecord.recommendation.decision})`,
      activeRecord.actionableRecommendations.mvpFeatures?.mustHave?.length
        ? `MVP Must-Haves: ${activeRecord.actionableRecommendations.mvpFeatures.mustHave.join('; ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    navigate('/app/builder', {
      state: {
        fromValidation: {
          name: activeRecord.projectName,
          description: activeRecord.ideaDescription,
          primaryDomain: primarySlug,
          additionalRequirements: extraNotes,
          preferredStack: activeRecord.analysis.technicalFeasibility?.requiredTechnologies || [],
        },
      },
    });
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) {
        toast.info('Select exactly 2 analyses to compare side-by-side.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedItems = history.filter((h) => compareIds.includes(h._id));
  const compareChartData =
    comparedItems.length === 2
      ? [
          { metric: 'Problem', A: comparedItems[0].scores.problemClarity, B: comparedItems[1].scores.problemClarity },
          { metric: 'Feasibility', A: comparedItems[0].scores.technicalFeasibility, B: comparedItems[1].scores.technicalFeasibility },
          { metric: 'Uniqueness', A: comparedItems[0].scores.uniqueness, B: comparedItems[1].scores.uniqueness },
          { metric: 'Market', A: comparedItems[0].scores.marketPotential, B: comparedItems[1].scores.marketPotential },
          { metric: 'Readiness', A: comparedItems[0].scores.developmentReadiness, B: comparedItems[1].scores.developmentReadiness },
          { metric: 'Overall', A: comparedItems[0].scores.overall, B: comparedItems[1].scores.overall },
        ]
      : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Idea Validation Engine"
        subtitle="Validate your idea before you build it."
        badge={<Badge tone="violet">Weighted Scoring</Badge>}
        actions={
          <div className="flex flex-wrap gap-2 no-print">
            <Button
              size="sm"
              variant={view === 'form' ? 'primary' : 'secondary'}
              onClick={() => {
                setEditingId(null);
                setView('form');
              }}
            >
              <Plus className="w-3.5 h-3.5" /> New Analysis
            </Button>
            {activeRecord && (
              <Button
                size="sm"
                variant={view === 'results' ? 'primary' : 'secondary'}
                onClick={() => setView('results')}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Current Results
              </Button>
            )}
            <Button
              size="sm"
              variant={view === 'history' ? 'primary' : 'secondary'}
              onClick={() => {
                setView('history');
                loadHistory();
              }}
            >
              <History className="w-3.5 h-3.5" /> History ({history.length})
            </Button>
          </div>
        }
      />

      {/* VIEW 1: INPUT FORM */}
      {view === 'form' && (
        <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">
                  {editingId ? 'Edit & Re-Analyze Idea' : 'Core Idea Details (Required)'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      projectName: 'SmartShelf Inventory Assistant',
                      ideaDescription:
                        'A lightweight web and mobile inventory tracker with automated low-stock alerts, barcode scanning, and weekly demand summaries for independent local pharmacies.',
                      problemStatement:
                        'Small independent pharmacies lose sales and waste expired stock every week because they track inventory manually in spreadsheets without automated reorder warnings.',
                      targetDomain: 'Web Development',
                      targetAudience: 'Independent pharmacy owners, store managers',
                      geographicTarget: 'National',
                      expectedBudget: '$50–$150/month hosting & tools',
                      availableTime: '8 weeks (2 developers, part-time)',
                      existingSolutions: 'Excel spreadsheets, legacy POS inventory modules',
                      additionalInfo: 'Must support quick CSV import, role permissions for staff, and reliable mobile browser UI.',
                    });
                    setFormErrors({});
                  }}
                  className="text-xs text-brand-500 hover:underline"
                >
                  Load sample idea
                </button>
              </div>

              <Input
                label="Project / Idea Name *"
                value={form.projectName}
                onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                placeholder="e.g., SmartShelf Inventory Assistant"
                error={formErrors.projectName}
                required
              />

              <Textarea
                label="Describe Your Idea *"
                rows={4}
                value={form.ideaDescription}
                onChange={(e) => setForm({ ...form, ideaDescription: e.target.value })}
                placeholder="Explain what your product does, key workflows, and how users interact with it..."
                error={formErrors.ideaDescription}
                required
              />

              <Textarea
                label="Problem Statement *"
                rows={3}
                value={form.problemStatement}
                onChange={(e) => setForm({ ...form, problemStatement: e.target.value })}
                placeholder="What concrete pain point happens today, how often, and what does it cost users?"
                error={formErrors.problemStatement}
                required
              />

              <Select
                label="Target Domain *"
                value={form.targetDomain}
                onChange={(e) => setForm({ ...form, targetDomain: e.target.value })}
              >
                {TARGET_DOMAIN_OPTIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </Select>
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Context & Constraints (Optional)</h2>
                <span className="text-[11px] text-muted">Improves Development Readiness score</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Target Audience"
                  value={form.targetAudience}
                  onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                  placeholder="e.g., Freelance designers, SMB owners"
                />
                <Select
                  label="Geographic Target"
                  value={form.geographicTarget}
                  onChange={(e) =>
                    setForm({ ...form, geographicTarget: e.target.value as IdeaValidationInput['geographicTarget'] })
                  }
                >
                  <option value="Local">Local</option>
                  <option value="National">National</option>
                  <option value="Global">Global</option>
                </Select>
                <Input
                  label="Expected Budget"
                  value={form.expectedBudget}
                  onChange={(e) => setForm({ ...form, expectedBudget: e.target.value })}
                  placeholder="e.g., $0–$50/mo MVP budget"
                />
                <Input
                  label="Available Development Time"
                  value={form.availableTime}
                  onChange={(e) => setForm({ ...form, availableTime: e.target.value })}
                  placeholder="e.g., 6 weeks, 20 hrs/week"
                />
              </div>

              <Input
                label="Existing Solutions / Known Competitors"
                value={form.existingSolutions}
                onChange={(e) => setForm({ ...form, existingSolutions: e.target.value })}
                placeholder="Comma-separated tools or manual workarounds users rely on today"
              />

              <Textarea
                label="Additional Information"
                rows={2}
                value={form.additionalInfo}
                onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
                placeholder="Compliance needs, hardware constraints, integrations, or target launch date..."
              />
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <Card className="space-y-4 sticky top-24">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-semibold">Scoring Formula</h3>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  ['Problem Clarity', '25%'],
                  ['Technical Feasibility', '25%'],
                  ['Uniqueness', '20%'],
                  ['Market Potential', '20%'],
                  ['Development Readiness', '10%'],
                ].map(([label, pct]) => (
                  <div key={label} className="flex items-center justify-between surface-subtle px-3 py-2">
                    <span className="text-slate-600 dark:text-slate-300">{label}</span>
                    <span className="font-mono font-semibold text-brand-500">{pct}</span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-muted leading-relaxed">
                Uses your configured AI provider when available, or clearly labeled Template/Demo Mode with transparent heuristic scoring and zero fabricated competitor stats.
              </p>

              <div className="space-y-2 pt-1">
                <Button type="submit" loading={analyzing} className="w-full" size="lg">
                  <Sparkles className="w-4 h-4" />
                  {editingId ? 'Save & Re-Analyze Idea' : 'Analyze My Idea'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    setForm(EMPTY_FORM);
                    setEditingId(null);
                    setFormErrors({});
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Form
                </Button>
              </div>
            </Card>
          </div>
        </form>
      )}

      {/* VIEW 2: RESULTS */}
      {view === 'results' && activeRecord && (
        <IdeaValidationResults
          record={activeRecord}
          onEdit={startEditActive}
          onReanalyze={handleReanalyzeActive}
          reanalyzing={analyzing}
          onConvertToBlueprint={handleConvertToBlueprint}
        />
      )}

      {/* VIEW 3: HISTORY & COMPARE */}
      {view === 'history' && (
        <div className="space-y-4">
          <Card className="p-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadHistory()}
                placeholder="Search saved idea validations..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)}>
                <option value="all">All Domains</option>
                {TARGET_DOMAIN_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </Select>
              <Button size="sm" variant="secondary" onClick={loadHistory}>Filter</Button>
              {compareIds.length === 2 && (
                <Button size="sm" onClick={() => setCompareOpen(true)}>
                  <GitCompare className="w-3.5 h-3.5" /> Compare Selected (2)
                </Button>
              )}
            </div>
          </Card>

          {historyLoading ? (
            <Skeleton className="h-48" />
          ) : history.length === 0 ? (
            <EmptyState
              icon={<History className="w-6 h-6" />}
              title="No saved idea validations yet"
              description="Submit an idea to evaluate problem clarity, feasibility, uniqueness, competitors, and missing requirements."
              action={<Button onClick={() => setView('form')}>Validate Your First Idea</Button>}
            />
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {history.map((item) => {
                const isSelected = compareIds.includes(item._id);
                return (
                  <Card
                    key={item._id}
                    className={`flex flex-col gap-3 ${isSelected ? 'border-brand-500 ring-1 ring-brand-500/30' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          onClick={() => { setActiveRecord(item); setView('results'); }}
                          className="font-semibold text-base hover:text-brand-500 text-left truncate block"
                        >
                          {item.projectName}
                        </button>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          <Badge tone="blue">{item.targetDomain}</Badge>
                          <Badge tone={item.recommendation.decision === 'Build the MVP' ? 'emerald' : 'amber'}>
                            {item.recommendation.decision}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-bold">{item.scores.overall}/100</div>
                        <div className="text-[10px] text-muted">{item.scores.interpretation}</div>
                      </div>
                    </div>
                    <p className="text-xs text-muted line-clamp-2">{item.ideaDescription}</p>
                    <div className="pt-2.5 mt-auto border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2">
                      <button
                        onClick={() => toggleCompare(item._id)}
                        className={`text-xs font-medium inline-flex items-center gap-1 ${
                          isSelected ? 'text-brand-500' : 'text-muted hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <GitCompare className="w-3.5 h-3.5" /> {isSelected ? 'Selected' : 'Compare'}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteTarget(item)}
                          aria-label="Delete validation"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => { setActiveRecord(item); setView('results'); }}
                        >
                          Open Report
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Compare Modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare Idea Validations"
        size="xl"
      >
        {comparedItems.length === 2 && (
          <div className="space-y-5">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compareChartData}>
                  <XAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="A" name={comparedItems[0].projectName} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="B" name={comparedItems[1].projectName} fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 pr-4 text-muted">Dimension</th>
                    <th className="py-2 px-3">{comparedItems[0].projectName}</th>
                    <th className="py-2 px-3">{comparedItems[1].projectName}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  <tr>
                    <td className="py-2 pr-4 text-muted">Overall Score</td>
                    <td className="py-2 px-3 font-bold">{comparedItems[0].scores.overall}/100 ({comparedItems[0].scores.interpretation})</td>
                    <td className="py-2 px-3 font-bold">{comparedItems[1].scores.overall}/100 ({comparedItems[1].scores.interpretation})</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-muted">Recommendation</td>
                    <td className="py-2 px-3">{comparedItems[0].recommendation.decision}</td>
                    <td className="py-2 px-3">{comparedItems[1].recommendation.decision}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-muted">Domain / Reach</td>
                    <td className="py-2 px-3">{comparedItems[0].targetDomain} · {comparedItems[0].inputs.geographicTarget}</td>
                    <td className="py-2 px-3">{comparedItems[1].targetDomain} · {comparedItems[1].inputs.geographicTarget}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-muted">MVP Feasibility</td>
                    <td className="py-2 px-3">{comparedItems[0].analysis.businessFeasibility.mvpFeasibility}</td>
                    <td className="py-2 px-3">{comparedItems[1].analysis.businessFeasibility.mvpFeasibility}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Validation Analysis"
        message={`Permanently delete the saved validation report for "${deleteTarget?.projectName}"?`}
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleteTarget) return;
          await api.delete(`/idea-validation/${deleteTarget._id}`);
          if (activeRecord?._id === deleteTarget._id) {
            setActiveRecord(null);
            setView('history');
          }
          setCompareIds((prev) => prev.filter((id) => id !== deleteTarget._id));
          setDeleteTarget(null);
          toast.success('Validation report deleted.');
          loadHistory();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
