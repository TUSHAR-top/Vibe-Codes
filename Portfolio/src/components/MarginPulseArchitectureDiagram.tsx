import { useState } from 'react';
import { DiagramTooltipBar } from './DiagramTooltipBar';

type MarginFlow = 'all' | 'assay' | 'margin' | 'simulator' | 'negotiation';

interface MpNode {
  id: string;
  label: string;
  sublabel: string;
  tooltip: string;
  x: number;
  y: number;
  w: number;
  h: number;
  flows: MarginFlow[];
}

interface MpEdge {
  id: string;
  d: string;
  flows: MarginFlow[];
  dashed?: boolean;
  dur?: string;
}

const FLOW_FILTERS: { id: MarginFlow; label: string }[] = [
  { id: 'all', label: 'All Flows' },
  { id: 'assay', label: 'Assay Extraction' },
  { id: 'margin', label: 'Margin Engine' },
  { id: 'simulator', label: 'What-If Simulator' },
  { id: 'negotiation', label: 'Negotiation & Memo' },
];

// viewBox: 0 0 1380 440 — generous node widths so zero text overflows or overlaps
const MP_NODES: MpNode[] = [
  // Ingestion Spine
  {
    id: 'lab-assay',
    label: 'Supplier Lab Assay (.pdf/.csv)',
    sublabel: 'ICP-OES · Elemental %',
    tooltip:
      'Ingests supplier ICP-OES lab certificates with elemental assays (Li%, Co%, Ni%, Mn%, Cu%, Al%, Moisture%).',
    x: 16,
    y: 84,
    w: 174,
    h: 58,
    flows: ['all', 'assay', 'margin'],
  },
  {
    id: 'deal-inputs',
    label: 'Deal Inputs',
    sublabel: 'Lot Wt · Ask · Target Margin',
    tooltip:
      'Captures commercial lot weight, supplier ask price, and target gross margin threshold for procurement evaluation.',
    x: 16,
    y: 244,
    w: 174,
    h: 58,
    flows: ['all', 'assay', 'margin'],
  },
  {
    id: 'parser',
    label: 'Document Parser',
    sublabel: 'pdfplumber · CSV · Norm',
    tooltip:
      'Extracts unstructured assay tables and normalizes units across PDF certificates and CSV lab exports.',
    x: 220,
    y: 164,
    w: 162,
    h: 58,
    flows: ['all', 'assay', 'margin'],
  },

  // Lane 1 — Assay Extraction Flow (y = 70)
  {
    id: 'llm-assay',
    label: 'LLM Assay Extractor',
    sublabel: 'Structured Outputs · Pydantic v2',
    tooltip:
      'Extracts elemental percentages into strict Pydantic v2 Structured Outputs without performing any financial math.',
    x: 416,
    y: 70,
    w: 178,
    h: 58,
    flows: ['all', 'assay'],
  },
  {
    id: 'chemistry-classifier',
    label: 'Chemistry & Risk Classifier',
    sublabel: 'NMC/LFP/LCO · Cu/Al Flags',
    tooltip:
      'Classifies battery chemistry (NMC, LFP, LCO) and flags moisture dilution and Cu/Al impurity risks.',
    x: 618,
    y: 70,
    w: 188,
    h: 58,
    flows: ['all', 'assay'],
  },

  // Lane 2 — Deterministic Unit-Economics Flow (y = 258)
  {
    id: 'decimal-engine',
    label: 'Python Decimal Engine',
    sublabel: 'Dry Wt · Recovery Stoichiometry',
    tooltip:
      'Computes dry-weight metal recovery, Cu/Al refining penalties, gross margin, and Max Safe Buying Price with zero LLM math.',
    x: 416,
    y: 258,
    w: 172,
    h: 58,
    flows: ['all', 'margin'],
  },
  {
    id: 'penalty-calc',
    label: 'Cost & Penalty Calculator',
    sublabel: 'Processing · Cu/Al Penalties',
    tooltip:
      'Applies configurable plant recovery yields, processing fees, and Cu/Al impurity refining penalty schedules.',
    x: 606,
    y: 258,
    w: 178,
    h: 58,
    flows: ['all', 'margin'],
  },
  {
    id: 'verdict-engine',
    label: 'Verdict & Max-Bid Engine',
    sublabel: 'GO · NEGOTIATE · REJECT',
    tooltip:
      'Calculates Gross Margin % and Max Safe Buying Price to issue deterministic GO, NEGOTIATE, or REJECT verdicts.',
    x: 802,
    y: 258,
    w: 184,
    h: 58,
    flows: ['all', 'margin'],
  },

  // Convergence — Session Store
  {
    id: 'session-store',
    label: 'Session Store (JSON)',
    sublabel: 'Audited Unit-Economics',
    tooltip:
      'Holds validated assay data, deterministic Decimal calculations, and deal verdict for instant simulation & export.',
    x: 1016,
    y: 164,
    w: 156,
    h: 58,
    flows: ['all', 'assay', 'margin', 'simulator', 'negotiation'],
  },

  // Downstream Simulation, Negotiation & Export
  {
    id: 'simulator',
    label: 'Zero-Latency Simulator',
    sublabel: 'Li/Co/Ni ±30% · Bid Sliders',
    tooltip:
      '/api/simulate/{session_id} recalculates margins and verdicts live as sliders move ±30% with zero LLM round-trips.',
    x: 1016,
    y: 36,
    w: 168,
    h: 58,
    flows: ['all', 'simulator'],
  },
  {
    id: 'dashboard',
    label: 'React + TypeScript Dashboard',
    sublabel: 'Verdict · Waterfall · Sliders',
    tooltip:
      'Executive dashboard with Hero Verdict Banner, Unit-Economics Waterfall Chart, and live sensitivity sliders.',
    x: 1204,
    y: 36,
    w: 164,
    h: 58,
    flows: ['all', 'assay', 'margin', 'simulator', 'negotiation'],
  },
  {
    id: 'negotiation-desk',
    label: 'AI Negotiation Desk',
    sublabel: 'Counter-Offer · Leverage',
    tooltip:
      'Drafts data-backed supplier counter-offer emails and leverage talking points anchored to Max Safe Buying Price.',
    x: 1204,
    y: 174,
    w: 164,
    h: 58,
    flows: ['all', 'negotiation'],
  },
  {
    id: 'memo-exporter',
    label: 'Deal Memo Exporter',
    sublabel: 'python-docx',
    tooltip:
      'Compiles audited unit-economics, verdict rationale, and impurity breakdown into a structured Word approval memo.',
    x: 1016,
    y: 344,
    w: 156,
    h: 58,
    flows: ['all', 'negotiation'],
  },
  {
    id: 'docx-memo',
    label: 'Downloadable .DOCX Memo',
    sublabel: 'Deal Approval Package',
    tooltip:
      'One-click executive Deal Approval Memo ready for investment and procurement sign-off.',
    x: 1204,
    y: 344,
    w: 164,
    h: 58,
    flows: ['all', 'negotiation'],
  },
];

const MP_EDGES: MpEdge[] = [
  // Ingestion -> Parser
  {
    id: 'assay-parser',
    d: 'M 190 113 C 206 113, 204 184, 220 184',
    flows: ['all', 'assay', 'margin'],
    dur: '1.8s',
  },
  {
    id: 'deal-parser',
    d: 'M 190 273 C 206 273, 204 202, 220 202',
    flows: ['all', 'assay', 'margin'],
    dur: '1.8s',
  },

  // Parser -> Lane 1 & Lane 2
  {
    id: 'parser-llm',
    d: 'M 382 184 C 398 184, 398 99, 416 99',
    flows: ['all', 'assay'],
    dur: '1.9s',
  },
  {
    id: 'parser-decimal',
    d: 'M 382 202 C 398 202, 398 287, 416 287',
    flows: ['all', 'margin'],
    dur: '1.9s',
  },

  // Lane 1 -> Session Store
  { id: 'llm-chem', d: 'M 594 99 L 618 99', flows: ['all', 'assay'], dur: '1.5s' },
  {
    id: 'chem-store',
    d: 'M 806 99 C 920 99, 980 184, 1016 184',
    flows: ['all', 'assay'],
    dur: '2.2s',
  },

  // Lane 2 -> Session Store
  { id: 'dec-pen', d: 'M 588 287 L 606 287', flows: ['all', 'margin'], dur: '1.5s' },
  { id: 'pen-ver', d: 'M 784 287 L 802 287', flows: ['all', 'margin'], dur: '1.5s' },
  {
    id: 'ver-store',
    d: 'M 986 287 C 1002 287, 998 202, 1016 202',
    flows: ['all', 'margin'],
    dur: '1.8s',
  },

  // Session Store -> Simulator <-> Dashboard
  { id: 'store-sim', d: 'M 1094 164 L 1094 94', flows: ['all', 'simulator'], dur: '1.6s' },
  { id: 'sim-dash', d: 'M 1184 56 L 1204 56', flows: ['all', 'simulator'], dur: '1.4s' },
  {
    id: 'dash-sim',
    d: 'M 1204 74 L 1184 74',
    flows: ['all', 'simulator'],
    dashed: true,
    dur: '1.4s',
  },

  // Session Store -> Negotiation Desk -> Dashboard
  {
    id: 'store-neg',
    d: 'M 1172 202 L 1204 202',
    flows: ['all', 'negotiation'],
    dur: '1.5s',
  },
  {
    id: 'neg-dash',
    d: 'M 1286 174 L 1286 94',
    flows: ['all', 'negotiation'],
    dashed: true,
    dur: '1.7s',
  },

  // Session Store -> Deal Memo Exporter -> Downloadable DOCX
  {
    id: 'store-memo',
    d: 'M 1094 222 L 1094 344',
    flows: ['all', 'negotiation'],
    dur: '1.8s',
  },
  {
    id: 'memo-docx',
    d: 'M 1172 373 L 1204 373',
    flows: ['all', 'negotiation'],
    dur: '1.5s',
  },
];

export function MarginPulseArchitectureDiagram() {
  const [activeFlow, setActiveFlow] = useState<MarginFlow>('all');
  const [hoveredNode, setHoveredNode] = useState<MpNode | null>(null);

  const isFlowActive = (flows: MarginFlow[]) =>
    activeFlow === 'all' || flows.includes(activeFlow);

  return (
    <div
      className="blueprint-border mt-5 rounded-2xl border border-hairline bg-paper p-4 sm:p-5"
      data-cursor-label="Hover a node"
    >
      {/* Diagram Header & Interactive Flow Filter */}
      <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          SYSTEM ARCHITECTURE · HYBRID AI + DETERMINISTIC MARGIN ENGINE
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

      {/* Multi-Lane SVG Architecture */}
      <div className="relative overflow-x-auto pb-2">
        <svg
          viewBox="0 0 1380 430"
          className="h-auto min-w-[960px] w-full select-none"
          role="img"
          aria-label="MarginPulse AI Hybrid AI and Deterministic Margin Engine system architecture"
        >
          {/* Subtle Lane Labels */}
          <text
            x="416"
            y="54"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['assay']) ? 0.9 : 0.28}
          >
            LANE 01 · ASSAY EXTRACTION (LLM STRUCTURED OUTPUTS)
          </text>
          <text
            x="416"
            y="242"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['margin']) ? 0.9 : 0.28}
          >
            LANE 02 · DETERMINISTIC UNIT-ECONOMICS (PYTHON DECIMAL · 0% LLM MATH)
          </text>
          <text
            x="1016"
            y="328"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['negotiation']) ? 0.9 : 0.28}
          >
            DEAL APPROVAL MEMO EXPORT
          </text>

          {/* Edges + Animated Sunny Yellow Data Packets */}
          {MP_EDGES.map((edge, idx) => {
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

          {/* Component Nodes */}
          {MP_NODES.map((node) => {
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
                  y="25"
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
                  y="42"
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

      <DiagramTooltipBar hoveredNode={hoveredNode} />

      {/* Cross-Cutting Platform Strip */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-hairline pt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>
          <strong className="text-ink">GUARANTEE:</strong> 100% Deterministic Financial Math (0% LLM
          Math)
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">DEMO:</strong> 3 Scenarios (GO / NEGOTIATE / REJECT) · Zero
          API Key
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">DEPLOY:</strong> Multi-Stage Docker · Render
        </span>
      </div>
    </div>
  );
}
