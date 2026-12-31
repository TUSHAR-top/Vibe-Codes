import { useState } from 'react';
import { DiagramTooltipBar } from './DiagramTooltipBar';

type SpecFlow = 'all' | 'spec' | 'audit' | 'copilot' | 'export';

interface TsNode {
  id: string;
  label: string;
  sublabel: string;
  tooltip: string;
  x: number;
  y: number;
  w: number;
  h: number;
  flows: SpecFlow[];
}

interface TsEdge {
  id: string;
  d: string;
  flows: SpecFlow[];
  dashed?: boolean;
  dur?: string;
}

const FLOW_FILTERS: { id: SpecFlow; label: string }[] = [
  { id: 'all', label: 'All Flows' },
  { id: 'spec', label: 'Spec Extraction' },
  { id: 'audit', label: 'Financial Audit' },
  { id: 'copilot', label: 'Grounded Copilot' },
  { id: 'export', label: 'TCCS Export' },
];

// viewBox: 0 0 1380 440 — generous node widths so zero text overflows or overlaps
const TS_NODES: TsNode[] = [
  // Ingestion Spine
  {
    id: 'boq',
    label: 'Master BOQ (.xlsx / .pdf)',
    sublabel: 'Tech Specs · MOC · Qty',
    tooltip:
      'Ingests baseline Bill of Quantities with Material of Construction (MOC), equipment specs, and required scope.',
    x: 16,
    y: 84,
    w: 168,
    h: 58,
    flows: ['all', 'spec', 'audit'],
  },
  {
    id: 'quotes',
    label: 'Vendor Quotes (.pdf / .xlsx)',
    sublabel: '2–4 Unstructured Bids',
    tooltip:
      'Ingests unstructured multi-vendor commercial & technical bids with varied Incoterms and tax structures.',
    x: 16,
    y: 244,
    w: 168,
    h: 58,
    flows: ['all', 'spec', 'audit'],
  },
  {
    id: 'parser',
    label: 'Document Parser',
    sublabel: 'pdfplumber · openpyxl · Norm',
    tooltip:
      'Extracts tables, line items, and commercial clauses via pdfplumber and openpyxl with layout normalization.',
    x: 214,
    y: 164,
    w: 166,
    h: 58,
    flows: ['all', 'spec', 'audit'],
  },

  // Lane 1 — Spec & Term Extraction Flow (y = 70)
  {
    id: 'llm-extractor',
    label: 'LLM Spec Extractor',
    sublabel: 'Structured Outputs · Pydantic v2',
    tooltip:
      'Extracts technical specs, MOC grades, and exclusions into strict Pydantic v2 Structured Outputs.',
    x: 416,
    y: 70,
    w: 178,
    h: 58,
    flows: ['all', 'spec'],
  },
  {
    id: 'compliance-grader',
    label: 'Technical Compliance Grader',
    sublabel: 'MOC Validation · Deviations',
    tooltip:
      'Grades vendor specs against Master BOQ and flags traps like SS316L→SS304 downgrades or missing scrubbers.',
    x: 618,
    y: 70,
    w: 188,
    h: 58,
    flows: ['all', 'spec'],
  },

  // Lane 2 — Deterministic Financial Audit Flow (y = 258)
  {
    id: 'decimal-auditor',
    label: 'Python Decimal Auditor',
    sublabel: 'Zero-Hallucination Math',
    tooltip:
      'Verifies line-item arithmetic, normalizes Ex-Works vs. FOR Site landed costs, and flags missing scope with zero LLM math.',
    x: 416,
    y: 258,
    w: 168,
    h: 58,
    flows: ['all', 'audit'],
  },
  {
    id: 'landed-normalizer',
    label: 'Landed-Cost Normalizer',
    sublabel: 'Base + P&F + Freight + GST',
    tooltip:
      'Normalizes Ex-Works vs. FOR Site bids across Base, Packing & Forwarding, Freight, Transit Insurance, and 18% GST.',
    x: 604,
    y: 258,
    w: 176,
    h: 58,
    flows: ['all', 'audit'],
  },
  {
    id: 'l1-optimizer',
    label: 'L1 vs. Split-Order Optimizer',
    sublabel: 'Trap & Savings Engine',
    tooltip:
      'Computes Single-Vendor L1 vs. Split-Order L1 savings and surfaces arithmetic overcharges (e.g. ₹50,000 math errors).',
    x: 800,
    y: 258,
    w: 184,
    h: 58,
    flows: ['all', 'audit'],
  },

  // Convergence — Session Store
  {
    id: 'session-store',
    label: 'Session Store (JSON)',
    sublabel: 'Audited TCCS State',
    tooltip:
      'Unified audited TCCS state combining LLM compliance grades and deterministic Python Decimal financial tables.',
    x: 1016,
    y: 164,
    w: 156,
    h: 58,
    flows: ['all', 'spec', 'audit', 'copilot', 'export'],
  },

  // Downstream Consumption & Export
  {
    id: 'dashboard',
    label: 'React + TypeScript Dashboard',
    sublabel: 'Compliance Matrix · Recharts',
    tooltip:
      'Executive dashboard rendering color-coded Compliance Matrix, risk alerts, and Recharts cost comparisons.',
    x: 1200,
    y: 58,
    w: 166,
    h: 58,
    flows: ['all', 'spec', 'audit', 'copilot'],
  },
  {
    id: 'copilot',
    label: 'Grounded Q&A Copilot',
    sublabel: 'Citations · Negotiation Drafts',
    tooltip:
      'Multi-document Q&A copilot answering procurement questions with citations and drafting vendor negotiation emails.',
    x: 1200,
    y: 196,
    w: 166,
    h: 58,
    flows: ['all', 'copilot'],
  },
  {
    id: 'exporter',
    label: 'TCCS Report Exporter',
    sublabel: 'python-docx · openpyxl',
    tooltip:
      'Generates formatted Techno-Commercial Comparative Statement (TCCS) executive reports via python-docx and openpyxl.',
    x: 1016,
    y: 344,
    w: 156,
    h: 58,
    flows: ['all', 'export'],
  },
  {
    id: 'downloadables',
    label: 'Downloadable .DOCX / .XLSX',
    sublabel: 'Executive TCCS Package',
    tooltip:
      'One-click downloadable Word & Excel TCCS deliverables ready for procurement committee sign-off.',
    x: 1200,
    y: 344,
    w: 166,
    h: 58,
    flows: ['all', 'export'],
  },
];

const TS_EDGES: TsEdge[] = [
  // Ingestion -> Parser
  {
    id: 'boq-parser',
    d: 'M 184 113 C 200 113, 198 184, 214 184',
    flows: ['all', 'spec', 'audit'],
    dur: '1.8s',
  },
  {
    id: 'quotes-parser',
    d: 'M 184 273 C 200 273, 198 202, 214 202',
    flows: ['all', 'spec', 'audit'],
    dur: '1.8s',
  },

  // Parser -> Lane 1 & Lane 2
  {
    id: 'parser-llm',
    d: 'M 380 184 C 398 184, 398 99, 416 99',
    flows: ['all', 'spec'],
    dur: '1.9s',
  },
  {
    id: 'parser-decimal',
    d: 'M 380 202 C 398 202, 398 287, 416 287',
    flows: ['all', 'audit'],
    dur: '1.9s',
  },

  // Lane 1 -> Session Store
  { id: 'llm-grader', d: 'M 594 99 L 618 99', flows: ['all', 'spec'], dur: '1.5s' },
  {
    id: 'grader-store',
    d: 'M 806 99 C 920 99, 980 184, 1016 184',
    flows: ['all', 'spec'],
    dur: '2.2s',
  },

  // Lane 2 -> Session Store
  { id: 'decimal-norm', d: 'M 584 287 L 604 287', flows: ['all', 'audit'], dur: '1.5s' },
  { id: 'norm-l1', d: 'M 780 287 L 800 287', flows: ['all', 'audit'], dur: '1.5s' },
  {
    id: 'l1-store',
    d: 'M 984 287 C 1002 287, 998 202, 1016 202',
    flows: ['all', 'audit'],
    dur: '1.8s',
  },

  // Session Store -> Downstream
  {
    id: 'store-dashboard',
    d: 'M 1172 184 C 1188 184, 1184 87, 1200 87',
    flows: ['all', 'spec', 'audit'],
    dur: '1.9s',
  },
  {
    id: 'store-copilot',
    d: 'M 1172 202 C 1186 202, 1186 225, 1200 225',
    flows: ['all', 'copilot'],
    dur: '1.7s',
  },
  {
    id: 'copilot-dashboard',
    d: 'M 1283 196 L 1283 116',
    flows: ['all', 'copilot'],
    dashed: true,
    dur: '1.6s',
  },
  {
    id: 'store-exporter',
    d: 'M 1094 222 L 1094 344',
    flows: ['all', 'export'],
    dur: '1.8s',
  },
  {
    id: 'exporter-download',
    d: 'M 1172 373 L 1200 373',
    flows: ['all', 'export'],
    dur: '1.5s',
  },
];

export function TechnoSpecArchitectureDiagram() {
  const [activeFlow, setActiveFlow] = useState<SpecFlow>('all');
  const [hoveredNode, setHoveredNode] = useState<TsNode | null>(null);

  const isFlowActive = (flows: SpecFlow[]) =>
    activeFlow === 'all' || flows.includes(activeFlow);

  return (
    <div
      className="blueprint-border mt-5 rounded-2xl border border-hairline bg-paper p-4 sm:p-5"
      data-cursor-label="Hover a node"
    >
      {/* Diagram Header & Interactive Flow Filter */}
      <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          SYSTEM ARCHITECTURE · HYBRID AI + DETERMINISTIC TCCS PIPELINE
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
          aria-label="TechnoSpec AI Hybrid AI and Deterministic TCCS system architecture"
        >
          {/* Subtle Lane Labels */}
          <text
            x="416"
            y="54"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['spec']) ? 0.9 : 0.28}
          >
            LANE 01 · SPEC &amp; TERM EXTRACTION (LLM STRUCTURED OUTPUTS)
          </text>
          <text
            x="416"
            y="242"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['audit']) ? 0.9 : 0.28}
          >
            LANE 02 · DETERMINISTIC FINANCIAL AUDIT (PYTHON DECIMAL · 0% LLM MATH)
          </text>
          <text
            x="1016"
            y="328"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['export']) ? 0.9 : 0.28}
          >
            EXECUTIVE TCCS EXPORT
          </text>

          {/* Edges + Animated Sunny Yellow Data Packets */}
          {TS_EDGES.map((edge, idx) => {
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
          {TS_NODES.map((node) => {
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
          <strong className="text-ink">GUARANTEE:</strong> 100% Deterministic Financial Auditing (0%
          LLM Math)
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">DEMO:</strong> 5 Planted Traps · Zero API Key Mode
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">DEPLOY:</strong> Multi-Stage Docker · Render
        </span>
      </div>
    </div>
  );
}
