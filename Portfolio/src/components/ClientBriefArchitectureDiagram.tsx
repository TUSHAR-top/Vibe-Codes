import { useState } from 'react';

type StageFilter = 'all' | 'rbac' | 'agents' | 'openxml';

interface CbNode {
  id: string;
  label: string;
  sublabel: string;
  tooltip: string;
  x: number;
  y: number;
  w: number;
  h: number;
  stages: StageFilter[];
}

interface CbEdge {
  id: string;
  d: string;
  stages: StageFilter[];
  dashed?: boolean;
  dur?: string;
}

const STAGE_FILTERS: { id: StageFilter; label: string }[] = [
  { id: 'all', label: 'All Stages' },
  { id: 'rbac', label: 'RBAC & Data' },
  { id: 'agents', label: '3-Agent Pipeline' },
  { id: 'openxml', label: 'OpenXML & SSE' },
];

// viewBox: 0 0 1340 520 — wide nodes and clean inter-stage gaps so zero text overflows or overlaps
const CB_NODES: CbNode[] = [
  // Stage 1 nested sub-modules (inside x=16..248, w=232)
  {
    id: 'role-switcher',
    label: 'Role Switcher',
    sublabel: 'Executive · Consultant · Viewer',
    tooltip:
      'Injects X-User-Role clearance headers to enforce RBAC redaction and approval gating.',
    x: 30,
    y: 120,
    w: 204,
    h: 58,
    stages: ['all', 'rbac'],
  },
  {
    id: 'sse-trace',
    label: 'Live SSE Agent Trace',
    sublabel: 'Step-by-Step Progress',
    tooltip:
      'Subscribes to Server-Sent Events to render real-time Researcher, Synthesizer, and Reviewer steps.',
    x: 30,
    y: 192,
    w: 204,
    h: 58,
    stages: ['all', 'openxml', 'agents'],
  },
  {
    id: 'docx-export',
    label: 'One-Click .docx Export',
    sublabel: 'Instant Download & Preview',
    tooltip:
      'Triggers instant executive Word deliverable download and in-browser citation preview.',
    x: 30,
    y: 264,
    w: 204,
    h: 58,
    stages: ['all', 'openxml'],
  },

  // Stage 2 — API & Data Layer (x=364..672, total w=308)
  {
    id: 'fastapi',
    label: 'FastAPI + RBAC Middleware',
    sublabel: 'Python ASGI · Role & Auth · SSE',
    tooltip:
      'Validates X-User-Role clearance, redacts Confidential risks for lower roles, and streams SSE events.',
    x: 364,
    y: 72,
    w: 308,
    h: 64,
    stages: ['all', 'rbac', 'openxml'],
  },
  {
    id: 'sqlite',
    label: 'SQLite / SQLAlchemy',
    sublabel: 'History · Metadata · Approval',
    tooltip:
      'Persists brief history, client metadata, grounding scores, and executive approval state.',
    x: 364,
    y: 228,
    w: 146,
    h: 66,
    stages: ['all', 'rbac'],
  },
  {
    id: 'vector-store',
    label: 'Local Vector Store',
    sublabel: 'PDF/TXT/MD · Sensitivity',
    tooltip:
      'Zero-config Local RAG store indexing document chunks tagged Public, Internal, or Confidential.',
    x: 526,
    y: 228,
    w: 146,
    h: 66,
    stages: ['all', 'rbac', 'agents'],
  },

  // Stage 3 — Multi-Agent Reasoning Pipeline (x=762..1022 inside dashed container x=748..1036)
  {
    id: 'researcher',
    label: '1. Researcher Agent',
    sublabel: 'Top-K Retrieval · [C1..Cn] Citations',
    tooltip:
      'Executes top-K semantic retrieval over Local RAG chunks and assigns deterministic [C1..Cn] citations.',
    x: 762,
    y: 84,
    w: 260,
    h: 66,
    stages: ['all', 'agents'],
  },
  {
    id: 'synthesizer',
    label: '2. Synthesizer Agent',
    sublabel: 'Gemini / OpenAI / Mock → 5-Sec JSON',
    tooltip:
      'Drives pluggable LLM providers (Gemini, OpenAI, or zero-key Mock) to output 5-section Pydantic v2 JSON.',
    x: 762,
    y: 184,
    w: 260,
    h: 66,
    stages: ['all', 'agents'],
  },
  {
    id: 'reviewer',
    label: '3. Guardrail / Reviewer Agent',
    sublabel: 'Claim Audit · Flags · Grounding Score',
    tooltip:
      'Cross-checks every synthesized claim against [C1..Cn] source chunks, flags hallucinations, and computes a Grounding Score.',
    x: 762,
    y: 284,
    w: 260,
    h: 66,
    stages: ['all', 'agents'],
  },

  // Stage 4 — Output Assembly Layer (x=1112..1326, w=214)
  {
    id: 'openxml-assembler',
    label: 'OpenXML Document Assembler',
    sublabel: 'python-docx + lxml · Template',
    tooltip:
      'Programmatically binds validated Pydantic v2 JSON into a corporate .docx template via python-docx and lxml.',
    x: 1112,
    y: 108,
    w: 214,
    h: 68,
    stages: ['all', 'openxml'],
  },
  {
    id: 'styled-docx',
    label: 'Styled Executive Brief (.docx)',
    sublabel: 'Grounded Citations · Preserved Styles',
    tooltip:
      'Final executive-ready .docx briefing preserving corporate typography, headers, footers, tables, and citations.',
    x: 1112,
    y: 254,
    w: 214,
    h: 68,
    stages: ['all', 'openxml'],
  },
];

const CB_EDGES: CbEdge[] = [
  // Stage 1 -> Stage 2
  {
    id: 's1-s2',
    d: 'M 248 150 C 300 150, 312 104, 364 104',
    stages: ['all', 'rbac', 'openxml'],
    dur: '1.9s',
  },
  // Stage 2 internal vertical links
  {
    id: 'fastapi-sqlite',
    d: 'M 472 136 C 472 182, 437 182, 437 228',
    stages: ['all', 'rbac'],
    dur: '1.8s',
  },
  {
    id: 'fastapi-vector',
    d: 'M 564 136 C 564 182, 599 182, 599 228',
    stages: ['all', 'rbac', 'agents'],
    dur: '1.8s',
  },
  // Stage 2 -> Stage 3
  {
    id: 's2-s3',
    d: 'M 672 117 C 714 117, 720 117, 762 117',
    stages: ['all', 'agents', 'rbac'],
    dur: '1.8s',
  },
  // Stage 3 vertical agent chain
  {
    id: 'agent-1-2',
    d: 'M 892 150 L 892 184',
    stages: ['all', 'agents'],
    dur: '1.4s',
  },
  {
    id: 'agent-2-3',
    d: 'M 892 250 L 892 284',
    stages: ['all', 'agents'],
    dur: '1.4s',
  },
  // Stage 3 -> Stage 4
  {
    id: 's3-s4',
    d: 'M 1022 317 C 1068 317, 1066 142, 1112 142',
    stages: ['all', 'agents', 'openxml'],
    dur: '2.2s',
  },
  // Stage 4 vertical assembly
  {
    id: 's4-docx',
    d: 'M 1219 176 L 1219 254',
    stages: ['all', 'openxml'],
    dur: '1.6s',
  },
  // Return Feedback Loop (Bottom Dashed Return Track)
  {
    id: 'return-loop',
    d: 'M 1219 322 C 1219 450, 1140 460, 670 460 C 230 460, 132 450, 132 340',
    stages: ['all', 'openxml'],
    dashed: true,
    dur: '3.6s',
  },
];

export function ClientBriefArchitectureDiagram() {
  const [activeStage, setActiveStage] = useState<StageFilter>('all');
  const [hoveredNode, setHoveredNode] = useState<CbNode | null>(null);

  const isStageActive = (stages: StageFilter[]) =>
    activeStage === 'all' || stages.includes(activeStage);

  return (
    <div
      className="blueprint-border mt-5 rounded-2xl border border-hairline bg-paper p-4 sm:p-5"
      data-cursor-label="Hover a node"
    >
      {/* Diagram Header & Interactive Stage Filter */}
      <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          SYSTEM ARCHITECTURE · 4-STAGE MULTI-AGENT RAG &amp; OPENXML
        </span>

        <div className="flex flex-wrap gap-1.5">
          {STAGE_FILTERS.map((f) => {
            const active = activeStage === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveStage(f.id)}
                className={`blueprint-border rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                  active
                    ? 'border-ink bg-accent font-semibold text-[#111111]'
                    : 'border-hairline bg-surface text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile horizontal scroll hint */}
      <div className="mb-1.5 flex justify-end font-mono text-[10px] text-muted sm:hidden">
        <span>Scroll diagram →</span>
      </div>

      {/* 4-Stage SVG Architecture */}
      <div className="relative overflow-x-auto pb-2">
        <svg
          viewBox="0 0 1340 512"
          className="h-auto min-w-[960px] w-full select-none"
          role="img"
          aria-label="ClientBrief AI 4-stage multi-agent RAG and OpenXML system architecture"
        >
          {/* Stage Headers */}
          <text
            x="16"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 1 · CLIENT &amp; GOVERNANCE
          </text>
          <text
            x="364"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 2 · API &amp; DATA LAYER
          </text>
          <text
            x="748"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 3 · MULTI-AGENT PIPELINE
          </text>
          <text
            x="1112"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 4 · OUTPUT ASSEMBLY
          </text>

          {/* Stage 1 Outer Card */}
          <g
            style={{
              opacity: isStageActive(['rbac', 'openxml']) ? 1 : 0.35,
              transition: 'opacity 0.2s ease',
            }}
          >
            <rect
              x="16"
              y="44"
              width="232"
              height="296"
              rx="12"
              fill="var(--bg-surface)"
              stroke="var(--border-hairline)"
              strokeWidth="1.5"
            />
            <text
              x="132"
              y="74"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="11"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              React + TypeScript + Tailwind
            </text>
            <text
              x="132"
              y="92"
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="8.2"
              fontFamily="JetBrains Mono, monospace"
            >
              Enterprise Web Application
            </text>
          </g>

          {/* Stage 3 Dashed Orchestration Container */}
          <g
            style={{
              opacity: isStageActive(['agents']) ? 1 : 0.28,
              transition: 'opacity 0.2s ease',
            }}
          >
            <rect
              x="748"
              y="44"
              width="288"
              height="324"
              rx="12"
              fill="none"
              stroke={activeStage === 'agents' ? 'var(--accent)' : 'var(--border-hairline)'}
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text
              x="892"
              y="66"
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="8"
              fontFamily="JetBrains Mono, monospace"
            >
              Multi-Agent Orchestration · Async State
            </text>
          </g>

          {/* Edges + Animated Data Packets */}
          {CB_EDGES.map((edge, idx) => {
            const highlighted = isStageActive(edge.stages);
            const strokeColor =
              activeStage !== 'all' && highlighted
                ? 'var(--accent)'
                : 'var(--border-hairline)';

            return (
              <g
                key={edge.id}
                style={{ opacity: highlighted ? 1 : 0.22, transition: 'opacity 0.2s ease' }}
              >
                <path
                  d={edge.d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={activeStage !== 'all' && highlighted ? '2.2' : '1.75'}
                  strokeDasharray={edge.dashed ? '5 4' : undefined}
                />
                {highlighted && (
                  <circle r="3.6" fill="var(--accent)">
                    <animateMotion
                      dur={edge.dur || '2.0s'}
                      repeatCount="indefinite"
                      path={edge.d}
                      begin={`${(idx % 4) * 0.3}s`}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Inter-Stage Edge Labels */}
          <g
            fill="var(--text-secondary)"
            fontSize="8"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            <text x="306" y="88">
              HTTP + X-User-Role
            </text>
            <text x="306" y="100">
              + SSE Stream
            </text>

            <text x="710" y="96">
              Inference
            </text>
            <text x="710" y="108">
              Request
            </text>

            <text x="1072" y="124">
              Verified JSON
            </text>
            <text x="1072" y="136">
              + Citations
            </text>

            <text x="670" y="482">
              Download / View Generated Brief + Live SSE Updates
            </text>
          </g>

          {/* Component Nodes */}
          {CB_NODES.map((node) => {
            const highlighted = isStageActive(node.stages);
            const isHovered = hoveredNode?.id === node.id;
            const isSelectedStage = activeStage !== 'all' && highlighted;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
                onClick={() => setHoveredNode(node)}
                className="cursor-pointer"
                style={{ opacity: highlighted ? 1 : 0.28, transition: 'opacity 0.2s ease' }}
              >
                <rect
                  width={node.w}
                  height={node.h}
                  rx="10"
                  fill="var(--bg-surface)"
                  stroke={
                    isHovered || isSelectedStage ? 'var(--accent)' : 'var(--border-hairline)'
                  }
                  strokeWidth={isHovered ? '2.5' : isSelectedStage ? '2' : '1.4'}
                />
                <text
                  x={node.w / 2}
                  y={node.h / 2 - 4}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="10.2"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={node.w / 2}
                  y={node.h / 2 + 13}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="7.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Crisp Dark Floating / Status Tooltip */}
      <div className="mt-2 flex min-h-[38px] items-center rounded-lg border border-hairline bg-[#111111] px-3.5 py-2 font-mono text-xs text-white">
        {hoveredNode ? (
          <span>
            <strong style={{ color: 'var(--accent)' }}>{hoveredNode.label}:</strong>{' '}
            {hoveredNode.tooltip}
          </span>
        ) : (
          <span className="text-white/70">
            Hover or tap any node to inspect its engineering role · Use stage pills above to filter.
          </span>
        )}
      </div>

      {/* Cross-Cutting Platform Strip */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-hairline pt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>
          <strong className="text-ink">LLM PROVIDERS:</strong> Google Gemini · OpenAI · Zero-Key Demo
          Mode
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">GOVERNANCE:</strong> Pre-Retrieval RBAC · Sensitivity
          Redaction
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">DEPLOY:</strong> Docker · GitHub Actions CI · Render
        </span>
      </div>
    </div>
  );
}
