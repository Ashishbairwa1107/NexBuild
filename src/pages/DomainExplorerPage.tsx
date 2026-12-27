import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Globe, BrainCircuit, Blocks, Smartphone, Wifi, Cpu, BarChart3, ShieldCheck,
  Cloud, Gamepad2, Palette, Workflow, Monitor, CheckCircle2, ArrowRight, Layers,
} from 'lucide-react';
import { api } from '../services/api';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Footer } from '../components/layout/Footer';
import { Badge, Button, Card, Modal, PageHeader, Skeleton } from '../components/ui';
import type { TechnologyDomain } from '../types';
import { useAuth } from '../context/AuthContext';

const ICON_MAP: Record<string, any> = {
  Globe, BrainCircuit, Blocks, Smartphone, Wifi, Cpu, BarChart3, ShieldCheck,
  Cloud, Gamepad2, Palette, Workflow, Monitor,
};

export function DomainExplorerPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [domains, setDomains] = useState<TechnologyDomain[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [detail, setDetail] = useState<TechnologyDomain | null>(null);

  useEffect(() => {
    api
      .get<{ domains: TechnologyDomain[] }>('/domains')
      .then((d) => setDomains(d.domains))
      .finally(() => setLoading(false));
  }, []);

  const toggleSelect = (slug: string) => {
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const startWithSelected = () => {
    if (!selected.length) return;
    const [primary, ...rest] = selected;
    const qs = new URLSearchParams({ primary });
    if (rest.length) qs.set('secondary', rest.join(','));
    navigate(`/app/builder?${qs.toString()}`);
  };

  const content = (
    <div className="space-y-6">
      <PageHeader
        title="Technology Domain Explorer"
        subtitle="Select one domain or combine multiple domains for hybrid projects (e.g., AI/ML + Blockchain + Web Development)."
        actions={
          selected.length > 0 && (
            <Button onClick={startWithSelected}>
              <Layers className="w-4 h-4" /> Build with {selected.length} Selected <ArrowRight className="w-4 h-4" />
            </Button>
          )
        }
      />

      {selected.length > 0 && (
        <div className="surface-subtle p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-muted">Selected Hybrid Stack:</span>
            {selected.map((slug, idx) => {
              const d = domains.find((x) => x.slug === slug);
              return (
                <Badge key={slug} tone={idx === 0 ? 'blue' : 'violet'}>
                  {idx === 0 ? 'Primary: ' : ''}{d?.shortName || slug}
                </Badge>
              );
            })}
          </div>
          <Button size="sm" variant="ghost" onClick={() => setSelected([])}>Clear</Button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-44" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {domains.map((domain) => {
            const Icon = ICON_MAP[domain.icon] || Globe;
            const isSel = selected.includes(domain.slug);
            return (
              <Card
                key={domain.slug}
                className={`flex flex-col gap-3 transition-all ${
                  isSel ? 'border-brand-500 ring-1 ring-brand-500/30' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center border shrink-0"
                    style={{
                      backgroundColor: `${domain.accent}1a`,
                      borderColor: `${domain.accent}40`,
                      color: domain.accent,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSelect(domain.slug)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition inline-flex items-center gap-1 ${
                      isSel
                        ? 'bg-brand-600 text-white border-brand-500'
                        : 'bg-transparent text-muted border-slate-300 dark:border-slate-700 hover:border-brand-500/50'
                    }`}
                  >
                    {isSel && <CheckCircle2 className="w-3 h-3" />}
                    {isSel ? 'Selected' : 'Select'}
                  </button>
                </div>

                <div>
                  <h3 className="font-semibold text-sm">{domain.name}</h3>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{domain.description}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {domain.availableTechnologies.slice(0, 4).map((tech) => (
                    <Badge key={tech} tone="slate">{tech}</Badge>
                  ))}
                  {domain.availableTechnologies.length > 4 && (
                    <Badge tone="slate">+{domain.availableTechnologies.length - 4}</Badge>
                  )}
                </div>

                <div className="pt-2 mt-auto border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setDetail(domain)}
                    className="text-xs font-medium text-brand-500 hover:underline"
                  >
                    Inspect Spec & Questionnaire
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/app/builder?primary=${domain.slug}`)}
                    className="text-xs text-muted hover:text-slate-900 dark:hover:text-white"
                  >
                    Start →
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.name || 'Domain Details'}
        size="lg"
      >
        {detail && (
          <div className="space-y-5 text-sm">
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{detail.description}</p>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Available Technologies</h4>
              <div className="flex flex-wrap gap-1.5">
                {detail.availableTechnologies.map((t) => <Badge key={t} tone="blue">{t}</Badge>)}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Common Project Types</h4>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc ml-4">
                  {detail.commonProjectTypes.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Example Use Cases</h4>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc ml-4">
                  {detail.exampleUseCases.map((u) => <li key={u}>{u}</li>)}
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Specialized Questionnaire</h4>
              <div className="space-y-2">
                {detail.questionnaire.map((q) => (
                  <div key={q.key} className="surface-subtle p-3">
                    <div className="text-xs font-medium">{q.label}</div>
                    {q.placeholder && <div className="text-[11px] text-muted mt-0.5">{q.placeholder}</div>}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Prompt Generation Logic Hints</h4>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc ml-4">
                {detail.promptLogicHints.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setDetail(null)}>Close</Button>
              <Button onClick={() => navigate(`/app/builder?primary=${detail.slug}`)}>
                Build {detail.shortName} Project
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );

  if (user) return content;
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950">
      <PublicHeader />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full flex-1">{content}</main>
      <Footer />
    </div>
  );
}
