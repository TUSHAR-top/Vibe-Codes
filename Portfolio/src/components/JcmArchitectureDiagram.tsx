import { useState } from 'react';

type FlowFilter = 'all' | 'info' | 'content' | 'vault' | 'response';

interface JcmNode {
  id: string;
  label: string;
  sublabel: string;
  tooltip: string;
  x: number; // left edge in 1120x510 viewBox
  y: number; // top edge
  w: number;
  h: number;
  flows: FlowFilter[];
}

interface JcmEdge {
  id: string;
  d: string;
  flows: FlowFilter[];
  dashed?: boolean;
  dur?: string;
}

const FLOW_FILTERS: { id: FlowFilter; label: string }[] = [
  { id: 'all', label: 'All Flows' },
  { id: 'info', label: 'Info Flow' },
  { id: 'content', label: 'Content Gen' },
  { id: 'vault', label: 'Project Vault' },
  { id: 'response', label: 'Response Loop' },
];

const JCM_NODES: JcmNode[] = [
  // Ingress & Intent Spine
  {
    id: 'spa',
    label: 'User / Angular SPA',
    sublabel: 'Entra ID · SSO · RBAC · OBO',
    tooltip: 'Enterprise Angular SPA authenticated via Microsoft Entra ID (OAuth 2.0, SSO, JWT, RBAC & OBO).',
    x: 14,
    y: 100,
    w: 132,
    h: 54,
    flows: ['all', 'info', 'content', 'response'],
  },
  {
    id: 'apigw',
    label: 'API Gateway v2',
    sublabel: 'HTTP / REST · JWT Auth',
    tooltip: 'AWS API Gateway HTTP API v2 with JWT validation and scaled 120s timeout quota for heavy agent inference.',
    x: 164,
    y: 100,
    w: 124,
    h: 54,
    flows: ['all', 'info', 'content'],
  },
  {
    id: 'lambda',
    label: 'Python 3.13 Lambda',
    sublabel: 'Async · ARM64',
    tooltip: 'Serverless Python 3.13 ARM64 Lambda orchestrating async agent dispatch and job state.',
    x: 306,
    y: 100,
    w: 128,
    h: 54,
    flows: ['all', 'info', 'content'],
  },
  {
    id: 'haiku',
    label: 'Claude Haiku 4.5',
    sublabel: 'Intent Classification',
    tooltip: 'Low-latency Claude Haiku 4.5 router classifying user prompts into Info or Content Generation lanes.',
    x: 452,
    y: 100,
    w: 124,
    h: 54,
    flows: ['all', 'info', 'content'],
  },

  // Lane 1 — Information Flow
  {
    id: 'amethyst-orch',
    label: 'Amethyst Orchestrator',
    sublabel: 'CM Plus Enablement',
    tooltip: 'Amethyst Studio CM Plus Enablement Orchestrator coordinating specialized Change Management agents.',
    x: 604,
    y: 34,
    w: 136,
    h: 54,
    flows: ['all', 'info'],
  },
  {
    id: 'specialist-agents',
    label: 'Specialist AI Agents',
    sublabel: 'Multi-Agent Grounding',
    tooltip: 'Autonomous utility agents retrieving contextual project knowledge and validating constraints.',
    x: 760,
    y: 34,
    w: 134,
    h: 54,
    flows: ['all', 'info'],
  },
  {
    id: 'grounded-response',
    label: 'Grounded Response',
    sublabel: 'Validated Output',
    tooltip: 'Schema-checked, citation-grounded response written back to DynamoDB for async delivery.',
    x: 914,
    y: 34,
    w: 130,
    h: 54,
    flows: ['all', 'info', 'response'],
  },

  // Lane 2 — Content Generation Flow
  {
    id: 'amethyst-ground',
    label: 'Amethyst Grounding',
    sublabel: 'Context Assembly',
    tooltip: 'Assembles Project Vault context and template schemas prior to executive document synthesis.',
    x: 604,
    y: 162,
    w: 136,
    h: 54,
    flows: ['all', 'content'],
  },
  {
    id: 'opus',
    label: 'Claude Opus',
    sublabel: 'JSON Doc Spec',
    tooltip: 'Generates validated JSON Document Specifications from grounded context for zero-hallucination rendering.',
    x: 760,
    y: 162,
    w: 118,
    h: 54,
    flows: ['all', 'content'],
  },
  {
    id: 'renderer',
    label: 'Deterministic Renderer',
    sublabel: 'PPTX · DOCX · XLSX',
    tooltip: 'Deterministic Python engine compiling JSON Document Specs into branded PPTX, DOCX, and XLSX deliverables.',
    x: 896,
    y: 162,
    w: 134,
    h: 54,
    flows: ['all', 'content'],
  },
  {
    id: 's3-output',
    label: 'Amazon S3',
    sublabel: 'Presigned URLs',
    tooltip: 'Stores generated executive deliverables and issues time-bound S3 Presigned URLs for secure download.',
    x: 1046,
    y: 162,
    w: 64,
    h: 54,
    flows: ['all', 'content', 'response'],
  },

  // Lane 3 — Project Vault Flow
  {
    id: 'sharepoint',
    label: 'File Upload / SharePoint',
    sublabel: 'Graph API',
    tooltip: 'Ingests project artifacts via direct upload or Microsoft Graph API from enterprise SharePoint sites.',
    x: 564,
    y: 288,
    w: 142,
    h: 54,
    flows: ['all', 'vault'],
  },
  {
    id: 's3-vault',
    label: 'Amazon S3',
    sublabel: 'Vault Ingestion',
    tooltip: 'Encrypted S3 landing zone triggering event-driven document extraction pipelines.',
    x: 724,
    y: 288,
    w: 108,
    h: 54,
    flows: ['all', 'vault'],
  },
  {
    id: 'bedrock-extract',
    label: 'Lambda + Bedrock',
    sublabel: 'Extraction',
    tooltip: 'Serverless Lambda + Amazon Bedrock pipeline extracting structured entities and embeddings.',
    x: 850,
    y: 288,
    w: 122,
    h: 54,
    flows: ['all', 'vault'],
  },
  {
    id: 'rds',
    label: 'PostgreSQL (RDS)',
    sublabel: 'Project Vault',
    tooltip: 'Relational + contextual Project Vault on Amazon RDS backing grounded enterprise agent queries.',
    x: 990,
    y: 288,
    w: 120,
    h: 54,
    flows: ['all', 'vault'],
  },

  // Async Response & Feedback Loop
  {
    id: 'dynamodb',
    label: 'DynamoDB',
    sublabel: 'Async Job Status',
    tooltip: 'Tracks asynchronous multi-agent job states, intermediate progress, and S3 deliverable pointers.',
    x: 760,
    y: 416,
    w: 134,
    h: 54,
    flows: ['all', 'response'],
  },
  {
    id: 'polling',
    label: 'Frontend Polling',
    sublabel: 'Human-in-the-Loop',
    tooltip: 'Non-blocking Angular SPA polling loop enabling Human-in-the-Loop review and deliverable download.',
    x: 306,
    y: 416,
    w: 134,
    h: 54,
    flows: ['all', 'response'],
  },
];

const JCM_EDGES: JcmEdge[] = [
  // Ingress Spine
  { id: 'spa-apigw', d: 'M 146 127 L 164 127', flows: ['all', 'info', 'content'], dur: '1.6s' },
  { id: 'apigw-lambda', d: 'M 288 127 L 306 127', flows: ['all', 'info', 'content'], dur: '1.6s' },
  { id: 'lambda-haiku', d: 'M 434 127 L 452 127', flows: ['all', 'info', 'content'], dur: '1.6s' },

  // Lane 1 — Info Flow
  {
    id: 'haiku-amethyst-orch',
    d: 'M 576 116 C 590 116, 590 61, 604 61',
    flows: ['all', 'info'],
    dur: '2.1s',
  },
  {
    id: 'orch-agents',
    d: 'M 740 61 L 760 61',
    flows: ['all', 'info'],
    dur: '1.6s',
  },
  {
    id: 'agents-grounded',
    d: 'M 894 61 L 914 61',
    flows: ['all', 'info'],
    dur: '1.6s',
  },

  // Lane 2 — Content Gen Flow
  {
    id: 'haiku-amethyst-ground',
    d: 'M 576 138 C 590 138, 590 189, 604 189',
    flows: ['all', 'content'],
    dur: '2.1s',
  },
  {
    id: 'ground-opus',
    d: 'M 740 189 L 760 189',
    flows: ['all', 'content'],
    dur: '1.6s',
  },
  {
    id: 'opus-renderer',
    d: 'M 878 189 L 896 189',
    flows: ['all', 'content'],
    dur: '1.6s',
  },
  {
    id: 'renderer-s3',
    d: 'M 1030 189 L 1046 189',
    flows: ['all', 'content'],
    dur: '1.6s',
  },

  // Lane 3 — Project Vault Flow
  {
    id: 'sp-s3vault',
    d: 'M 706 315 L 724 315',
    flows: ['all', 'vault'],
    dur: '1.7s',
  },
  {
    id: 's3vault-bedrock',
    d: 'M 832 315 L 850 315',
    flows: ['all', 'vault'],
    dur: '1.7s',
  },
  {
    id: 'bedrock-rds',
    d: 'M 972 315 L 990 315',
    flows: ['all', 'vault'],
    dur: '1.7s',
  },

  // Async Response & Feedback Loop (Dashed)
  {
    id: 'grounded-dynamo',
    d: 'M 979 88 C 979 130, 1078 120, 1078 245 C 1078 395, 920 443, 894 443',
    flows: ['all', 'response', 'info'],
    dashed: true,
    dur: '3.6s',
  },
  {
    id: 's3out-dynamo',
    d: 'M 1078 216 C 1078 380, 960 443, 894 443',
    flows: ['all', 'response', 'content'],
    dashed: true,
    dur: '3.0s',
  },
  {
    id: 'dynamo-polling',
    d: 'M 760 443 L 440 443',
    flows: ['all', 'response'],
    dashed: true,
    dur: '2.6s',
  },
  {
    id: 'polling-spa',
    d: 'M 306 443 C 120 443, 80 340, 80 154',
    flows: ['all', 'response'],
    dashed: true,
    dur: '2.8s',
  },
];

export function JcmArchitectureDiagram() {
  const [activeFlow, setActiveFlow] = useState<FlowFilter>('all');
  const [hoveredNode, setHoveredNode] = useState<JcmNode | null>(null);

  const isFlowActive = (flows: FlowFilter[]) =>
    activeFlow === 'all' || flows.includes(activeFlow);

  return (
    <div
      className="blueprint-border mt-5 rounded-2xl border border-hairline bg-paper p-4 sm:p-5"
      data-cursor-label="Hover a node"
    >
      {/* Diagram Header & Interactive Flow Filter */}
      <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          SYSTEM ARCHITECTURE · AWS SERVERLESS MULTI-AGENT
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
          viewBox="0 0 1120 500"
          className="h-auto min-w-[880px] w-full select-none"
          role="img"
          aria-label="J&CM Orchestrator AWS serverless multi-agent system architecture"
        >
          {/* Subtle Lane Labels */}
          <text
            x="604"
            y="22"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['info']) ? 0.9 : 0.28}
          >
            LANE 01 · INFORMATION FLOW
          </text>
          <text
            x="604"
            y="150"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['content']) ? 0.9 : 0.28}
          >
            LANE 02 · CONTENT GENERATION FLOW
          </text>
          <text
            x="564"
            y="276"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['vault']) ? 0.9 : 0.28}
          >
            LANE 03 · PROJECT VAULT (KNOWLEDGE INGESTION)
          </text>
          <text
            x="460"
            y="404"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.08em"
            opacity={isFlowActive(['response']) ? 0.9 : 0.28}
          >
            ASYNC RESPONSE &amp; HUMAN-IN-THE-LOOP FEEDBACK
          </text>

          {/* Edges + Animated Sunny Yellow Data Packets */}
          {JCM_EDGES.map((edge, idx) => {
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
                      dur={edge.dur || '2.2s'}
                      repeatCount="indefinite"
                      path={edge.d}
                      begin={`${(idx % 4) * 0.35}s`}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Component Nodes */}
          {JCM_NODES.map((node) => {
            const highlighted = isFlowActive(node.flows);
            const isHovered = hoveredNode?.id === node.id;
            const isSelectedLane = activeFlow !== 'all' && highlighted;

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
                    isHovered || isSelectedLane ? 'var(--accent)' : 'var(--border-hairline)'
                  }
                  strokeWidth={isHovered ? '2.5' : isSelectedLane ? '2' : '1.4'}
                />
                <text
                  x={node.w / 2}
                  y="24"
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="10.5"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={node.w / 2}
                  y="40"
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="8.2"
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
            Hover or tap any node to inspect its role · Use flow pills above to isolate a lane.
          </span>
        )}
      </div>

      {/* Cross-Cutting Platform Strip */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-hairline pt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>
          <strong className="text-ink">SECURITY:</strong> AWS Secrets Manager · IAM · PAM/ESO
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">IAC &amp; CI/CD:</strong> Terraform (CIO Modules) · Azure
          DevOps
        </span>
        <span className="hidden text-hairline sm:inline">|</span>
        <span>
          <strong className="text-ink">OBSERVABILITY:</strong> Amazon CloudWatch
        </span>
      </div>
    </div>
  );
}
