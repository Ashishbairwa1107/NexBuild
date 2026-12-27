import React from 'react';
import { Cpu } from 'lucide-react';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-600 flex items-center justify-center shadow-sm shrink-0">
        <Cpu className="w-4 h-4 text-white" />
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-semibold text-[15px] tracking-tight text-slate-900 dark:text-white">
            TechMind <span className="text-brand-500">AI</span>
          </div>
          <div className="text-[10px] text-muted mt-0.5 hidden sm:block">Project Intelligence</div>
        </div>
      )}
    </div>
  );
}
