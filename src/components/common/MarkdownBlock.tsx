import React from 'react';

/** Clean safe renderer for generated markdown/prompts without dangerouslySetInnerHTML */
export function MarkdownBlock({ content, className = '' }: { content: string; className?: string }) {
  const lines = (content || '').split('\n');
  const elements: React.ReactNode[] = [];
  let inCode = false;
  let codeLines: string[] = [];

  const renderInline = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((p, i) => {
      if (p.startsWith('**') && p.endsWith('**')) {
        return <strong key={i} className="font-semibold text-slate-900 dark:text-slate-100">{p.slice(2, -2)}</strong>;
      }
      if (p.startsWith('`') && p.endsWith('`')) {
        return (
          <code key={i} className="px-1.5 py-0.5 text-xs font-mono rounded bg-slate-200/70 dark:bg-navy-800 text-brand-700 dark:text-blue-300">
            {p.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={i}>{p}</React.Fragment>;
    });
  };

  lines.forEach((line, idx) => {
    if (line.trim().startsWith('```')) {
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        elements.push(
          <pre
            key={`code-${idx}`}
            className="my-3 p-3.5 rounded-lg bg-navy-950 border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto whitespace-pre"
          >
            {codeLines.join('\n')}
          </pre>
        );
        inCode = false;
      }
      return;
    }
    if (inCode) {
      codeLines.push(line);
      return;
    }
    if (line.startsWith('# ')) {
      elements.push(<h2 key={idx} className="text-lg font-semibold mt-4 mb-2 text-slate-900 dark:text-slate-100">{line.slice(2)}</h2>);
    } else if (line.startsWith('## ')) {
      elements.push(<h3 key={idx} className="text-base font-semibold mt-3.5 mb-1.5 text-slate-900 dark:text-slate-100">{line.slice(3)}</h3>);
    } else if (line.startsWith('### ')) {
      elements.push(<h4 key={idx} className="text-sm font-semibold mt-3 mb-1 text-slate-800 dark:text-slate-200">{line.slice(4)}</h4>);
    } else if (/^\s*[-*] /.test(line)) {
      elements.push(
        <li key={idx} className="ml-4 list-disc text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {renderInline(line.replace(/^\s*[-*] /, ''))}
        </li>
      );
    } else if (/^\s*\d+\. /.test(line)) {
      elements.push(
        <li key={idx} className="ml-4 list-decimal text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {renderInline(line.replace(/^\s*\d+\. /, ''))}
        </li>
      );
    } else if (line.trim().startsWith('>')) {
      elements.push(
        <blockquote key={idx} className="my-2 pl-3 border-l-2 border-brand-500/60 text-sm text-muted italic">
          {renderInline(line.trim().slice(1).trim())}
        </blockquote>
      );
    } else if (line.trim() === '---') {
      elements.push(<hr key={idx} className="my-4 border-slate-200 dark:border-slate-800" />);
    } else if (!line.trim()) {
      elements.push(<div key={idx} className="h-2" />);
    } else {
      elements.push(
        <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
  });

  return <div className={`space-y-1 ${className}`}>{elements}</div>;
}
