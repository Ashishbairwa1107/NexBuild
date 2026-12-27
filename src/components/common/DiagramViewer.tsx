import React, { useRef } from 'react';
import { Download, Copy, Printer } from 'lucide-react';
import type { DiagramData } from '../../types';
import { Button } from '../ui';
import { useToast } from '../../context/ToastContext';

const TONE_MAP: Record<string, { fill: string; stroke: string; text: string }> = {
  blue: { fill: '#172554', stroke: '#3b82f6', text: '#dbeafe' },
  indigo: { fill: '#1e1b4b', stroke: '#6366f1', text: '#e0e7ff' },
  violet: { fill: '#2e1065', stroke: '#8b5cf6', text: '#ede9fe' },
  emerald: { fill: '#064e3b', stroke: '#10b981', text: '#d1fae5' },
  amber: { fill: '#451a03', stroke: '#f59e0b', text: '#fef3c7' },
  slate: { fill: '#0f172a', stroke: '#64748b', text: '#e2e8f0' },
};

export function DiagramViewer({ diagram }: { diagram: DiagramData }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { success, error } = useToast();

  if (!diagram || !diagram.nodes?.length) return null;

  const boxW = 200;
  const boxH = 74;
  const gapX = 95;
  const gapY = 62;
  const padX = 36;
  const padY = 36;

  const maxCol = Math.max(...diagram.nodes.map((n) => n.col || 0), 0);
  const maxRow = Math.max(...diagram.nodes.map((n) => n.row || 0), 0);

  const width = padX * 2 + (maxCol + 1) * boxW + maxCol * gapX;
  const height = padY * 2 + (maxRow + 1) * boxH + maxRow * gapY;

  const posMap = new Map<string, { x: number; y: number }>();
  for (const n of diagram.nodes) {
    posMap.set(n.id, {
      x: padX + n.col * (boxW + gapX),
      y: padY + n.row * (boxH + gapY),
    });
  }

  const downloadSVG = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${diagram.title.toLowerCase().replace(/\s+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    success('SVG diagram exported.');
  };

  const downloadPNG = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const img = new Image();
    const svg64 = btoa(unescape(encodeURIComponent(xml)));
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * 2;
      canvas.height = height * 2;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.download = `${diagram.title.toLowerCase().replace(/\s+/g, '-')}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      success('PNG diagram exported.');
    };
    img.onerror = () => error('PNG export failed in this browser.');
    img.src = `data:image/svg+xml;base64,${svg64}`;
  };

  const copyMermaid = async () => {
    await navigator.clipboard.writeText(diagram.mermaid || '');
    success('Mermaid diagram source copied.');
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-medium text-sm text-slate-900 dark:text-slate-100">{diagram.title}</h4>
        <div className="flex items-center gap-1.5 flex-wrap no-print">
          <Button size="sm" variant="secondary" onClick={copyMermaid}>
            <Copy className="w-3.5 h-3.5" /> Mermaid
          </Button>
          <Button size="sm" variant="secondary" onClick={downloadSVG}>
            <Download className="w-3.5 h-3.5" /> SVG
          </Button>
          <Button size="sm" variant="secondary" onClick={downloadPNG}>
            <Download className="w-3.5 h-3.5" /> PNG
          </Button>
          <Button size="sm" variant="ghost" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" /> PDF
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-navy-950 overflow-x-auto p-3">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[600px] h-auto"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <marker
              id="tm-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0,0 L8,4 L0,8 Z" fill="#64748b" />
            </marker>
          </defs>

          <rect width={width} height={height} fill="#070b14" rx="12" />

          {/* Edges */}
          {diagram.edges.map((e, idx) => {
            const p1 = posMap.get(e.from);
            const p2 = posMap.get(e.to);
            if (!p1 || !p2) return null;
            const c1x = p1.x + boxW / 2;
            const c1y = p1.y + boxH / 2;
            const c2x = p2.x + boxW / 2;
            const c2y = p2.y + boxH / 2;
            const x1 = c2x > c1x ? p1.x + boxW : c2x < c1x ? p1.x : c1x;
            const y1 = c2x !== c1x ? c1y : c2y > c1y ? p1.y + boxH : p1.y;
            const x2 = c2x > c1x ? p2.x : c2x < c1x ? p2.x + boxW : c2x;
            const y2 = c2x !== c1x ? c2y : c2y > c1y ? p2.y : p2.y + boxH;
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            return (
              <g key={idx}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#475569"
                  strokeWidth="1.6"
                  markerEnd="url(#tm-arrow)"
                />
                {e.label && (
                  <g>
                    <rect
                      x={mx - Math.max(36, e.label.length * 3.4)}
                      y={my - 10}
                      width={Math.max(72, e.label.length * 6.8)}
                      height="18"
                      rx="5"
                      fill="#0b1120"
                      stroke="#334155"
                      strokeWidth="0.8"
                    />
                    <text
                      x={mx}
                      y={my + 3}
                      fill="#94a3b8"
                      fontSize="10"
                      fontFamily="Inter, sans-serif"
                      textAnchor="middle"
                    >
                      {e.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {diagram.nodes.map((n) => {
            const pos = posMap.get(n.id)!;
            const tone = TONE_MAP[n.tone] || TONE_MAP.slate;
            return (
              <g key={n.id}>
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={boxW}
                  height={boxH}
                  rx="10"
                  fill={tone.fill}
                  stroke={tone.stroke}
                  strokeWidth="1.5"
                />
                <text
                  x={pos.x + boxW / 2}
                  y={pos.y + 32}
                  fill={tone.text}
                  fontSize="13"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                  textAnchor="middle"
                >
                  {n.label}
                </text>
                <text
                  x={pos.x + boxW / 2}
                  y={pos.y + 52}
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  textAnchor="middle"
                >
                  {n.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
