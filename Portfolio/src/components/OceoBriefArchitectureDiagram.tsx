import { useState } from 'react';
import { DiagramTooltipBar } from './DiagramTooltipBar';

type OceoFlow = 'all' | 'agents' | 'data' | 'openxml';

interface OceoNode {
  id: string;
  label: string;
  sublabel: string;
  tooltip: string;
  x: number;
  y: number;
  w: number;
  h: number;
  flows: OceoFlow[];
  compact?: boolean;
}

interface OceoEdge {
  id: string;
  d: string;
  flows: OceoFlow[];
  dashed?: boolean;
  dur?: string;
}

const FLOW_FILTERS: { id: OceoFlow; label: string }[] = [
  { id: 'all', label: 'All Flows' },
  { id: 'agents', label: 'Copilot Agents' },
  { id: 'data', label: 'Enterprise Data' },
  { id: 'openxml', label: 'OpenXML & Delivery' },
];

// viewBox: 0 0 1360 530 — generous node widths so zero text overflows or overlaps
const OCEO_NODES: OceoNode[] = [
  // Stage 1 — Hybrid Frontend & Auth Layer
  {
    id: 'power-apps',
    label: 'Power Apps Canvas + PCF',
    sublabel: 'TS · React · Fluent UI · Bot Ctrl',
    tooltip:
      'Custom hybrid Power Apps Canvas + PCF frontend built with TypeScript, React.js, Fluent UI, and Bot Framework Control.',
    x: 16,
    y: 96,
    w: 218,
    h: 64,
    flows: ['all', 'agents', 'data', 'openxml'],
  },
  {
    id: 'entra-id',
    label: 'Microsoft Entra ID',
    sublabel: 'OAuth 2.0 · App Reg · RBAC',
    tooltip:
      'Enforces enterprise OAuth 2.0 SSO, App Registration scopes, and RBAC before any Copilot Studio invocation.',
    x: 16,
    y: 218,
    w: 218,
    h: 58,
    flows: ['all', 'data'],
  },

  // Stage 2 — Copilot Studio Multi-Agent Hub
  {
    id: 'master-agent',
    label: 'Master Orchestrator Agent',
    sublabel: 'Intent Routing & State Control',
    tooltip:
      'Microsoft Copilot Studio Master Orchestrator routing briefing intents and coordinating 4 specialist sub-agents.',
    x: 342,
    y: 126,
    w: 178,
    h: 62,
    flows: ['all', 'agents'],
  },
  {
    id: 'domain-agents',
    label: 'Domain-Specific Agents',
    sublabel: 'Enterprise Grounding',
    tooltip:
      'Retrieve account, financial, and delivery intelligence across SharePoint, Graph API, and internal systems.',
    x: 554,
    y: 66,
    w: 212,
    h: 42,
    flows: ['all', 'agents', 'data'],
    compact: true,
  },
  {
    id: 'brief-generator',
    label: 'Brief Generator Agent',
    sublabel: 'Structured JSON Synthesis',
    tooltip:
      'Synthesizes executive sections into validated JSON payloads aligned to corporate Word template schemas.',
    x: 554,
    y: 116,
    w: 212,
    h: 42,
    flows: ['all', 'agents', 'openxml'],
    compact: true,
  },
  {
    id: 'review-agent',
    label: 'Review Agent',
    sublabel: 'Quality & Guardrail Audit',
    tooltip:
      'Audits tone, factual grounding, and executive readiness before downstream document rendering.',
    x: 554,
    y: 166,
    w: 212,
    h: 42,
    flows: ['all', 'agents'],
    compact: true,
  },
  {
    id: 'link-validator',
    label: 'Link Validator Agent',
    sublabel: 'Citation & URL Verification',
    tooltip:
      'Verifies every enterprise citation and SharePoint/internal reference before final brief assembly.',
    x: 554,
    y: 216,
    w: 212,
    h: 42,
    flows: ['all', 'agents'],
    compact: true,
  },

  // Stage 2 — Enterprise Data & Connectors
  {
    id: 'dataverse',
    label: 'Microsoft Dataverse',
    sublabel: 'Request/Response · Row-Level Security',
    tooltip:
      'Stores briefing requests, agent state, and audit logs with Dataverse Row-Level Security (RLS).',
    x: 326,
    y: 318,
    w: 218,
    h: 64,
    flows: ['all', 'data'],
  },
  {
    id: 'enterprise-connectors',
    label: 'Enterprise Connectors',
    sublabel: 'Graph · SharePoint · MMB · MMS · ERTS',
    tooltip:
      'Grounded connectors across MS Graph API, SharePoint, O365 Users, Teams, MMB, MMS, ERTS, JDR, and CSS/NPS.',
    x: 560,
    y: 318,
    w: 222,
    h: 64,
    flows: ['all', 'data', 'agents'],
  },

  // Stage 3 — Pro-Code Serverless Document Engine
  {
    id: 'azure-functions',
    label: 'Azure Functions (HTTP Trigger)',
    sublabel: 'C# · .NET 8.0 · Serverless REST API',
    tooltip:
      'Serverless C# / .NET 8.0 Azure Functions API receiving validated JSON payloads from Copilot Studio.',
    x: 868,
    y: 108,
    w: 216,
    h: 64,
    flows: ['all', 'openxml'],
  },
  {
    id: 'openxml-sdk',
    label: 'Open XML SDK Renderer',
    sublabel: 'JSON-to-Word Dynamic Template',
    tooltip:
      'Programmatically populates dynamic corporate Word templates from validated JSON with zero formatting drift.',
    x: 868,
    y: 242,
    w: 216,
    h: 64,
    flows: ['all', 'openxml'],
  },

  // Stage 4 — Storage, Collaboration & HITL Delivery
  {
    id: 'blob-sharepoint',
    label: 'Azure Blob & SharePoint',
    sublabel: 'Restricted Data · Versioning',
    tooltip:
      'Persists generated .docx briefings in Azure Blob Storage & SharePoint Online with restricted data controls.',
    x: 1154,
    y: 108,
    w: 192,
    h: 64,
    flows: ['all', 'openxml', 'data'],
  },
  {
    id: 'm365-hitl',
    label: 'M365 Delivery & HITL',
    sublabel: 'Word · M365 Copilot · Teams',
    tooltip:
      'Enables Human-in-the-Loop executive review and collaboration across Microsoft Word, M365 Copilot, and Teams.',
    x: 1154,
    y: 242,
    w: 192,
    h: 64,
    flows: ['all', 'openxml'],
  },
];

const OCEO_EDGES: OceoEdge[] = [
  // Auth -> Power Apps
  { id: 'entra-pa', d: 'M 125 218 L 125 160', flows: ['all', 'data'], dur: '1.6s' },

  // Stage 1 -> Stage 2
  {
    id: 'pa-master',
    d: 'M 234 128 C 282 128, 294 157, 342 157',
    flows: ['all', 'agents', 'data', 'openxml'],
    dur: '1.9s',
  },

  // Master -> 4 Specialist Agents
  {
    id: 'm-dom',
    d: 'M 520 144 C 538 144, 536 87, 554 87',
    flows: ['all', 'agents'],
    dur: '1.7s',
  },
  {
    id: 'm-brief',
    d: 'M 520 152 C 538 152, 536 137, 554 137',
    flows: ['all', 'agents', 'openxml'],
    dur: '1.7s',
  },
  {
    id: 'm-rev',
    d: 'M 520 162 C 538 162, 536 187, 554 187',
    flows: ['all', 'agents'],
    dur: '1.7s',
  },
  {
    id: 'm-link',
    d: 'M 520 172 C 538 172, 536 237, 554 237',
    flows: ['all', 'agents'],
    dur: '1.7s',
  },

  // Hub <-> Dataverse & Enterprise Connectors
  { id: 'hub-dv', d: 'M 431 268 L 431 318', flows: ['all', 'data'], dur: '1.7s' },
  {
    id: 'hub-conn',
    d: 'M 660 268 L 660 318',
    flows: ['all', 'data', 'agents'],
    dur: '1.7s',
  },

  // Stage 2 -> Stage 3
  {
    id: 'hub-azfunc',
    d: 'M 782 140 L 868 140',
    flows: ['all', 'openxml', 'agents'],
    dur: '1.8s',
  },

  // Stage 3 vertical assembly
  { id: 'azfunc-openxml', d: 'M 976 172 L 976 242', flows: ['all', 'openxml'], dur: '1.6s' },

  // Stage 3 -> Stage 4
  {
    id: 'openxml-blob',
    d: 'M 1084 274 C 1118 274, 1120 140, 1154 140',
    flows: ['all', 'openxml'],
    dur: '2.1s',
  },

  // Stage 4 Storage -> HITL Delivery
  { id: 'blob-m365', d: 'M 1250 172 L 1250 242', flows: ['all', 'openxml'], dur: '1.6s' },

  // Bottom Return Feedback Loop
  {
    id: 'return-loop',
    d: 'M 1250 306 C 1250 452, 1180 462, 680 462 C 210 462, 125 452, 125 276',
    flows: ['all', 'openxml', 'data'],
    dashed: true,
    dur: '3.6s',
  },
];

export function OceoBriefArchitectureDiagram() {
  const [activeFlow, setActiveFlow] = useState<OceoFlow>('all');
  const [hoveredNode, setHoveredNode] = useState<OceoNode | null>(null);

  const isFlowActive = (flows: OceoFlow[]) =>
    activeFlow === 'all' || flows.includes(activeFlow);

  return (
    <div
      className="blueprint-border mt-5 rounded-2xl border border-hairline bg-paper p-4 sm:p-5"
      data-cursor-label="Hover a node"
    >
      {/* Diagram Header & Interactive Flow Filter */}
      <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          SYSTEM ARCHITECTURE · HYBRID POWER PLATFORM + AZURE SERVERLESS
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
          aria-label="Client Brief Drafter OCEO hybrid Power Platform and Azure serverless multi-agent architecture"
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
            STAGE 1 · HYBRID FRONTEND &amp; AUTH
          </text>
          <text
            x="326"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 2 · COPILOT STUDIO MULTI-AGENT HUB
          </text>
          <text
            x="868"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 3 · PRO-CODE AZURE ENGINE
          </text>
          <text
            x="1154"
            y="24"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
          >
            STAGE 4 · STORAGE &amp; HITL
          </text>

          {/* Copilot Studio Dashed Orchestration Container */}
          <g
            style={{
              opacity: isFlowActive(['agents']) ? 1 : 0.28,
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
              stroke={activeFlow === 'agents' ? 'var(--accent)' : 'var(--border-hairline)'}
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
              Microsoft Copilot Studio · Multi-Agent Orchestration
            </text>
          </g>

          {/* Edges + Animated Sunny Yellow Data Packets */}
          {OCEO_EDGES.map((edge, idx) => {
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
            <text x="280" y="120">
              HTTP / REST
            </text>
            <text x="280" y="132">
              + Auth Token
            </text>

            <text x="825" y="126">
              Validated JSON
            </text>
            <text x="825" y="138">
              Payload
            </text>

            <text x="1119" y="126">
              Formatted
            </text>
            <text x="1119" y="138">
              .docx
            </text>

            <text x="680" y="484">
              Brief Status + One-Click Word / Teams Delivery
            </text>
          </g>

          {/* Component Nodes */}
          {OCEO_NODES.map((node) => {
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

      {/* Cross-Cutting Governance Strip */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-hairline pt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>
          <strong className="text-ink">SECURITY &amp; GOVERNANCE:</strong> Entra ID · Row-Level
          Security · RBAC · Restricted Data
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">ARCHITECTURE:</strong> Hybrid Low-Code + Pro-Code ·
          Serverless Azure
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">IMPACT:</strong> 90% Faster Turnaround · OCEO Hackathon 1st
          Prize
        </span>
      </div>
    </div>
  );
}
