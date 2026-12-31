import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Copy,
  Edit3,
  HelpCircle,
  Lightbulb,
  Printer,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
  Users,
  Briefcase,
  Cpu,
  Layers,
  ListChecks,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { Badge, Button, Card, ClarityGauge, ModeBadge } from '../ui';
import { useToast } from '../../context/ToastContext';
import type { IdeaValidationRecord } from '../../types/ideaValidation';

type TabKey =
  | 'summary'
  | 'problem'
  | 'audience'
  | 'competitors'
  | 'missing'
  | 'technical'
  | 'uniqueness'
  | 'business'
  | 'risks'
  | 'recommendations'
  | 'next';

const TABS: Array<{ key: TabKey; label: string; icon: any }> = [
  { key: 'summary', label: 'Executive Summary', icon: Sparkles },
  { key: 'problem', label: 'Problem Validation', icon: Target },
  { key: 'audience', label: 'Target Audience', icon: Users },
  { key: 'competitors', label: 'Competitors', icon: Layers },
  { key: 'missing', label: 'Missing Reqs', icon: ListChecks },
  { key: 'technical', label: 'Technical Feasibility', icon: Cpu },
  { key: 'uniqueness', label: 'Uniqueness', icon: Lightbulb },
  { key: 'business', label: 'Business Potential', icon: Briefcase },
  { key: 'risks', label: 'Risk Assessment', icon: ShieldAlert },
  { key: 'recommendations', label: 'Recommendations', icon: TrendingUp },
  { key: 'next', label: 'Next Steps', icon: ArrowRight },
];

export function IdeaValidationResults({
  record,
  onEdit,
  onReanalyze,
  reanalyzing,
  onConvertToBlueprint,
}: {
  record: IdeaValidationRecord;
  onEdit: () => void;
  onReanalyze: () => void;
  reanalyzing: boolean;
  onConvertToBlueprint: () => void;
}) {
  const toast = useToast();
  const [tab, setTab] = useState<TabKey>('summary');
  const [reqFilter, setReqFilter] = useState('All');
  const [expandedReq, setExpandedReq] = useState<number | null>(0);

  const { scores, recommendation, analysis } = record;

  const radarData = [
    { metric: 'Problem', score: scores.problemClarity },
    { metric: 'Feasibility', score: scores.technicalFeasibility },
    { metric: 'Uniqueness', score: scores.uniqueness },
    { metric: 'Market', score: scores.marketPotential },
    { metric: 'Readiness', score: scores.developmentReadiness },
  ];

  const scoreMetrics = [
    { key: 'problemClarity', label: 'Problem Clarity', score: scores.problemClarity, weight: scores.weights.problemClarity },
    { key: 'technicalFeasibility', label: 'Technical Feasibility', score: scores.technicalFeasibility, weight: scores.weights.technicalFeasibility },
    { key: 'uniqueness', label: 'Uniqueness', score: scores.uniqueness, weight: scores.weights.uniqueness },
    { key: 'marketPotential', label: 'Market Potential', score: scores.marketPotential, weight: scores.weights.marketPotential },
    { key: 'developmentReadiness', label: 'Development Readiness', score: scores.developmentReadiness, weight: scores.weights.developmentReadiness },
  ];

  const recTone =
    recommendation.decision === 'Build the MVP'
      ? 'emerald'
      : recommendation.decision === 'Refine the idea first'
      ? 'blue'
      : recommendation.decision === 'Conduct more market research'
      ? 'amber'
      : 'rose';

  const reqCategories = ['All', ...Array.from(new Set((record.missingRequirements || []).map((r) => r.category)))];
  const filteredReqs =
    reqFilter === 'All'
      ? record.missingRequirements || []
      : (record.missingRequirements || []).filter((r) => r.category === reqFilter);

  const copyRecommendations = async () => {
    const lines = [
      `Idea Validation Report: ${record.projectName}`,
      `Overall Score: ${scores.overall}/100 (${scores.interpretation})`,
      `AI Recommendation: ${recommendation.decision}`,
      `Rationale: ${recommendation.rationale}`,
      '',
      'Top 5 Improvements:',
      ...(record.actionableRecommendations.topImprovements || []).map((x, i) => `${i + 1}. ${x.title} — ${x.detail}`),
      '',
      'MVP Must-Have Features:',
      ...(record.actionableRecommendations.mvpFeatures?.mustHave || []).map((f) => `- ${f}`),
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    toast.success('Recommendations copied to clipboard.');
  };

  const importanceTone = (imp: string) =>
    imp === 'Critical' ? 'rose' : imp === 'High' ? 'amber' : imp === 'Medium' ? 'blue' : 'slate';

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-lg font-semibold">{record.projectName}</h2>
          <Badge tone="blue">{record.targetDomain}</Badge>
          <Badge tone="slate">{record.inputs.geographicTarget}</Badge>
          <ModeBadge mode={record.generationMode} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={onEdit}>
            <Edit3 className="w-3.5 h-3.5" /> Edit Idea
          </Button>
          <Button size="sm" variant="secondary" loading={reanalyzing} onClick={onReanalyze}>
            <RefreshCw className="w-3.5 h-3.5" /> Re-analyze
          </Button>
          <Button size="sm" variant="secondary" onClick={copyRecommendations}>
            <Copy className="w-3.5 h-3.5" /> Copy Recommendations
          </Button>
          <Button size="sm" variant="secondary" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" /> Export PDF
          </Button>
          <Button size="sm" onClick={onConvertToBlueprint}>
            Convert Idea into Project Blueprint <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {record.validationWarnings?.length ? (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300">
          {record.validationWarnings.join(' ')}
        </div>
      ) : null}

      {/* Prominent AI Recommendation Card */}
      <Card
        className={`border-l-4 ${
          recTone === 'emerald'
            ? 'border-l-emerald-500'
            : recTone === 'blue'
            ? 'border-l-blue-500'
            : recTone === 'amber'
            ? 'border-l-amber-500'
            : 'border-l-rose-500'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] uppercase font-semibold tracking-wider text-muted">
                AI Recommendation
              </span>
              <Badge tone={recTone}>{recommendation.decision}</Badge>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-3xl">
              {recommendation.rationale}
            </p>
            {recommendation.disclaimer && (
              <p className="text-[11px] text-muted">{recommendation.disclaimer}</p>
            )}
          </div>
          <Button className="shrink-0 no-print" onClick={onConvertToBlueprint}>
            Convert Idea into Project Blueprint <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      {/* Weighted Validation Score Dashboard */}
      <Card className="space-y-5">
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-3 flex flex-col items-center text-center gap-2">
            <ClarityGauge score={scores.overall} size={118} />
            <div className="text-sm font-semibold">Overall Validation Score</div>
            <Badge tone={scores.overall >= 80 ? 'emerald' : scores.overall >= 60 ? 'blue' : scores.overall >= 40 ? 'amber' : 'rose'}>
              {scores.interpretation}
            </Badge>
            <p className="text-[11px] text-muted">
              Transparent weighted average — not a guaranteed market prediction.
            </p>
          </div>

          <div className="lg:col-span-5 grid sm:grid-cols-2 gap-3">
            {scoreMetrics.map((m) => (
              <div key={m.key} className="surface-subtle p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium truncate">{m.label}</span>
                  <span className="font-mono font-semibold">{m.score}/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-navy-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      m.score >= 80 ? 'bg-emerald-500' : m.score >= 60 ? 'bg-blue-500' : m.score >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${m.score}%` }}
                  />
                </div>
                <div className="text-[10px] text-muted">Weight: {m.weight}%</div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1120',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.28} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-emerald-500">Key Strengths</h4>
            <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {(scores.strengths || []).map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-amber-500">Key Weaknesses / Gaps</h4>
            <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {(scores.weaknesses || []).map((w) => (
                <li key={w} className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {/* Section Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-print">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap border transition ${
              tab === key
                ? 'bg-brand-600 text-white border-brand-500'
                : 'bg-white dark:bg-navy-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-brand-500/40'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" /> {label}
          </button>
        ))}
      </div>

      {/* 1. Executive Summary */}
      {tab === 'summary' && (
        <Card className="space-y-4">
          <h3 className="text-base font-semibold">Executive Summary</h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{analysis.executiveSummary}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {scoreMetrics.map((m) => (
              <div key={m.key} className="surface-subtle p-3 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{m.label}</span>
                  <span>{m.score}/100</span>
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  {scores.explanations?.[m.key] || 'Evaluated from submitted idea details.'}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 2. Problem Validation */}
      {tab === 'problem' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base font-semibold">Problem Validation</h3>
            <Badge tone="blue">Problem Clarity: {analysis.problemValidation.clarityScore}/100</Badge>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300">
            {analysis.problemValidation.evidenceDisclaimer}
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {[
              { label: 'Problem Solved', value: analysis.problemValidation.problemSolved },
              { label: 'Relevance Check', value: analysis.problemValidation.isRealAndRelevant },
              { label: 'Who Experiences It', value: analysis.problemValidation.whoExperiencesIt },
              { label: 'Severity', value: analysis.problemValidation.severity },
              { label: 'Frequency', value: analysis.problemValidation.frequency },
              { label: 'If Left Unsolved', value: analysis.problemValidation.unsolvedImpact },
            ].map((item) => (
              <div key={item.label} className="surface-subtle p-3.5 space-y-1">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-muted">{item.label}</div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{item.value}</p>
              </div>
            ))}
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Real-World Use-Case Examples</h4>
            <ul className="list-disc ml-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {(analysis.problemValidation.realWorldUseCases || []).map((u) => <li key={u}>{u}</li>)}
            </ul>
          </div>
          <p className="text-xs text-muted border-t border-slate-200 dark:border-slate-800 pt-3">
            {analysis.problemValidation.summary}
          </p>
        </Card>
      )}

      {/* 3. Target Audience */}
      {tab === 'audience' && (
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { title: 'Primary Target Users', items: analysis.targetAudience.primaryUsers, tone: 'blue' as const },
            { title: 'Secondary Target Users', items: analysis.targetAudience.secondaryUsers, tone: 'violet' as const },
            { title: 'Potential Customers', items: analysis.targetAudience.potentialCustomers, tone: 'emerald' as const },
            { title: 'Pain Points', items: analysis.targetAudience.painPoints, tone: 'rose' as const },
            { title: 'Expected Benefits', items: analysis.targetAudience.expectedBenefits, tone: 'cyan' as const },
            { title: 'Adoption Barriers', items: analysis.targetAudience.adoptionBarriers, tone: 'amber' as const },
          ].map((group) => (
            <Card key={group.title} className="space-y-2.5">
              <Badge tone={group.tone}>{group.title}</Badge>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc ml-4">
                {(group.items || []).map((i) => <li key={i}>{i}</li>)}
              </ul>
            </Card>
          ))}
          <Card className="md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">Characteristics</h4>
            <p className="text-sm text-slate-700 dark:text-slate-300">{analysis.targetAudience.characteristics}</p>
          </Card>
        </div>
      )}

      {/* 4. Competitor Analysis */}
      {tab === 'competitors' && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300">
            {analysis.competitorDisclaimer}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {(record.competitors || []).map((c, idx) => (
              <Card key={`${c.name}-${idx}`} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-sm">{c.name}</h4>
                    <div className="text-[11px] text-muted">{c.positioning}</div>
                  </div>
                  <Badge
                    tone={
                      c.verificationStatus === 'verified'
                        ? 'emerald'
                        : c.verificationStatus === 'user_provided'
                        ? 'blue'
                        : 'amber'
                    }
                  >
                    {c.verificationStatus === 'verified'
                      ? 'Verified'
                      : c.verificationStatus === 'user_provided'
                      ? 'User Provided'
                      : 'Preliminary Suggestion'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{c.description}</p>
                <div className="text-xs">
                  <span className="font-medium">Main Functionality:</span>{' '}
                  <span className="text-muted">{c.mainFunctionality}</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5 text-[11px]">
                  <div className="surface-subtle p-2.5">
                    <div className="font-semibold text-emerald-500 mb-1">Strengths</div>
                    <ul className="list-disc ml-3.5 space-y-0.5 text-muted">
                      {(c.strengths || []).map((s) => <li key={s}>{s}</li>)}
                    </ul>
                  </div>
                  <div className="surface-subtle p-2.5">
                    <div className="font-semibold text-rose-500 mb-1">Weaknesses</div>
                    <ul className="list-disc ml-3.5 space-y-0.5 text-muted">
                      {(c.weaknesses || []).map((w) => <li key={w}>{w}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="text-xs border-t border-slate-100 dark:border-slate-800/70 pt-2">
                  <span className="font-semibold text-brand-500">How to Differentiate:</span>{' '}
                  <span className="text-slate-600 dark:text-slate-300">{c.differentiation}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 5. Missing Requirements */}
      {tab === 'missing' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {reqCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setReqFilter(cat)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                  reqFilter === cat
                    ? 'bg-brand-600 text-white border-brand-500'
                    : 'border-slate-200 dark:border-slate-800 text-muted hover:border-brand-500/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredReqs.map((r, idx) => (
              <div key={`${r.title}-${idx}`} className="surface-card overflow-hidden">
                <button
                  onClick={() => setExpandedReq(expandedReq === idx ? null : idx)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <span className="font-semibold text-sm">{r.title}</span>
                    <Badge tone="slate">{r.category}</Badge>
                    <Badge tone={importanceTone(r.importance)}>{r.importance}</Badge>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-muted shrink-0 transition-transform ${expandedReq === idx ? 'rotate-180' : ''}`} />
                </button>
                {expandedReq === idx && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800/70 space-y-2 text-xs">
                    <p className="text-slate-700 dark:text-slate-300"><strong>Explanation:</strong> {r.explanation}</p>
                    <p className="text-slate-600 dark:text-slate-300"><strong>Why It Matters:</strong> {r.whyItMatters}</p>
                    <p className="text-emerald-600 dark:text-emerald-400"><strong>Recommended Implementation:</strong> {r.recommendedImplementation}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <Card className="space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-brand-500" />
              Questions You Should Answer Before Development
            </h3>
            <ol className="list-decimal ml-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              {(analysis.unansweredQuestions || []).map((q) => <li key={q}>{q}</li>)}
            </ol>
          </Card>
        </div>
      )}

      {/* 6. Technical Feasibility */}
      {tab === 'technical' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base font-semibold">Technical Feasibility Analysis</h3>
            <Badge tone="blue">Score: {analysis.technicalFeasibility.score}/100 ({analysis.technicalFeasibility.complexity})</Badge>
          </div>
          <p className="text-xs text-muted">{analysis.technicalFeasibility.scoreRationale}</p>
          <div className="grid md:grid-cols-2 gap-3 text-xs">
            <div className="surface-subtle p-3.5 space-y-1.5">
              <div className="font-semibold">Required Technologies</div>
              <div className="flex flex-wrap gap-1.5">
                {(analysis.technicalFeasibility.requiredTechnologies || []).map((t) => <Badge key={t} tone="violet">{t}</Badge>)}
              </div>
            </div>
            <div className="surface-subtle p-3.5 space-y-1">
              <div className="font-semibold">Hardware / Software Needs</div>
              <p className="text-muted">{analysis.technicalFeasibility.hardwareOrSoftware}</p>
            </div>
            <div className="surface-subtle p-3.5 space-y-1">
              <div className="font-semibold">AI / ML Dependency</div>
              <p className="text-muted">{analysis.technicalFeasibility.aiMlDependency}</p>
            </div>
            <div className="surface-subtle p-3.5 space-y-1">
              <div className="font-semibold">Infrastructure Requirements</div>
              <p className="text-muted">{analysis.technicalFeasibility.infrastructureRequirements}</p>
            </div>
            <div className="surface-subtle p-3.5 space-y-1">
              <div className="font-semibold text-amber-500">Technical Risks</div>
              <ul className="list-disc ml-4 text-muted space-y-0.5">
                {(analysis.technicalFeasibility.risks || []).map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
            <div className="surface-subtle p-3.5 space-y-1">
              <div className="font-semibold">Scalability Challenges</div>
              <ul className="list-disc ml-4 text-muted space-y-0.5">
                {(analysis.technicalFeasibility.scalabilityChallenges || []).map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* 7. Uniqueness Analysis */}
      {tab === 'uniqueness' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base font-semibold">Uniqueness & Innovation Analysis</h3>
            <Badge tone="violet">Differentiation: {analysis.uniquenessAnalysis.score}/100</Badge>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300">
            {analysis.uniquenessAnalysis.disclaimer}
          </div>
          <div className="grid md:grid-cols-2 gap-3 text-xs">
            <div className="surface-subtle p-3.5 space-y-1"><div className="font-semibold">What Makes It Different</div><p className="text-muted">{analysis.uniquenessAnalysis.whatMakesItDifferent}</p></div>
            <div className="surface-subtle p-3.5 space-y-1"><div className="font-semibold">New Approach</div><p className="text-muted">{analysis.uniquenessAnalysis.newApproach}</p></div>
            <div className="surface-subtle p-3.5 space-y-1"><div className="font-semibold">Improves Existing Solutions</div><p className="text-muted">{analysis.uniquenessAnalysis.improvesExisting}</p></div>
            <div className="surface-subtle p-3.5 space-y-1"><div className="font-semibold">Generic Risk</div><p className="text-muted">{analysis.uniquenessAnalysis.genericRisk}</p></div>
          </div>
          <div>
            <div className="text-xs font-semibold mb-2">Features That Boost Differentiation</div>
            <ul className="list-disc ml-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              {(analysis.uniquenessAnalysis.innovativeFeatures || []).map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
          <div className="text-xs border-t border-slate-200 dark:border-slate-800 pt-3">
            <strong>Potential Competitive Advantage:</strong>{' '}
            <span className="text-muted">{analysis.uniquenessAnalysis.competitiveAdvantage}</span>
          </div>
        </Card>
      )}

      {/* 8. Business Potential */}
      {tab === 'business' && (
        <Card className="space-y-4">
          <h3 className="text-base font-semibold">Business & Practical Feasibility</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="surface-subtle p-3.5"><div className="text-muted">Estimated Effort</div><div className="font-semibold mt-1">{analysis.businessFeasibility.estimatedEffort}</div></div>
            <div className="surface-subtle p-3.5"><div className="text-muted">Approximate Cost</div><div className="font-semibold mt-1">{analysis.businessFeasibility.approximateCost}</div></div>
            <div className="surface-subtle p-3.5"><div className="text-muted">MVP Feasibility</div><div className="font-semibold mt-1">{analysis.businessFeasibility.mvpFeasibility}</div></div>
          </div>
          <div className="grid md:grid-cols-2 gap-3 text-xs">
            <div className="surface-subtle p-3.5 space-y-1">
              <div className="font-semibold">Possible Monetization Models</div>
              <ul className="list-disc ml-4 text-muted space-y-0.5">{(analysis.businessFeasibility.monetizationModels || []).map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
            <div className="surface-subtle p-3.5 space-y-1">
              <div className="font-semibold">Operational Challenges</div>
              <ul className="list-disc ml-4 text-muted space-y-0.5">{(analysis.businessFeasibility.operationalChallenges || []).map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-navy-850 border border-slate-200 dark:border-slate-800 text-[11px] text-muted space-y-1">
            <div className="font-semibold text-slate-700 dark:text-slate-300">Estimate Assumptions</div>
            <ul className="list-disc ml-4 space-y-0.5">{(analysis.businessFeasibility.assumptions || []).map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
        </Card>
      )}

      {/* 9. Risk Assessment */}
      {tab === 'risks' && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-muted">
              <tr>
                <th className="p-3.5">Area</th>
                <th className="p-3.5">Risk</th>
                <th className="p-3.5">Severity</th>
                <th className="p-3.5">Mitigation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {(analysis.riskAssessment || []).map((r, i) => (
                <tr key={i}>
                  <td className="p-3.5 font-semibold whitespace-nowrap">{r.area}</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">{r.risk}</td>
                  <td className="p-3.5"><Badge tone={r.severity === 'High' ? 'rose' : 'amber'}>{r.severity}</Badge></td>
                  <td className="p-3.5 text-muted">{r.mitigation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* 10. Actionable Recommendations */}
      {tab === 'recommendations' && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h3 className="text-sm font-semibold">Top 5 Improvements</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {(record.actionableRecommendations.topImprovements || []).map((imp, idx) => (
                <div key={imp.title} className="surface-subtle p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{idx + 1}. {imp.title}</span>
                    <Badge tone={imp.impact === 'High' ? 'emerald' : 'blue'}>{imp.impact}</Badge>
                  </div>
                  <p className="text-xs text-muted">{imp.detail}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid md:grid-cols-3 gap-4">
            <Card className="space-y-2">
              <Badge tone="emerald">Must-Have (MVP)</Badge>
              <ul className="list-disc ml-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {(record.actionableRecommendations.mvpFeatures?.mustHave || []).map((f) => <li key={f}>{f}</li>)}
              </ul>
            </Card>
            <Card className="space-y-2">
              <Badge tone="blue">Should-Have</Badge>
              <ul className="list-disc ml-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {(record.actionableRecommendations.mvpFeatures?.shouldHave || []).map((f) => <li key={f}>{f}</li>)}
              </ul>
            </Card>
            <Card className="space-y-2">
              <Badge tone="violet">Future Features</Badge>
              <ul className="list-disc ml-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {(record.actionableRecommendations.mvpFeatures?.future || []).map((f) => <li key={f}>{f}</li>)}
              </ul>
            </Card>
          </div>
        </div>
      )}

      {/* 11. Next Steps & Roadmap */}
      {tab === 'next' && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h3 className="text-sm font-semibold">Practical Development Roadmap</h3>
            <div className="grid md:grid-cols-5 gap-3">
              {(record.actionableRecommendations.roadmap || []).map((p) => (
                <div key={p.phase} className="surface-subtle p-3 space-y-1.5">
                  <div className="text-[10px] font-mono text-brand-500 font-semibold">{p.phase} · {p.duration}</div>
                  <div className="text-xs font-semibold">{p.title}</div>
                  <ul className="list-disc ml-3.5 text-[11px] text-muted space-y-0.5">
                    {(p.tasks || []).map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-semibold">Ready to Move Into Engineering?</h3>
              <p className="text-xs text-muted">
                Convert this validated idea directly into a Project Blueprint with pre-filled domain, problem statement, and requirements.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button variant="secondary" onClick={copyRecommendations}>
                <Copy className="w-4 h-4" /> Copy Recommendations
              </Button>
              <Button onClick={onConvertToBlueprint}>
                Convert Idea into Project Blueprint <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
