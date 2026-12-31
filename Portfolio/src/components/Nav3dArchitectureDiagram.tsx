import { useState } from 'react';
import { DiagramTooltipBar } from './DiagramTooltipBar';

type NavFlow = 'all' | 'agent' | 'geometry' | 'prover';

interface NavNode {
  id: string;
  label: string;
  sublabel: string;
  tooltip: string;
  x: number;
  y: number;
  w: number;
  h: number;
  flows: NavFlow[];
  compact?: boolean;
}

interface NavEdge {
  id: string;
  d: string;
  flows: NavFlow[];
  dashed?: boolean;
  dur?: string;
}

const FLOW_FILTERS: { id: NavFlow; label: string }[] = [
  { id: 'all', label: 'All Flows' },
  { id: 'agent', label: 'Agent & LLM' },
  { id: 'geometry', label: '3D Geometry & Planner' },
  { id: 'prover', label: 'Prover & Output' },
];

// viewBox: 0 0 1360 530 — generous node widths so zero text overflows or overlaps
const NAV_NODES: NavNode[] = [
  // Stage 1 — CLI, Scene & Session Layer
  {
    id: 'cli-loader',
    label: 'CLI & Scene Loader',
    sublabel: 'run.py · Strict Scene · Error Guard',
    tooltip:
      'Loads 3D obstacle scenes with strict boundary & clearance validation and a top-level error guard guaranteeing exit code 0.',
    x: 16,
    y: 96,
    w: 218,
    h: 64,
    flows: ['all', 'agent', 'geometry', 'prover'],
  },
  {
    id: 'session-mgr',
    label: 'Session State Manager',
    sublabel: 'session.py · Multi-Turn Constraints',
    tooltip:
      'Persists multi-turn flight constraints, case resolution, and prior waypoints via --session across CLI invocations.',
    x: 16,
    y: 218,
    w: 218,
    h: 58,
    flows: ['all', 'agent'],
  },

  // Stage 2 — LLM Agent Loop & Guardrail Harness
  {
    id: 'agent-orch',
    label: 'Agent Orchestrator & Harness',
    sublabel: '12-Cap · 3x Retry · Arg Check',
    tooltip:
      'Enforces a strict 12-attempt planning cap, 3x tool-call retries, schema arg checks, and blocks unvalidated route injection.',
    x: 342,
    y: 126,
    w: 178,
    h: 62,
    flows: ['all', 'agent'],
  },
  {
    id: 'tool-constraints',
    label: 'update_constraints',
    sublabel: 'NL Delta & Case Obstacles',
    tooltip:
      'Parses natural-language flight constraint deltas and dynamic case obstacles into structured TaskState.',
    x: 554,
    y: 66,
    w: 212,
    h: 42,
    flows: ['all', 'agent'],
    compact: true,
  },
  {
    id: 'tool-routes',
    label: 'generate_routes',
    sublabel: 'Strategy Dispatch',
    tooltip:
      'Dispatches deterministic 3D path-planning strategies (direct, shortest_paths, lanes, max_clearance, random_via).',
    x: 554,
    y: 116,
    w: 212,
    h: 42,
    flows: ['all', 'agent', 'geometry'],
    compact: true,
  },
  {
    id: 'tool-prove',
    label: 'prove_infeasible',
    sublabel: 'Sound Proof Check',
    tooltip:
      'Invokes the mathematical infeasibility prover to verify wall separation, distance bounds, or start/goal blocking.',
    x: 554,
    y: 166,
    w: 212,
    h: 42,
    flows: ['all', 'agent', 'prover'],
    compact: true,
  },
  {
    id: 'tool-rank',
    label: 'select_and_rank / finish',
    sublabel: 'Finalize Metrics',
    tooltip:
      'Triggers Hausdorff distinctness ranking and finalizes Draft 2020-12 JSON output metrics.',
    x: 554,
    y: 216,
    w: 212,
    h: 42,
    flows: ['all', 'agent', 'prover'],
    compact: true,
  },
  {
    id: 'llm-factory',
    label: 'LLM Provider Factory',
    sublabel: 'LLM_PROVIDER: OpenAI-Compat · Ollama · Mock',
    tooltip:
      'Single-env-var swappable LLM layer supporting OpenAI-compatible APIs, local Ollama, and offline deterministic Mock mode.',
    x: 326,
    y: 318,
    w: 456,
    h: 64,
    flows: ['all', 'agent'],
  },

  // Stage 3 — Deterministic 3D Geometry, Planner & Prover
  {
    id: 'planner',
    label: 'Multi-Strategy 3D Planner',
    sublabel: '3D A* · Maximin · Midpoint Lattice',
    tooltip:
      'Plans 3D routes via A* & maximin Dijkstra over an adaptive midpoint/corner lattice with <= 30 waypoint shortcutting.',
    x: 868,
    y: 72,
    w: 216,
    h: 64,
    flows: ['all', 'geometry'],
  },
  {
    id: 'validator',
    label: 'Exact Segment-AABB Validator',
    sublabel: 'Closed-Form Piecewise · 1e-6 m',
    tooltip:
      'Computes exact analytical minimum distance from every 3D path segment to every box—zero sampling drift or corner inflation.',
    x: 868,
    y: 180,
    w: 216,
    h: 64,
    flows: ['all', 'geometry'],
  },
  {
    id: 'prover',
    label: 'Sound Infeasibility Prover',
    sublabel: 'Cross-Section Convexity · Proofs',
    tooltip:
      'Proves wall separation via 2D cross-section corner convexity; never guesses infeasible without mathematical proof.',
    x: 868,
    y: 288,
    w: 216,
    h: 64,
    flows: ['all', 'prover'],
  },

  // Stage 4 — Ranking, Schema Output & Observability
  {
    id: 'ranker',
    label: 'Greedy Distinct Ranker',
    sublabel: 'NumPy Hausdorff ≥ 1.5 m',
    tooltip:
      'Enforces bidirectional >= 1.5 m Hausdorff separation via vectorized NumPy before selecting top 3 routes.',
    x: 1154,
    y: 108,
    w: 192,
    h: 64,
    flows: ['all', 'geometry', 'prover'],
  },
  {
    id: 'schema-output',
    label: 'Schema-Validated JSON & Logs',
    sublabel: 'Draft 2020-12 · JSONL · Exit 0',
    tooltip:
      'Emits JSON Schema Draft 2020-12 validated results (proven infeasible vs. budget_exhausted) and JSONL audit traces.',
    x: 1154,
    y: 242,
    w: 192,
    h: 64,
    flows: ['all', 'prover'],
  },
];

const NAV_EDGES: NavEdge[] = [
  // Session -> CLI
  { id: 'sess-cli', d: 'M 125 218 L 125 160', flows: ['all', 'agent'], dur: '1.6s' },

  // Stage 1 -> Stage 2
  {
    id: 'cli-orch',
    d: 'M 234 128 C 282 128, 294 157, 342 157',
    flows: ['all', 'agent', 'geometry', 'prover'],
    dur: '1.9s',
  },

  // Orchestrator <-> LLM Provider Factory
  { id: 'orch-llm', d: 'M 431 188 L 431 318', flows: ['all', 'agent'], dur: '1.8s' },
  {
    id: 'llm-orch',
    d: 'M 455 318 L 455 188',
    flows: ['all', 'agent'],
    dashed: true,
    dur: '1.8s',
  },

  // Orchestrator -> 4 Deterministic Tool Pills
  {
    id: 'o-t1',
    d: 'M 520 144 C 538 144, 536 87, 554 87',
    flows: ['all', 'agent'],
    dur: '1.7s',
  },
  {
    id: 'o-t2',
    d: 'M 520 152 C 538 152, 536 137, 554 137',
    flows: ['all', 'agent', 'geometry'],
    dur: '1.7s',
  },
  {
    id: 'o-t3',
    d: 'M 520 162 C 538 162, 536 187, 554 187',
    flows: ['all', 'agent', 'prover'],
    dur: '1.7s',
  },
  {
    id: 'o-t4',
    d: 'M 520 172 C 538 172, 536 237, 554 237',
    flows: ['all', 'agent', 'prover'],
    dur: '1.7s',
  },

  // Stage 2 -> Stage 3
  {
    id: 'tools-planner',
    d: 'M 782 130 C 824 130, 826 104, 868 104',
    flows: ['all', 'geometry', 'agent'],
    dur: '1.8s',
  },
  {
    id: 'tools-prover',
    d: 'M 782 187 C 824 187, 826 320, 868 320',
    flows: ['all', 'prover', 'agent'],
    dur: '2.0s',
  },

  // Stage 3 Planner -> Validator
  { id: 'plan-val', d: 'M 976 136 L 976 180', flows: ['all', 'geometry'], dur: '1.5s' },

  // Stage 3 -> Stage 4
  {
    id: 'val-rank',
    d: 'M 1084 212 C 1118 212, 1120 140, 1154 140',
    flows: ['all', 'geometry', 'prover'],
    dur: '2.0s',
  },
  {
    id: 'prover-out',
    d: 'M 1084 320 C 1118 320, 1120 274, 1154 274',
    flows: ['all', 'prover'],
    dur: '1.9s',
  },
  { id: 'rank-out', d: 'M 1250 172 L 1250 242', flows: ['all', 'prover'], dur: '1.6s' },

  // Self-Correction Feedback Loop (Bottom Dashed Return Track)
  {
    id: 'retry-loop',
    d: 'M 976 244 C 976 456, 910 464, 650 464 C 410 464, 380 456, 380 188',
    flows: ['all', 'agent', 'geometry'],
    dashed: true,
    dur: '3.6s',
  },
];

export function Nav3dArchitectureDiagram() {
  const [activeFlow, setActiveFlow] = useState<NavFlow>('all');
  const [hoveredNode, setHoveredNode] = useState<NavNode | null>(null);

  const isFlowActive = (flows: NavFlow[]) =>
    activeFlow === 'all' || flows.includes(activeFlow);

  return (
    <div
      className="blueprint-border mt-5 rounded-2xl border border-hairline bg-paper p-4 sm:p-5"
      data-cursor-label="Hover a node"
    >
      {/* Diagram Header & Interactive Flow Filter */}
      <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          SYSTEM ARCHITECTURE · AGENTIC TOOL CALLING + DETERMINISTIC 3D ENGINE
        </span>

        <div className="flex flex-wrap gap-1.5">
          {FLOW_FILTERS.map((f) => {
            const active = activeFlow === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFlow(f.id)}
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
          viewBox="0 0 1360 515"
          className="h-auto min-w-[960px] w-full select-none"
          role="img"
          aria-label="Autonomous 3D Navigation AI Agent tool calling and deterministic 3D engine architecture"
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
            STAGE 1 · CLI, SCENE &amp; SESSION
          </text>
          <text
            x="326"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 2 · LLM AGENT LOOP &amp; HARNESS
          </text>
          <text
            x="868"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 3 · 3D GEOMETRY &amp; PROVER
          </text>
          <text
            x="1154"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 4 · RANKING &amp; SCHEMA
          </text>

          {/* Dashed Orchestration Container */}
          <g
            style={{
              opacity: isFlowActive(['agent']) ? 1 : 0.28,
              transition: 'opacity 0.2s ease',
            }}
          >
            <rect
              x="326"
              y="40"
              width="456"
              height="228"
              rx="12"
              fill="none"
              stroke={activeFlow === 'agent' ? 'var(--accent)' : 'var(--border-hairline)'}
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text
              x="554"
              y="56"
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="8"
              fontFamily="JetBrains Mono, monospace"
            >
              Agentic Tool-Calling Loop · Harness Guardrails
            </text>
          </g>

          {/* Edges + Animated Sunny Yellow Data Packets */}
          {NAV_EDGES.map((edge, idx) => {
            const highlighted = isFlowActive(edge.flows);
            const strokeColor =
              activeFlow !== 'all' && highlighted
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
                  strokeWidth={activeFlow !== 'all' && highlighted ? '2.2' : '1.75'}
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
            <text x="280" y="118">
              TaskState +
            </text>
            <text x="280" y="130">
              NL Request
            </text>

            <text x="825" y="106">
              Validated
            </text>
            <text x="825" y="118">
              Tool Calls
            </text>

            <text x="1119" y="126">
              Validated Routes
            </text>
            <text x="1119" y="138">
              / Proof
            </text>

            <text x="670" y="484">
              Rejected Routes + Failed Checks → Strategy Retry (≤ 12 Attempts)
            </text>
          </g>

          {/* Component Nodes */}
          {NAV_NODES.map((node) => {
            const highlighted = isFlowActive(node.flows);
            const isHovered = hoveredNode?.id === node.id;
            const isSelectedFlow = activeFlow !== 'all' && highlighted;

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
                    isHovered || isSelectedFlow ? 'var(--accent)' : 'var(--border-hairline)'
                  }
                  strokeWidth={isHovered ? '2.5' : isSelectedFlow ? '2' : '1.4'}
                />
                <text
                  x={node.w / 2}
                  y={node.compact ? '17' : '26'}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize={node.compact ? '9.8' : '10.2'}
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={node.w / 2}
                  y={node.compact ? '32' : '43'}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="7.4"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <DiagramTooltipBar hoveredNode={hoveredNode} />

      {/* Cross-Cutting Guarantees Strip */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-hairline pt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>
          <strong className="text-ink">GUARANTEES:</strong> Zero LLM Math · Harness-Validated Only ·
          Honesty Rule
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">PROVIDERS:</strong> Single-Env Switch (OpenAI-Compat /
          Ollama / Mock)
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">VERIFICATION:</strong> Offline Pytest · 100-Scene
          Dense-Sampling Oracle
        </span>
      </div>
    </div>
  );
}
