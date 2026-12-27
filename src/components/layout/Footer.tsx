import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-navy-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3 md:col-span-2">
          <BrandLogo />
          <p className="text-sm text-muted max-w-sm leading-relaxed">
            One Idea. Every Technology. Smarter Development. Turn natural-language ideas into structured requirements, tool-specific prompts, architectures, and workflows.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Platform
          </h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li><Link to="/domains" className="hover:text-brand-500">Technology Explorer</Link></li>
            <li><Link to="/tools" className="hover:text-brand-500">AI Tool Directory</Link></li>
            <li><Link to="/app/builder" className="hover:text-brand-500">AI Project Builder</Link></li>
            <li><Link to="/app/prompts" className="hover:text-brand-500">Prompt Studio</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Resources
          </h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li><Link to="/#how-it-works" className="hover:text-brand-500">How It Works</Link></li>
            <li><Link to="/#pricing" className="hover:text-brand-500">Illustrative Plans</Link></li>
            <li><Link to="/#faq" className="hover:text-brand-500">FAQ</Link></li>
            <li><Link to="/auth?mode=login" className="hover:text-brand-500">Sign In</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800/80 py-5 px-4 sm:px-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} TechMind AI. Tool metadata is maintained for reference; verify current pricing and terms on each vendor's official website.
      </div>
    </footer>
  );
}
