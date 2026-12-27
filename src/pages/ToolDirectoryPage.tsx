import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Heart, ExternalLink, GitCompare, Wrench } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Footer } from '../components/layout/Footer';
import { Badge, Button, Card, EmptyState, Modal, PageHeader, Select, Skeleton } from '../components/ui';
import type { AITool } from '../types';

export function ToolDirectoryPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [tools, setTools] = useState<AITool[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('featured');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ category, sort });
      if (q.trim()) qs.set('q', q.trim());
      if (favoritesOnly && user) qs.set('favoritesOnly', 'true');
      const data = await api.get<{ tools: AITool[]; categories: string[] }>(`/tools?${qs.toString()}`);
      setTools(data.tools);
      setCategories(data.categories);
    } catch (err: any) {
      toast.error(err.message || 'Could not load AI tools.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [category, sort, favoritesOnly, user?.id]);

  const toggleFav = async (slug: string) => {
    if (!user) {
      toast.info('Sign in to save favorite AI tools.');
      return;
    }
    const res = await api.post<{ isFavorite: boolean }>(`/tools/${slug}/favorite`);
    setTools((prev) => prev.map((t) => (t.slug === slug ? { ...t, isFavorite: res.isFavorite } : t)));
    toast.success(res.isFavorite ? 'Added to favorites.' : 'Removed from favorites.');
  };

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) {
        toast.info('Compare up to 3 tools at a time.');
        return prev;
      }
      return [...prev, slug];
    });
  };

  const comparedTools = tools.filter((t) => compareSlugs.includes(t.slug));

  const content = (
    <div className="space-y-6">
      <PageHeader
        title="AI Tool Directory"
        subtitle="Curated, database-backed registry of AI coding, prototyping, ML, Web3, design, and engineering tools. Verify current vendor pricing directly on official sites."
        actions={
          compareSlugs.length >= 2 && (
            <Button onClick={() => setCompareOpen(true)}>
              <GitCompare className="w-4 h-4" /> Compare ({compareSlugs.length})
            </Button>
          )
        }
      />

      <Card className="p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search tools, tasks, or technologies (e.g., Solidity, React, ML)..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-brand-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured First</option>
            <option value="name">Name (A–Z)</option>
            <option value="category">Category</option>
          </Select>
          {user && (
            <Button
              variant={favoritesOnly ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFavoritesOnly((f) => !f)}
            >
              <Heart className="w-3.5 h-3.5" /> Favorites
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={load}>Search</Button>
        </div>
      </Card>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-52" />)}
        </div>
      ) : tools.length === 0 ? (
        <EmptyState
          icon={<Wrench className="w-6 h-6" />}
          title="No tools matched your filters"
          description="Try clearing the search query or switching back to all categories."
          action={<Button variant="secondary" onClick={() => { setQ(''); setCategory('all'); setFavoritesOnly(false); }}>Reset Filters</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool) => {
            const isComp = compareSlugs.includes(tool.slug);
            return (
              <Card key={tool.slug} className={`flex flex-col gap-3 ${isComp ? 'border-brand-500 ring-1 ring-brand-500/30' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: tool.accentColor || '#3b82f6' }}
                    >
                      {tool.iconLetter || tool.name[0]}
                    </div>
                    <div className="min-w-0">
                      <Link to={`/tools/${tool.slug}`} className="font-semibold text-sm hover:text-brand-500 truncate block">
                        {tool.name}
                      </Link>
                      <div className="text-[11px] text-muted truncate">{tool.category}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleFav(tool.slug)}
                    className={`p-1.5 rounded-lg transition ${tool.isFavorite ? 'text-rose-500 bg-rose-500/10' : 'text-muted hover:text-rose-500'}`}
                    aria-label="Toggle favorite"
                  >
                    <Heart className="w-4 h-4" fill={tool.isFavorite ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <p className="text-xs text-muted leading-relaxed line-clamp-2">{tool.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {tool.promptCompatibility?.supported && <Badge tone="blue">Prompt Template</Badge>}
                  <Badge tone="slate">{tool.pricingInfo?.model || 'Check site'}</Badge>
                </div>

                <div className="pt-2.5 mt-auto border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2">
                  <button
                    onClick={() => toggleCompare(tool.slug)}
                    className={`text-xs font-medium inline-flex items-center gap-1 ${isComp ? 'text-brand-500' : 'text-muted hover:text-slate-900 dark:hover:text-white'}`}
                  >
                    <GitCompare className="w-3.5 h-3.5" /> {isComp ? 'Added' : 'Compare'}
                  </button>
                  <div className="flex items-center gap-2">
                    <a
                      href={tool.officialWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted hover:text-brand-500 p-1"
                      title="Official Website"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <Link to={`/tools/${tool.slug}`}>
                      <Button size="sm" variant="secondary">Details</Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={compareOpen} onClose={() => setCompareOpen(false)} title="AI Tool Comparison" size="xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="py-2 pr-4 text-muted font-medium">Attribute</th>
                {comparedTools.map((t) => (
                  <th key={t.slug} className="py-2 px-3 font-semibold text-sm">{t.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              <tr>
                <td className="py-2.5 pr-4 text-muted">Category</td>
                {comparedTools.map((t) => <td key={t.slug} className="py-2.5 px-3">{t.category}</td>)}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-muted">Pricing Model</td>
                {comparedTools.map((t) => <td key={t.slug} className="py-2.5 px-3">{t.pricingInfo?.model}</td>)}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-muted">Prompt Studio</td>
                {comparedTools.map((t) => (
                  <td key={t.slug} className="py-2.5 px-3">
                    {t.promptCompatibility?.supported ? <Badge tone="emerald">Supported</Badge> : <Badge tone="slate">Companion</Badge>}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-muted align-top">Strengths</td>
                {comparedTools.map((t) => (
                  <td key={t.slug} className="py-2.5 px-3 align-top">
                    <ul className="list-disc ml-3.5 space-y-1">{t.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-muted align-top">Limitations</td>
                {comparedTools.map((t) => (
                  <td key={t.slug} className="py-2.5 px-3 align-top">
                    <ul className="list-disc ml-3.5 space-y-1">{t.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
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
