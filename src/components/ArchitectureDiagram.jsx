import React from 'react';

// The storage migration I planned at Brandskey: files leave the office drives,
// are sorted by how often they are used, and lifecycle rules move them to
// cheaper S3 storage classes as they age.
const NODES = [
  { id: 'drives', x: 80, y: 70, label: 'Hard drives', sub: 'in the office' },
  { id: 'audit', x: 330, y: 70, label: 'Usage audit', sub: 'by access', pulse: '0s' },
  { id: 'std', x: 580, y: 70, label: 'S3 Standard', sub: 'active files', pulse: '1.2s' },
  { id: 'ia', x: 580, y: 210, label: 'Standard-IA', sub: 'occasional' },
  { id: 'glacier', x: 330, y: 210, label: 'S3 Glacier', sub: 'archives' },
];

const EDGES = [
  { id: 'arch-p1', lx: 205, ly: 57, d: 'M144 70 H266', dur: 2.2, begin: 0, label: 'copy' },
  { id: 'arch-p2', lx: 455, ly: 57, d: 'M394 70 H516', dur: 2.2, begin: -1.1, label: 'sort' },
  { id: 'arch-p3', lx: 592, ly: 144, d: 'M580 96 V184', dur: 2.8, begin: -0.4, label: 'lifecycle', start: true },
  { id: 'arch-p4', lx: 455, ly: 197, d: 'M516 210 H394', dur: 2.8, begin: -1.6, label: 'lifecycle' },
];

// Reveal order follows the flow.
const NODE_ORDER = { drives: 0, audit: 2, std: 4, ia: 6, glacier: 8 };

const W = 128;
const H = 50;

export const ArchitectureDiagram = () => (
  <figure className="arch-figure surface-card rounded-xl overflow-clip" data-reveal="scale">
    <figcaption className="px-5 py-4 surface-elevated flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <span className="text-lg sm:text-xl font-bold">How I planned the move to Amazon S3 at Brandskey</span>
      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Files move in along the top; lifecycle rules move ageing files to cheaper storage</span>
    </figcaption>
    <div className="overflow-x-auto p-4" style={{ backgroundColor: 'var(--bg-base)' }}>
      <svg
        data-smil
        viewBox="0 0 660 270"
        className="w-full min-w-[560px] h-auto font-mono-code"
        role="img"
        aria-label="Files are copied from the office hard drives, sorted by a usage audit and stored in S3 Standard. Lifecycle rules then move them to S3 Standard-IA and finally to S3 Glacier as they age."
      >
        <defs>
          <marker id="arch-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L8 4 L0 8 z" fill="var(--border-strong, var(--border-subtle))" />
          </marker>
        </defs>

        {EDGES.map((e, i) => (
          <g key={e.id} className="arch-step" style={{ '--i': i * 2 + 1 }}>
            <path id={e.id} d={e.d} fill="none" stroke="var(--border-subtle)" strokeWidth="1.5" strokeDasharray="4 4" markerEnd="url(#arch-arrow)" />
            <text
              x={e.lx}
              y={e.ly}
              textAnchor={e.start ? 'start' : 'middle'}
              fontSize="13"
              fill="var(--text-muted)"
            >
              {e.label}
            </text>
          </g>
        ))}

        {NODES.map((n) => (
          <g key={n.id} transform={`translate(${n.x - W / 2} ${n.y - H / 2})`}>
            <g className="arch-step" style={{ '--i': NODE_ORDER[n.id] }}>
            {n.pulse && (
              <rect className="node-pulse" style={{ '--d': n.pulse }} width={W} height={H} rx="8" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" />
            )}
            <rect width={W} height={H} rx="8" fill="var(--bg-surface)" stroke={n.pulse ? 'var(--accent-primary)' : 'var(--border-subtle)'} strokeWidth="1.5" />
            <text x={W / 2} y="21" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text-primary)">{n.label}</text>
            <text x={W / 2} y="38" textAnchor="middle" fontSize="13" fill="var(--text-muted)">{n.sub}</text>
            </g>
          </g>
        ))}

        {EDGES.map((e) => (
          <circle key={`pk-${e.id}`} className="packet" r="4" fill="var(--accent-primary)">
            <animateMotion dur={`${e.dur}s`} begin={`${e.begin}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.2 1">
              <mpath href={`#${e.id}`} />
            </animateMotion>
          </circle>
        ))}
      </svg>
    </div>
  </figure>
);
