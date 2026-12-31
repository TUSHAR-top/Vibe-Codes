import { useState } from 'react';
import { DiagramEdge, DiagramNode } from '../data/portfolioData';

interface ArchitectureDiagramProps {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export function ArchitectureDiagram({ nodes, edges }: ArchitectureDiagramProps) {
  const [hoveredNode, setHoveredNode] = useState<DiagramNode | null>(null);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div
      className="blueprint-border mt-5 rounded-2xl border border-hairline bg-paper p-4 sm:p-5"
      data-cursor-label="Hover a node"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        <span>SYSTEM ARCHITECTURE</span>
        <span>SIMPLIFIED · HOVER A NODE</span>
      </div>

      <div className="overflow-x-auto pb-2">
        <svg
          viewBox="0 0 800 260"
          className="h-auto min-w-[640px] w-full select-none"
          role="img"
          aria-label="Interactive system architecture diagram"
        >
          {/* Curved Bezier Edges + Animated Data Packets */}
          {edges.map((edge, idx) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;

            const startX = from.x + 62;
            const startY = from.y;
            const endX = to.x - 62;
            const endY = to.y;
            const midX = (startX + endX) / 2;
            const pathD = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke="var(--border-hairline)"
                  strokeWidth="2"
                />
                <circle r="4" fill="var(--accent)">
                  <animateMotion
                    dur={`${2.2 + (idx % 3) * 0.4}s`}
                    repeatCount="indefinite"
                    path={pathD}
                    begin={`${idx * 0.3}s`}
                  />
                </circle>
              </g>
            );
          })}

          {/* Component Nodes */}
          {nodes.map((node) => {
            const isHovered = hoveredNode?.id === node.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x - 62}, ${node.y - 30})`}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
                onClick={() => setHoveredNode(node)}
                className="cursor-pointer"
              >
                <rect
                  width="124"
                  height="60"
                  rx="12"
                  fill="var(--bg-surface)"
                  stroke={isHovered ? 'var(--accent)' : 'var(--border-hairline)'}
                  strokeWidth={isHovered ? '2.5' : '1.5'}
                />
                <text
                  x="62"
                  y="27"
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="10.2"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.label}
                </text>
                {node.sublabel && (
                  <text
                    x="62"
                    y="44"
                    textAnchor="middle"
                    fill="var(--text-secondary)"
                    fontSize="8.2"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* 1-line Technical Tooltip Bar */}
      <div className="mt-2 flex min-h-[34px] items-center rounded-lg border border-hairline bg-surface px-3 py-1.5 font-mono text-xs text-ink">
        {hoveredNode ? (
          <span>
            <strong className="text-accent-text">{hoveredNode.label}:</strong>{' '}
            {hoveredNode.tooltip}
          </span>
        ) : (
          <span className="text-muted">
            Hover or tap any component node to inspect its architectural role.
          </span>
        )}
      </div>
    </div>
  );
}
