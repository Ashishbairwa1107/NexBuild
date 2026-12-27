import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Heart, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Footer } from '../components/layout/Footer';
import { Badge, Button, Card, Skeleton } from '../components/ui';
import type { AITool } from '../types';

export function ToolDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [tool, setTool] = useState<AITool | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get<{ tool: AITool }>(`/tools/${slug}`)
      .then((d) => setTool(d.tool))
      .catch(() => setTool(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const toggleFav = async () => {
    if (!user) return toast.info('Sign in to bookmark tools.');
    if (!tool) return;
    const res = await api.post<{ isFavorite: boolean }>(`/tools/${tool.slug}/favorite`);
    setTool({ ...tool, isFavorite: res.isFavorite });
    toast.success(res.isFavorite ? 'Added to favorites.' : 'Removed from favorites.');
  };

  const body = loading ? (
    <Skeleton className="h-72" />
  ) : !tool ? (
    <Card className="p-8 text-center">Tool not found. <Link to="/tools" className="text-brand-500 underline">Back to directory</Link></Card>
  ) : (
    <div className="space-y-6 max-w-4xl">
      <Link to="/tools" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-brand-500">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to AI Tool Directory
      </Link>

      <Card className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-2xl text-white text-lg font-bold flex items-center justify-center shrink-0"
            style={{ backgroundColor: tool.accentColor || '#3b82f6' }}
          >
            {tool.iconLetter || tool.name[0]}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold">{tool.name}</h1>
              <Badge tone="blue">{tool.category}</Badge>
            </div>
            <p className="text-xs text-muted">Vendor: {tool.vendor || 'Official maintainer'}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">{tool.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={toggleFav}>
            <Heart className="w-4 h-4" fill={tool.isFavorite ? 'currentColor' : 'none'} />
            {tool.isFavorite ? 'Saved' : 'Save'}
          </Button>
          <a href={tool.officialWebsite} target="_blank" rel="noreferrer">
            <Button size="sm">Official Site <ExternalLink className="w-3.5 h-3.5" /></Button>
          </a>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="space-y-2.5">
          <h2 className="text-sm font-semibold flex items-center gap-2 text-emerald-500">
            <CheckCircle2 className="w-4 h-4" /> Strengths
          </h2>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc ml-4">
            {tool.strengths.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </Card>
        <Card className="space-y-2.5">
          <h2 className="text-sm font-semibold flex items-center gap-2 text-amber-500">
            <AlertTriangle className="w-4 h-4" /> Limitations
          </h2>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc ml-4">
            {tool.limitations.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </Card>
      </div>

      <Card className="space-y-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Supported Tasks</h3>
          <div className="flex flex-wrap gap-1.5">{tool.supportedTasks.map((t) => <Badge key={t} tone="slate">{t}</Badge>)}</div>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Supported Technologies</h3>
          <div className="flex flex-wrap gap-1.5">{tool.supportedTechnologies.map((t) => <Badge key={t} tone="violet">{t}</Badge>)}</div>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Recommended Use Cases</h3>
          <ul className="list-disc ml-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
            {tool.recommendedUseCases.map((u) => <li key={u}>{u}</li>)}
          </ul>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="space-y-2">
          <h3 className="text-sm font-semibold">Pricing Information</h3>
          <Badge tone="slate">{tool.pricingInfo?.model}</Badge>
          <p className="text-xs text-muted leading-relaxed">{tool.pricingInfo?.summary}</p>
        </Card>
        <Card className="space-y-2">
          <h3 className="text-sm font-semibold">Prompt Compatibility</h3>
          {tool.promptCompatibility?.supported ? (
            <>
              <Badge tone="emerald">Supported in Prompt Studio</Badge>
              <p className="text-xs text-muted">{tool.promptCompatibility.notes}</p>
              <Link to={`/app/prompts?tool=${tool.slug}`}>
                <Button size="sm" className="mt-2"><Sparkles className="w-3.5 h-3.5" /> Open in Prompt Studio</Button>
              </Link>
            </>
          ) : (
            <>
              <Badge tone="slate">Companion Tool</Badge>
              <p className="text-xs text-muted">{tool.promptCompatibility?.notes || 'Pair with a Prompt Studio assistant to plan specifications.'}</p>
            </>
          )}
        </Card>
      </div>

      <p className="text-[11px] text-muted">{tool.verifiedNote}</p>
    </div>
  );

  if (user) return body;
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950">
      <PublicHeader />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full flex-1">{body}</main>
      <Footer />
    </div>
  );
}
