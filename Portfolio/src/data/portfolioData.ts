export type ThemeMode = 'light' | 'terminal' | 'blueprint';

export interface AccentOption {
  id: string;
  name: string;
  hex: string;
  textHex: string;
  terminalHex: string;
  inkHex: string;
}

export const ACCENT_OPTIONS: AccentOption[] = [
  {
    id: 'sunny-yellow',
    name: 'Sunny Yellow',
    hex: '#FFCA00',
    textHex: '#C89200',
    terminalHex: '#FFD60A',
    inkHex: '#111111',
  },
  {
    id: 'electric-cobalt',
    name: 'Electric Cobalt',
    hex: '#2563EB',
    textHex: '#1D4ED8',
    terminalHex: '#60A5FA',
    inkHex: '#FFFFFF',
  },
  {
    id: 'acid-lime',
    name: 'Acid Lime',
    hex: '#84CC16',
    textHex: '#4D7C0F',
    terminalHex: '#A3E635',
    inkHex: '#111111',
  },
  {
    id: 'signal-coral',
    name: 'Signal Coral',
    hex: '#FF5526',
    textHex: '#D9381E',
    terminalHex: '#FF6B42',
    inkHex: '#111111',
  },
];

export const NAV_LINKS = [
  { id: 'index', label: 'Index' },
  { id: 'work', label: 'Work' },
  { id: 'career', label: 'Career' },
  { id: 'how-i-work', label: 'How I work' },
  { id: 'stack', label: 'Stack' },
  { id: 'certs', label: 'Certs' },
  { id: 'contact', label: 'Contact' },
] as const;

export const HERO_DATA = {
  availabilityBadge: 'Open to AI/ML,Gen AI, Agentic AI & FDE roles · Remote/Hybrid/Onsite',
  firstName: 'Tushar',
  lastName: 'Agrawal',
  valuePropHighlight: 'I build AI agents that',
  valuePropAccent: 'orchestrate the work.',
  valuePropPhrases: [
    'orchestrate the work.',
    'reason over enterprise data.',
    'automate complex workflows.',
    'hold up under guardrails.',
    'ship to production.',
  ],
  valuePropSecondary: 'And the cloud & full-stack pipelines that keep them honest.',
  bio: 'AI-ML Full Stack Developer shipping enterprise multi-agent systems, RAG pipelines, and full-stack automation under the Office of the CEO & J&CM team at Accenture. Obsessed with deterministic guardrails, clean latency, and shipping production AI that actually holds up.',
  telemetry: [
    { label: 'CURRENTLY', value: 'AI-ML Full Stack Dev, ', highlight: 'Accenture' },
    { label: 'LOCAL TIME', value: '', isClock: true },
    { label: 'EXPLORING', value: 'Multi-agent evals & MCP toolchains' },
    { label: 'CERTIFIED', value: 'Claude Architect · GCP ML & Data' },
  ],
  kpis: [
    { target: 2, suffix: '+', label: 'YEARS SHIPPING PROD' },
    { target: 10, suffix: '+', label: 'AI AGENTS ORCHESTRATED' },
    { target: 90, suffix: '%', label: 'FASTER BRIEF TURNAROUND' },
    { target: 21, suffix: '+', label: 'CLOUD & AI CERTS' },
  ],
};

export type ProjectCategory = 'All' | 'Enterprise' | 'Agentic AI' | 'Full-Stack' | 'R&D';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  tooltip: string;
  x: number; // percentage 0..100 in 800x260 viewBox
  y: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  domain: string;
  year: string;
  categories: ProjectCategory[];
  summary: string;
  bullets: string[];
  stack: string[];
  defaultOpen?: boolean;
  previewTag: string;
  previewMetric: string;
  diagramType?:
    | 'jcm-orchestrator'
    | 'client-brief-drafter-oceo'
    | 'clientbrief-ai'
    | 'technospec-ai'
    | 'marginpulse-ai'
    | 'nav-3d-agent';
  links?: {
    demo?: string;
    github?: string;
  };
  diagram?: {
    nodes: DiagramNode[];
    edges: DiagramEdge[];
  };
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Enterprise',
  'Agentic AI',
  'Full-Stack',
  'R&D',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: '01',
    title: 'J&CM Orchestrator',
    domain: 'Accenture · AWS Serverless Multi-Agent AI',
    year: '2026',
    categories: ['Enterprise', 'Agentic AI'],
    defaultOpen: true,
    previewTag: 'AWS SERVERLESS · MULTI-AGENT',
    previewMetric: 'BEDROCK · CLAUDE · AMETHYST',
    diagramType: 'jcm-orchestrator',
    summary:
      'Enterprise-grade, AWS serverless multi-agent Generative AI platform enabling intelligent change management, automated executive deliverable generation (PPTX/DOCX/XLSX), and contextual project knowledge orchestration.',
    bullets: [
      'Architected an asynchronous, serverless AWS backend (API Gateway HTTP API v2, Python 3.13 ARM64 Lambdas, DynamoDB job tracking, S3 Presigned URLs) secured via Microsoft Entra ID (OAuth 2.0, SSO, JWT, RBAC, OBO), IAM, and AWS Secrets Manager.',
      'Engineered a multi-agent orchestration layer using Amethyst Studio (CM Plus Enablement Orchestrator) with Claude Haiku 4.5 for intent classification and Claude Opus for grounded JSON Document Specification generation feeding a deterministic PPTX/DOCX/XLSX renderer.',
      'Built the Project Vault ingestion pipeline (S3 → Lambda → Amazon Bedrock extraction → PostgreSQL on Amazon RDS) with SharePoint & Microsoft Graph API integration, plus Human-in-the-Loop async polling via DynamoDB.',
      'Provisioned infrastructure using CIO-Certified Terraform modules, Azure DevOps Pipelines, and Amazon CloudWatch observability; scaled AWS API Gateway timeouts from 30s to 120s for heavy agent inference.',
    ],
    stack: [
      'Angular SPA',
      'Python 3.13',
      'AWS Lambda (ARM64)',
      'API Gateway v2',
      'Amazon Bedrock',
      'Claude Opus & Haiku 4.5',
      'Amethyst Studio',
      'DynamoDB',
      'PostgreSQL (RDS)',
      'Amazon S3',
      'Entra ID (SSO/RBAC/OBO)',
      'SharePoint / Graph API',
      'Terraform',
      'Azure DevOps',
      'CloudWatch',
    ],
  },
  {
    id: '02',
    title: 'Client Brief Drafter (OCEO)',
    domain: 'Accenture × Microsoft · Hybrid Multi-Agent AI',
    year: '2024–2026',
    categories: ['Enterprise', 'Agentic AI'],
    previewTag: '90% FASTER · GOLDEN AWARD',
    previewMetric: 'COPILOT STUDIO × OPEN XML',
    diagramType: 'client-brief-drafter-oceo',
    summary:
      'Enterprise hybrid low-code and pro-code multi-agent platform co-engineered with the Microsoft Copilot Studio Product Team for the Office of the CEO (OCEO)—automating executive client briefings across internal repositories and slashing turnaround times by 90%.',
    bullets: [
      'Built a custom hybrid frontend using Microsoft Power Apps (Canvas App) and Power Apps Component Framework (PCF) with TypeScript, React.js, Fluent UI, and Bot Framework Control, secured via Microsoft Entra ID (OAuth 2.0, App Registration, RBAC) and Row-Level Security.',
      'Orchestrated a Microsoft Copilot Studio multi-agent hierarchy—featuring a Master Orchestrator Agent coordinating Domain-Specific Agents, a Brief Generator Agent, a Review Agent, and a Link Validator Agent—grounded across SharePoint, Microsoft Graph API, Teams, O365 Users, and enterprise systems (MMB, MMS, ERTS, JDR, CSS/NPS).',
      'Engineered a serverless pro-code document assembly backend using C#, .NET 8.0, and Azure Functions (HTTP Trigger) powered by the Open XML SDK for JSON-based dynamic Word template population and automated formatting, storing artifacts in Azure Blob Storage, SharePoint Online, and Microsoft Dataverse.',
      'Delivered Human-in-the-Loop collaboration across Microsoft Word, Microsoft 365 Copilot, and Teams, earning the OCEO Hackathon 1st Prize Golden Award and G.O.A.T of the Month.',
    ],
    stack: [
      'Power Apps (Canvas + PCF)',
      'TypeScript',
      'React.js',
      'Fluent UI',
      'Copilot Studio',
      'Multi-Agent AI',
      'C# / .NET 8.0',
      'Azure Functions',
      'Open XML SDK',
      'Dataverse',
      'Azure Blob Storage',
      'SharePoint Online',
      'Microsoft Graph API',
      'Entra ID (RBAC/RLS)',
      'Microsoft Teams',
      'M365 Copilot',
    ],
  },
  {
    id: '03',
    title: 'ClientBrief AI',
    domain: 'Full-Stack · Multi-Agent RAG & Governance',
    year: '2026',
    categories: ['Full-Stack', 'Agentic AI'],
    previewTag: '4-STAGE MULTI-AGENT RAG',
    previewMetric: 'SSE · RBAC · OPENXML',
    diagramType: 'clientbrief-ai',
    summary:
      'Autonomous multi-agent platform that turns unstructured client documents (.pdf, .txt, .md) into grounded, executive-ready .docx briefings with role-based governance and real-time SSE execution visibility.',
    bullets: [
      'Orchestrated a 3-agent reasoning pipeline streamed live via Server-Sent Events (SSE) — Researcher (top-K retrieval with [C1], [C2] citations), Synthesizer (5-section structured JSON brief), and Guardrail / Reviewer (audits claim grounding, flags unsupported statements, and computes a Grounding Score).',
      'Engineered a zero-config Local RAG pipeline that ingests, chunks, and indexes client files into a local vector store with client metadata and sensitivity tags (Public, Internal, Confidential).',
      'Built programmatic OpenXML assembly (python-docx + lxml) binding validated Pydantic v2 JSON into a pre-styled corporate .docx template while preserving typography, headers, footers, and tables.',
      'Enforced Role-Based Access Control (RBAC) (Viewer, Consultant, Executive) across FastAPI middleware and response serialization—redacting confidential risk items for lower-clearance roles and gating brief approval.',
      'Designed pluggable LLM providers supporting Google Gemini API, OpenAI API, and a zero-key Mock/Demo Mode for instant evaluation.',
    ],
    stack: [
      'FastAPI',
      'Python',
      'SQLAlchemy',
      'SQLite',
      'Pydantic v2',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Vite',
      'python-docx',
      'lxml',
      'Local RAG',
      'SSE',
      'RBAC',
      'Docker',
      'GitHub Actions CI',
      'Render',
    ],
    links: {
      demo: 'https://clientbriefingdrafter.onrender.com',
      github:
        'https://github.com/TUSHAR-top/Enterprise-Solutions/tree/94c3b6db9301b6768ef39c27453387b1b11e6314/Client%20Brief%20Drafter',
    },
  },
  {
    id: '04',
    title: 'TechnoSpec AI',
    domain: 'Manufacturing Intelligence · Hybrid AI & Deterministic Audit',
    year: '2026',
    categories: ['Full-Stack', 'Agentic AI'],
    previewTag: 'HYBRID AI · DECIMAL AUDIT',
    previewMetric: 'TCCS · 0% LLM MATH',
    diagramType: 'technospec-ai',
    summary:
      'Production-grade Manufacturing Project Intelligence & Techno-Commercial Comparative Statement (TCCS) platform that ingests Master BOQs and multi-vendor quotations to audit technical compliance, normalize landed costs, flag hidden procurement traps, and export executive reports.',
    bullets: [
      'Engineered a Hybrid AI + Deterministic Math FastAPI backend: LLMs with Pydantic v2 Structured Outputs handle unstructured PDF/Excel extraction and MOC/specification compliance grading, while pure Python Decimal executes 100% of financial calculations to guarantee zero arithmetic hallucinations.',
      'Built an automated Commercial & Landed-Cost Auditor that normalizes Ex-Works vs. FOR Site bids (Base + P&F + Freight + Transit Insurance + 18% GST), detects line-item arithmetic overcharges, flags missing scope items, and computes Single-Vendor L1 vs. Split-Order L1 savings.',
      'Designed a 1-Click Demo Mode pre-loaded with a Hydrometallurgical Battery Recycling Plant package (6 equipment items, 3 vendors) that automatically catches 5 real-world procurement traps—including an SS316L→SS304 material downgrade, hidden freight exclusions, a missing Acid Fume Scrubber, and a ₹50,000 math error.',
      'Delivered a React + TypeScript + Recharts executive dashboard featuring a color-coded Technical Compliance Matrix, a Grounded Q&A Project Copilot with document citations, one-click .docx / .xlsx TCCS report exports, and single-container multi-stage Docker deployment on Render.',
    ],
    stack: [
      'React 18',
      'TypeScript',
      'Tailwind CSS',
      'Recharts',
      'FastAPI',
      'Python 3.11+',
      'Pydantic v2',
      'Python Decimal',
      'Structured Outputs (Gemini / OpenAI)',
      'pdfplumber',
      'openpyxl',
      'python-docx',
      'ReportLab',
      'Docker',
      'Render',
    ],
    links: {
      demo: 'https://technospecai.onrender.com/',
      github:
        'https://github.com/TUSHAR-top/Unicel-AI/tree/81519387262442512dd5a338a254ea351f2e9540/TechnoSpec%20AI',
    },
  },
  {
    id: '05',
    title: 'MarginPulse AI',
    domain: 'CleanTech FinTech · Feedstock Unit-Economics & Margin AI',
    year: '2026',
    categories: ['Full-Stack', 'Enterprise'],
    previewTag: 'CLEANTECH · UNIT ECONOMICS',
    previewMetric: 'GO · NEGOTIATE · REJECT',
    diagramType: 'marginpulse-ai',
    summary:
      'Production-grade Feedstock Assay & Recovery Margin Intelligence Engine for lithium-ion battery recycling that parses supplier ICP-OES lab certificates, computes deterministic dry-weight metal recovery and impurity penalties, issues GO / NEGOTIATE / REJECT verdicts, runs real-time commodity what-if simulations, and drafts data-backed counter-offers.',
    bullets: [
      'Engineered a Hybrid AI + Deterministic Decimal FastAPI backend: LLMs with Pydantic v2 Structured Outputs extract elemental assays (Li%, Co%, Ni%, Mn%, Cu%, Al%, Moisture%) and chemistry classification (NMC, LFP, LCO) from PDF/CSV certificates, while pure Python Decimal executes 100% of stoichiometric and financial math with zero LLM arithmetic error.',
      'Built a transparent Unit-Economics & Margin Engine that calculates dry-weight adjustments, configurable plant recovery yields, Cu/Al impurity refining penalties, Gross Margin %, and Max Safe Buying Price at target margin—automatically issuing GO, NEGOTIATE, or REJECT procurement verdicts.',
      'Implemented a Zero-Latency Sensitivity Simulator (/api/simulate/{session_id}) with interactive sliders for Lithium, Cobalt, and Nickel prices (±30%) and negotiated bid prices, recalculating margins and verdicts live without LLM round-trips, plus 3 one-click demo scenarios (High-Yield NMC [GO], Impure Overpriced NMC [NEGOTIATE], Contaminated LFP [REJECT]).',
      'Delivered a React + TypeScript + Recharts executive dashboard featuring a Hero Verdict Banner, Unit-Economics Waterfall Chart, an AI Supplier Negotiation Desk (one-click counter-offer email & leverage points), downloadable .docx Deal Approval Memos, and single-container multi-stage Docker deployment on Render.',
    ],
    stack: [
      'React 18',
      'TypeScript',
      'Tailwind CSS',
      'Recharts',
      'FastAPI',
      'Python 3.11+',
      'Pydantic v2',
      'Python Decimal',
      'Structured Outputs (Gemini / OpenAI)',
      'pdfplumber',
      'python-docx',
      'ReportLab',
      'Docker',
      'Render',
    ],
    links: {
      demo: 'https://marginpulseai.onrender.com/',
      github:
        'https://github.com/TUSHAR-top/Unicel-AI/tree/81519387262442512dd5a338a254ea351f2e9540/MarginPulse%20AI',
    },
  },
  {
    id: '06',
    title: 'Autonomous 3D Navigation AI Agent',
    domain: 'Agentic AI · Deterministic 3D Path Planning',
    year: '2026',
    categories: ['R&D', 'Agentic AI'],
    previewTag: 'TOOL CALLING · 3D A*',
    previewMetric: 'EXACT AABB · PROVER',
    diagramType: 'nav-3d-agent',
    summary:
      'Autonomous point-drone navigation agent that interprets natural-language flight constraints via real OpenAI-style LLM tool calling while delegating all 3D geometry, exact segment-level collision validation, multi-strategy path planning, and infeasibility proofs to 100% deterministic Python engines.',
    bullets: [
      'Engineered an exact analytical 3D geometry & validation kernel (geometry.py) computing closed-form piecewise-quadratic segment-to-AABB minimum Euclidean distances (preserving rounded-box corners and exact-touch 1e-6 m clearance corridors) alongside vectorized NumPy bidirectional Hausdorff distinctness (>= 1.5 m at 0.02 m sampling).',
      'Built a multi-strategy deterministic 3D route planner (planner.py) over an adaptive coordinate lattice with obstacle-face midpoint planes and circumscribed corner offsets—supporting direct, shortest_paths (3D A*), lanes, max_clearance (bottleneck maximin Dijkstra), and random_via strategies with clearance-preserving polyline shortcutting (<= 30 waypoints).',
      'Designed a sound mathematical infeasibility prover (prover.py) and harness-enforced agent loop (agent.py) that strictly caps planning at 12 attempts, retries failed tool calls up to 3x, prevents unvalidated route injection, persists multi-turn constraints via --session, and cleanly distinguishes proven infeasibility from budget_exhausted.',
      'Delivered a single-env-var swappable LLM layer (openai_compat, local ollama, and offline deterministic mock), JSON Schema Draft 2020-12 validated outputs with guaranteed exit code 0, structured JSONL audit logs, and a 100% offline pytest suite verified against a 100-scene independent dense-sampling oracle.',
    ],
    stack: [
      'Python 3.10+',
      'OpenAI Tool Calling',
      'Agentic AI',
      '3D A* & Maximin Dijkstra',
      'Exact Analytical Geometry',
      'NumPy',
      'JSON Schema (Draft 2020-12)',
      'Ollama',
      'OpenAI-Compatible APIs',
      'JSONL Observability',
      'Pytest',
    ],
    links: {
      github:
        'https://github.com/TUSHAR-top/Vibe-Codes/tree/d3e77d1cd13ea2758a409a2206d905181f86fc22/Autonomous%203D%20Navigation%20AI%20Agent',
    },
  },
];

export interface GitCommit {
  hash: string;
  date: string;
  branch: 'main' | 'side-quests' | 'milestones';
  tag?: string;
  title: string;
  summary: string;
  expandable?: boolean;
  bullets?: string[];
}

export const CAREER_COMMITS: GitCommit[] = [
  {
    hash: '9f58193',
    date: '2018–2020',
    branch: 'main',
    title: 'init: cbse-merit',
    summary:
      'Gyandeep Sr. Sec. Public School (Class XII: 98.8%, Class X: 98%, CBSE Merit Certificate).',
  },
  {
    hash: 'a4c9120',
    date: 'Oct 2020',
    branch: 'main',
    title: 'feat(degree): btech-cse-ai',
    summary:
      'Galgotias College of Engineering & Technology, Greater Noida. B.Tech (Hons) CSE (AI), 9.0 CGPA.',
  },
  {
    hash: 'e9d4347',
    date: 'Ongoing',
    branch: 'side-quests',
    tag: 'side-quests',
    title: 'feat(math): oswaal-books-author',
    summary:
      'Freelance Mathematics Author, SME & Auditor for CBSE/ICSE Class 7–12 sample papers, solutions, and mind maps.',
  },
  {
    hash: '7b21e04',
    date: '2024',
    branch: 'milestones',
    tag: 'honors',
    title: 'chore(exam): gate-ds-ai-qualified',
    summary: 'Qualified GATE in Data Science & Artificial Intelligence.',
  },
  {
    hash: '1d41347',
    date: 'Oct 2024 – Present',
    branch: 'main',
    tag: 'v1.0',
    title: 'job(accenture): ai-ml-fullstack',
    summary: 'Packaged App Development Analyst, Office of the CEO IT & J&CM, Gurugram.',
    expandable: true,
    bullets: [
      'Orchestrated 10+ autonomous utility agents under a centralized Master Agent for enterprise Change Management.',
      'Shipped 7+ production REST APIs across Python, Node.js, and Angular serving internal enterprise workflows.',
      'Engineered AWS Bedrock + OpenSearch + Terraform RAG pipelines with validated JSON schemas and 120s API Gateway scaling.',
      'Awarded ACE AI Productivity Catalyst Award (FY26 Q4), OCEO Hackathon 1st Prize Golden Award, and G.O.A.T of the Month for shipping enterprise Agentic AI.',
    ],
  },
  {
    hash: 'f802a11',
    date: 'Dec 2026',
    branch: 'milestones',
    tag: 'milestones',
    title: 'feat(workshop): google-gemini-fde',
    summary:
      'Attended the 4-Day Google Gemini Enterprise Forward Deployed Engineer Workshop at Google Office, Gurugram.',
  },
];

export interface WorkflowStep {
  id: string;
  title: string;
  tools: string[];
  copy: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: '01',
    title: 'Spec & Prototype',
    tools: ['Figma', 'Stitch', 'AI Studio'],
    copy: 'I map system boundaries, RBAC rules, and UI flows in Figma & Stitch, then rapidly stress-test prompts and structured outputs in Google AI Studio.',
  },
  {
    id: '02',
    title: 'Agentic Build',
    tools: ['Antigravity', 'GitHub Copilot'],
    copy: 'Antigravity spins up the full-stack architecture and wires services fast while GitHub Copilot accelerates real-time iteration inside my editor.',
  },
  {
    id: '03',
    title: 'Parallel Agents',
    tools: ['Claude Code', 'Codex'],
    copy: 'Claude Code and Codex run deep refactors in parallel—hardening RAG pipelines, writing edge-case tests, and migrating schemas on isolated branches.',
  },
  {
    id: '04',
    title: 'Audit & Guardrails',
    tools: ['Human Review', 'Evals', 'RBAC'],
    copy: 'I read every diff and trace every agent step. Agents write drafts; engineers own guardrails, grounding, and deterministic outcomes.',
  },
  {
    id: '05',
    title: 'Forward Deploy',
    tools: ['Terraform', 'Docker', 'CI/CD'],
    copy: 'CI goes green, Terraform & Docker deploy cleanly, and I forward-deploy straight into production—iterating directly against real enterprise workflows.',
  },
];

export interface StackTool {
  name: string;
  exp: string;
  tooltip: string;
  trick?: 'levitate' | 'zip' | 'docker' | 'sparkle';
}

export interface StackCategory {
  category: string;
  tagline: string;
  tools: StackTool[];
}

export const STACK_CATEGORIES: StackCategory[] = [
  {
    category: 'AI & Agents',
    tagline: "Orchestration, grounded RAG, and evals that don't hallucinate.",
    tools: [
      { name: 'Claude Agent SDK', exp: 'PROD', tooltip: 'Certified Architect ⚡' },
      { name: 'Amazon Bedrock', exp: 'PROD', tooltip: 'Guardrails ON 🛡️' },
      { name: 'Gemini Enterprise', exp: 'FDE', tooltip: 'FDE Workshop ✨', trick: 'sparkle' },
      { name: 'Copilot Studio', exp: '90%↓', tooltip: 'Golden Award 🏆' },
      { name: 'RAG & Vector Search', exp: '2+ yr', tooltip: 'Zero-hallucination chunks' },
      { name: 'Multi-Agent Systems', exp: '10+', tooltip: 'Master → Utility routing' },
      { name: 'Prompt Engineering', exp: 'PROD', tooltip: 'JSON schema enforced' },
      { name: 'n8n', exp: 'AUTO', tooltip: 'Webhook glue' },
    ],
  },
  {
    category: 'Backend',
    tagline: 'Python for AI speed. Node.js when event loops shine.',
    tools: [
      { name: 'Python', exp: '4+ yr', tooltip: 'Type-hinted & async' },
      { name: 'FastAPI', exp: 'PROD', tooltip: '< 50ms 🚀', trick: 'zip' },
      { name: 'Node.js', exp: '2+ yr', tooltip: 'Event-loop native' },
      { name: 'REST APIs', exp: '7+ APIs', tooltip: 'OpenAPI documented' },
      { name: 'OpenXML', exp: '90%↓', tooltip: '90% faster .docx' },
      { name: 'SQL', exp: '3+ yr', tooltip: 'Indexed & normalized' },
    ],
  },
  {
    category: 'Frontend',
    tagline: 'Clean interfaces that make complex agents feel effortless.',
    tools: [
      { name: 'React', exp: '2+ yr', tooltip: 'Hooks & zero-jank UI' },
      { name: 'TypeScript', exp: '2+ yr', tooltip: 'Strict mode always' },
      { name: 'Angular', exp: 'PROD', tooltip: 'Enterprise Accenture UI' },
      { name: 'Tailwind CSS', exp: 'PROD', tooltip: 'Swiss-grid precision' },
      { name: 'Streamlit', exp: 'R&D', tooltip: '10-min AI prototypes' },
    ],
  },
  {
    category: 'Data',
    tagline: 'Structured schemas first. Vector search when semantics matter.',
    tools: [
      { name: 'DynamoDB', exp: 'AWS', tooltip: 'Single-table state' },
      { name: 'CosmosDB', exp: 'Azure', tooltip: 'Global low-latency' },
      { name: 'OpenSearch', exp: 'RAG', tooltip: 'k-NN vector + BM25' },
      { name: 'Dataverse', exp: 'MS', tooltip: 'RBAC-native rows' },
      { name: 'SQLite / Vector DBs', exp: 'LOCAL', tooltip: '$0 cloud vector store' },
    ],
  },
  {
    category: 'Cloud & DevOps',
    tagline: 'Cloud-native across AWS, Azure & GCP — IaC by default.',
    tools: [
      { name: 'AWS (Lambda · S3 · API GW)', exp: 'PROD', tooltip: '120s timeout tuned' },
      { name: 'Azure (Functions · DevOps)', exp: 'PROD', tooltip: 'Enterprise CI/CD' },
      { name: 'GCP', exp: 'CERT', tooltip: 'ML & Data Pro' },
      { name: 'Docker', exp: 'PROD', tooltip: 'works on my machine 🐳', trick: 'docker' },
      { name: 'Terraform', exp: 'IaC', tooltip: 'terraform apply --auto-approve' },
      { name: 'GitHub Actions', exp: 'CI/CD', tooltip: 'Green checks only' },
    ],
  },
  {
    category: 'Tools & Workflow',
    tagline: 'AI-native dev loop; still debug the gnarly parts by hand.',
    tools: [
      { name: 'Antigravity', exp: 'DAILY', tooltip: 'Levitating builds ✨', trick: 'levitate' },
      { name: 'Claude Code', exp: 'DAILY', tooltip: 'Parallel refactors' },
      { name: 'Codex', exp: 'DAILY', tooltip: 'Isolated branch PRs' },
      { name: 'GitHub Copilot', exp: 'DAILY', tooltip: 'In-editor pair dev ⚡' },
      { name: 'Google AI Studio', exp: 'PROMPT', tooltip: 'Rapid JSON evals ✨', trick: 'sparkle' },
      { name: 'Figma', exp: 'SPEC', tooltip: 'System & UI flows' },
      { name: 'Stitch', exp: 'UI', tooltip: 'Instant UI wireframes' },
      { name: 'Power Automate', exp: 'PROD', tooltip: 'Enterprise triggers' },
      { name: 'Git', exp: 'DAILY', tooltip: 'git log --graph' },
      { name: 'VS Code', exp: 'DAILY', tooltip: 'Vim-mode ready' },
    ],
  },
];

export interface CredentialItem {
  title: string;
  issuer: string;
  category: 'cloud' | 'ai-security' | 'honor';
  badgeImage?: string;
  certificateImage?: string;
  verifyUrl?: string;
  year?: string;
  description?: string;
}

export const CERTIFICATIONS_DATA: {
  honors: CredentialItem[];
  cloudAndArch: CredentialItem[];
  aiMlSecurity: CredentialItem[];
} = {
  honors: [
    {
      title: '⚡ ACE – AI Productivity Catalyst Award (Individual · FY26 Q4)',
      issuer: 'Accenture Technology',
      category: 'honor',
      certificateImage: '/credentials/certs/ace-ai-productivity-catalyst.png',
      year: 'FY26 Q4',
      description:
        'Received the Accenture Celebrates Excellence (ACE) AI Productivity Catalyst Award in the Individual Category for FY26 Q4, recognizing AI-enabled delivery and Agentic AI solutions that enhance productivity, improve cost to serve, boost internal efficiency, and drive time and cost savings at scale.',
    },
    {
      title: '🏆 OCEO Hackathon 1st Prize Golden Award',
      issuer: 'Accenture',
      category: 'honor',
      badgeImage: '/credentials/badges/oceo-hackathon.png',
      certificateImage: '/credentials/certs/oceo-hackathon.png',
      year: '2025',
    },
    {
      title: '🐐 G.O.A.T of the Month',
      issuer: 'Office of the CEO Accenture',
      category: 'honor',
      badgeImage: '/credentials/badges/goat-of-the-month.png',
      certificateImage: '/credentials/certs/goat-of-the-month.png',
      year: '2025',
    },
    {
      title: '🎓 GATE Qualified (DS & AI)',
      issuer: 'GATE',
      category: 'honor',
      badgeImage: '/credentials/badges/gate-ds-ai.png',
      certificateImage: '/credentials/certs/gate-ds-ai.png',
      year: '2024',
    },
  ],
  cloudAndArch: [
    {
      title: 'Gemini Ent. Forward Deployed Engineer',
      issuer: 'Google Cloud',
      category: 'cloud',
      badgeImage: '/credentials/badges/fde.png',
      certificateImage: '/credentials/certs/fde.png',
    },
    {
      title: 'Anthropic Claude Certified Architect',
      issuer: 'Anthropic',
      category: 'cloud',
      badgeImage: '/credentials/badges/claude-architect.png',
      certificateImage: '/credentials/certs/claude-architect.png',
    },
    {
      title: 'Google Professional Data Engineer',
      issuer: 'Google Cloud',
      category: 'cloud',
      badgeImage: '/credentials/badges/gcp-data-engineer.png',
      certificateImage: '/credentials/certs/gcp-data-engineer.png',
    },
    {
      title: 'Google Associate Data Practitioner',
      issuer: 'Google Cloud',
      category: 'cloud',
      badgeImage: '/credentials/badges/gcp-associate-data.png',
      certificateImage: '/credentials/certs/gcp-associate-data.png',
    },
    {
      title: 'CPS Gemini Enterprise Agent Dev/Deployment',
      issuer: 'Google',
      category: 'cloud',
      badgeImage: '/credentials/badges/gemini-enterprise-agent.png',
      certificateImage: '/credentials/certs/gemini-enterprise-agent.png',
    },
    {
      title: 'Patent Laws for Engineers',
      issuer: 'NPTEL / IIT Madras',
      category: 'cloud',
      badgeImage: '/credentials/badges/patent-laws-engineers.png',
      certificateImage: '/credentials/certs/patent-laws-engineers.png',
    },
    {
      title: 'Course on Computer Concepts (CCC)',
      issuer: 'NIELIT',
      category: 'cloud',
      badgeImage: '/credentials/badges/ccc.png',
      certificateImage: '/credentials/certs/ccc.png',
    },
    { 
      title: 'NPTEL DISCIPLINE STAR',
      issuer: 'NPTEL / IIT Madras',
      category: 'cloud',
      badgeImage: '/credentials/badges/star.png',
      certificateImage: '/credentials/certs/star.png',
    },
  ],
  aiMlSecurity: [
    {
      title: 'Google Professional ML Engineer',
      issuer: 'Google Cloud',
      category: 'ai-security',
      badgeImage: '/credentials/badges/gcp-ml-engineer.png',
      certificateImage: '/credentials/certs/gcp-ml-engineer.png',
    },
    {
      title: 'Generative AI Leader',
      issuer: 'Google Cloud',
      category: 'ai-security',
      badgeImage: '/credentials/badges/genai-leader.png',
      certificateImage: '/credentials/certs/genai-leader.png',
    },
    {
      title: 'AWS Certified AI Practitioner',
      issuer: 'Amazon Web Services',
      category: 'ai-security',
      badgeImage: '/credentials/badges/aws-ai-practitioner.png',
      certificateImage: '/credentials/certs/aws-ai-practitioner.png',
    },
    {
      title: 'Microsoft AI Business Professional',
      issuer: 'Microsoft',
      category: 'ai-security',
      badgeImage: '/credentials/badges/ms-ai-business.png',
      certificateImage: '/credentials/certs/ms-ai-business.png',
    },
    {
      title: 'CyberOps Associate',
      issuer: 'Cisco',
      category: 'ai-security',
      badgeImage: '/credentials/badges/cyberops-associate.png',
      certificateImage: '/credentials/certs/cyberops-associate.png',
    },
    {
      title: 'Data Science for Engineers',
      issuer: 'NPTEL / IIT Madras',
      category: 'ai-security',
      badgeImage: '/credentials/badges/data-science-engineers.png',
      certificateImage: '/credentials/certs/data-science-engineers.png',
    },
    {
      title: 'Industry 4.0 & IIoT',
      issuer: 'NPTEL / IIT KGP',
      category: 'ai-security',
      badgeImage: '/credentials/badges/industry-4-iiot.png',
      certificateImage: '/credentials/certs/industry-4-iiot.png',
    },
    {
      title: 'Data Analytics with Python',
      issuer: 'NPTEL / IIT Roorkee',
      category: 'ai-security',
      badgeImage: '/credentials/badges/data-analytics.png',
      certificateImage: '/credentials/certs/data-analytics.png',
    },
  ],
};

export const CONTACT_DATA = {
  email: 'tushar.p.agrawall@gmail.com',
  phone: '+91 84397 20826',
  github: 'https://github.com/TUSHAR-top',
  githubDisplay: 'github.com/TUSHAR-top',
  linkedin: 'https://www.linkedin.com/in/tushar-agrawal-29516320a/',
  credly: 'https://www.credly.com/users/tushar-agrawal.6f7d0172/badges/credly',
  resumeUrl: '/resume.pdf',
  // Web3Forms public access key (set VITE_WEB3FORMS_ACCESS_KEY in .env / Render env vars)
  web3formsAccessKey: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '',
  formEndpoint: 'https://api.web3forms.com/submit',
};
