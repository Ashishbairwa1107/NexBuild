import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Layers,
  Network,
  GitBranch,
  Wrench,
  FileCode2,
  Check,
  ChevronDown,
  ShieldCheck,
  Rocket,
  GraduationCap,
  Code2,
  Briefcase,
  BrainCircuit,
  Blocks,
  Globe,
  Smartphone,
  Wifi,
  Cpu,
} from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Footer } from '../components/layout/Footer';
import { Badge, Button, Card } from '../components/ui';
import { api } from '../services/api';
import type { AITool } from '../types';

const SAMPLE_IDEAS = [
  'AI-powered blockchain fraud detection platform that analyzes wallet transactions',
  'Full-stack healthcare appointment and medical records portal with role-based access',
  'IoT cold-chain temperature monitoring dashboard with ESP32 and MQTT alerts',
];

const DOMAINS = [
  { name: 'Web Development', icon: Globe, desc: 'SaaS, APIs, portals & dashboards' },
  { name: 'AI / Machine Learning', icon: BrainCircuit, desc: 'Models, RAG, anomaly detection' },
  { name: 'Blockchain / Web3', icon: Blocks, desc: 'Smart contracts, dApps & indexing' },
  { name: 'Mobile Apps', icon: Smartphone, desc: 'iOS, Android & offline sync' },
  { name: 'IoT Systems', icon: Wifi, desc: 'Sensors, MQTT & telemetry' },
  { name: 'Hardware / Embedded', icon: Cpu, desc: 'MCUs, firmware & PCB specs' },
];

const FAQS = [
  {
    q: 'Does TechMind AI require an LLM API key to work?',
    a: 'No. Out of the box it runs in transparent Demo / Template Mode using domain-specific engineering rules and differentiated prompt structures. You can optionally connect OpenAI, Gemini, or Anthropic in backend/.env to enable live LLM generation.',
  },
  {
    q: 'How is the Prompt Studio different from copying one prompt everywhere?',
    a: 'Each supported tool (Google Antigravity, Cursor, Bolt, Lovable, ChatGPT, Claude, Gemini, GitHub Copilot) receives a prompt structured around its real workflow—for example, workspace inspection and phased verification for Antigravity, repo conventions and file diffs for Cursor, and XML constraints for Claude.',
  },
  {
    q: 'Can TechMind AI handle hybrid projects across multiple domains?',
    a: 'Yes. Projects like an AI-powered blockchain fraud detector automatically combine AI/ML, Blockchain, and Web Development engines across analysis, recommendations, folder structures, and workflows.',
  },
  {
    q: 'Are the pricing tiers and tool costs final?',
    a: 'All pricing cards on this landing page are clearly marked illustrative plans. For third-party AI tools in the directory, verify live pricing directly on each vendor’s official website.',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [idea, setIdea] = useState('');
  const [featuredTools, setFeaturedTools] = useState<AITool[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    api
      .get<{ tools: AITool[] }>('/tools?featured=true')
      .then((d) => setFeaturedTools(d.tools.slice(0, 6)))
      .catch(() => setFeaturedTools([]));
  }, []);

  const handleIdeaStart = (e: React.FormEvent) => {
    e.preventDefault();
    const target = idea.trim()
      ? `/app/builder?idea=${encodeURIComponent(idea.trim())}`
      : '/app/builder';
    navigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950">
      <PublicHeader />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-24 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <Badge tone="blue">One Idea. Every Technology. Smarter Development.</Badge>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Turn Your Ideas Into Intelligent Technology Projects.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Plan, architect and build projects across every technology domain with AI-powered intelligence and tool-specific workflows.
            </p>

            {/* Direct Idea Input */}
            <form
              onSubmit={handleIdeaStart}
              className="surface-card p-2 flex flex-col sm:flex-row gap-2 max-w-2xl shadow-soft"
            >
              <input
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Describe your project idea (e.g., AI blockchain fraud detection platform)..."
                className="flex-1 bg-transparent px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              <Button type="submit" size="lg" className="shrink-0">
                Start Building <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span>Try an example:</span>
              {SAMPLE_IDEAS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setIdea(s)}
                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 hover:border-brand-500/40 text-slate-600 dark:text-slate-300 transition truncate max-w-[260px]"
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/tools">
                <Button variant="outline">Explore AI Tools</Button>
              </Link>
              <Link to="/domains">
                <Button variant="ghost">Browse 13 Tech Domains</Button>
              </Link>
            </div>
          </motion.div>

          {/* Animated Architecture Preview Illustration */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="surface-card p-5 space-y-4 shadow-soft">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Live Intelligence Pipeline
                </span>
                <Badge tone="emerald">Hybrid Detection</Badge>
              </div>

              {[
                { step: '01', title: 'Idea Clarity Engine', meta: 'Score 84/100 · 3 domains detected', color: 'bg-blue-500' },
                { step: '02', title: 'Tool Matchmaker', meta: 'Antigravity · Cursor · Colab · Remix', color: 'bg-violet-500' },
                { step: '03', title: 'Prompt Studio', meta: '8 tool-specific prompt architectures', color: 'bg-indigo-500' },
                { step: '04', title: 'Architecture & Folder Tree', meta: 'System, ER, API flow + domain layout', color: 'bg-emerald-500' },
                { step: '05', title: 'Workflow & Docs', meta: 'Dependencies, tests & README export', color: 'bg-cyan-500' },
              ].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.18 + idx * 0.08 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-navy-850 border border-slate-200/70 dark:border-slate-800"
                >
                  <span className={`w-2 h-2 rounded-full ${item.color} shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{item.title}</div>
                    <div className="text-[11px] text-muted truncate">{item.meta}</div>
                  </div>
                  <span className="text-[10px] font-mono text-muted">{item.step}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* DOMAINS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">13 Technology Domains. One Ecosystem.</h2>
            <p className="text-sm text-muted mt-1.5">Every domain brings specialized questionnaires, folder structures, and prompt logic.</p>
          </div>
          <Link to="/domains">
            <Button variant="secondary" size="sm">View All 13 Domains <ArrowRight className="w-3.5 h-3.5" /></Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DOMAINS.map((d) => {
            const Icon = d.icon;
            return (
              <Link key={d.name} to="/domains">
                <Card hover className="h-full flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-brand-500/10 text-brand-500 flex items-center justify-center border border-brand-500/20 shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{d.name}</h3>
                    <p className="text-xs text-muted mt-1">{d.desc}</p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-y border-slate-200 dark:border-slate-800/70 bg-white dark:bg-navy-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-center mb-10">How TechMind AI Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[
              { icon: Sparkles, step: 'Step 1', title: 'Describe Once', body: 'Write your idea in plain English. Hybrid domains and missing details are detected automatically.' },
              { icon: ShieldCheck, step: 'Step 2', title: 'Clarify & Score', body: 'Inspect your 0–100 Idea Clarity Score, answer targeted questions, and refine requirements.' },
              { icon: FileCode2, step: 'Step 3', title: 'Generate Tailored Prompts', body: 'Convert requirements into genuinely differentiated prompts for 8 major AI coding & planning tools.' },
              { icon: Rocket, step: 'Step 4', title: 'Architect & Build', body: 'Export system/ER diagrams, domain folder trees, step-by-step workflows, docs, and test suites.' },
            ].map(({ icon: Icon, step, title, body }) => (
              <Card key={step} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-accent-500/10 text-accent-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-mono text-muted">{step}</span>
                </div>
                <h3 className="font-semibold text-sm">{title}</h3>
                <p className="text-xs text-muted leading-relaxed">{body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED TOOLS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Featured AI & Engineering Tools</h2>
            <p className="text-sm text-muted mt-1.5">Database-backed tool registry with honest capabilities, strengths, and limitations.</p>
          </div>
          <Link to="/tools">
            <Button variant="secondary" size="sm">Open Full Directory <ArrowRight className="w-3.5 h-3.5" /></Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredTools.map((t) => (
            <Link key={t.slug} to={`/tools/${t.slug}`}>
              <Card hover className="h-full space-y-2.5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: t.accentColor || '#3b82f6' }}
                  >
                    {t.iconLetter || t.name[0]}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{t.name}</div>
                    <div className="text-[11px] text-muted truncate">{t.category}</div>
                  </div>
                </div>
                <p className="text-xs text-muted leading-relaxed line-clamp-2">{t.tagline || t.description}</p>
                <div className="flex gap-1.5 flex-wrap pt-1">
                  {t.promptCompatibility?.supported && <Badge tone="blue">Prompt Ready</Badge>}
                  <Badge tone="slate">{t.pricingInfo?.model || 'Check vendor'}</Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURES + WHO BENEFITS */}
      <section className="border-t border-slate-200 dark:border-slate-800/70 bg-white dark:bg-navy-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight">Built Like a Serious Engineering Ecosystem</h2>
            <p className="text-sm text-muted">Everything connects back to one persistent project context stored in MongoDB.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                { icon: Layers, label: 'Domain Intelligence Engines' },
                { icon: Wrench, label: 'Tool Recommendation Engine' },
                { icon: Network, label: 'SVG/PNG/PDF Architecture' },
                { icon: GitBranch, label: 'Visual Workflow Builder' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="surface-subtle p-3.5 flex items-center gap-2.5 text-sm font-medium">
                  <Icon className="w-4 h-4 text-brand-500 shrink-0" /> {label}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: GraduationCap, title: 'Students', desc: 'Turn capstone ideas into structured specs and realistic folder layouts.' },
              { icon: Code2, title: 'Developers', desc: 'Skip repetitive prompt framing and align tools to repo conventions.' },
              { icon: Rocket, title: 'Startups', desc: 'Estimate timelines, risks, and MVP scope before committing sprint hours.' },
              { icon: Briefcase, title: 'Professionals', desc: 'Standardize technical docs, testing checklists, and workflows.' },
            ].map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="space-y-1.5">
                <Icon className="w-4 h-4 text-accent-400" />
                <div className="font-semibold text-sm">{title}</div>
                <p className="text-xs text-muted leading-relaxed">{desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="text-center mb-8">
          <Badge tone="amber">Sample Preview Feedback (Illustrative)</Badge>
          <h2 className="text-2xl font-semibold tracking-tight mt-2">Designed for How Builders Actually Ship</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { quote: 'The Prompt Studio saved hours of rewriting specs between Cursor, Bolt, and Claude.', author: 'Sample Builder Profile · Full-Stack Dev' },
            { quote: 'Having separate ML and Blockchain folder templates prevented forcing everything into a basic web repo.', author: 'Sample Builder Profile · AI Engineer' },
            { quote: 'The Idea Clarity breakdown flagged missing auth and data-leakage details before we wrote code.', author: 'Sample Builder Profile · Technical Lead' },
          ].map((item) => (
            <Card key={item.author} className="space-y-3">
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">“{item.quote}”</p>
              <div className="text-xs text-muted">{item.author}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* ILLUSTRATIVE PRICING */}
      <section id="pricing" className="border-t border-slate-200 dark:border-slate-800/70 bg-white dark:bg-navy-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-10 space-y-2">
            <Badge tone="slate">Illustrative Plans — No Payment Collected</Badge>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Simple, Transparent Tiers</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {[
              { name: 'Starter', price: '$0', note: 'Illustrative free tier', items: ['Up to 3 active projects', 'Template/Demo Mode intelligence', 'AI Tool Directory & comparison', 'Prompt Studio & export'] },
              { name: 'Builder Pro', price: '$19/mo', note: 'Illustrative concept plan', highlight: true, items: ['Unlimited projects & workflows', 'Bring-your-own LLM API key', 'Full docs & testing suite export', 'Project-scoped assistant history'] },
              { name: 'Team', price: '$49/mo', note: 'Illustrative concept plan', items: ['Shared prompt templates', 'Admin tool registry controls', 'Centralized audit logs', 'Architecture governance'] },
            ].map((plan) => (
              <Card
                key={plan.name}
                className={`flex flex-col gap-4 ${plan.highlight ? 'border-brand-500/60 ring-1 ring-brand-500/20' : ''}`}
              >
                <div>
                  <div className="text-sm font-semibold">{plan.name}</div>
                  <div className="text-3xl font-bold mt-2">{plan.price}</div>
                  <div className="text-[11px] text-muted mt-0.5">{plan.note}</div>
                </div>
                <ul className="space-y-2 flex-1 text-xs text-slate-600 dark:text-slate-300">
                  {plan.items.map((it) => (
                    <li key={it} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> {it}
                    </li>
                  ))}
                </ul>
                <Link to="/auth?mode=register">
                  <Button variant={plan.highlight ? 'primary' : 'secondary'} className="w-full">
                    Get Started
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 w-full">
        <h2 className="text-2xl font-semibold tracking-tight text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-2.5">
          {FAQS.map((f, idx) => (
            <div key={f.q} className="surface-card overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-medium gap-3"
              >
                <span>{f.q}</span>
                <ChevronDown className={`w-4 h-4 text-muted shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs sm:text-sm text-muted leading-relaxed border-t border-slate-100 dark:border-slate-800/70 pt-3">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
