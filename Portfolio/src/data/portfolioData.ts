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
  availabilityBadge: 'Open to AI/ML, Agentic AI & Forward Deployed Engineering roles · Relocation: Yes',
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
    { target: 13, suffix: '+', label: 'CLOUD & AI CERTS' },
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
  diagramType?: 'jcm-orchestrator' | 'clientbrief-ai' | 'technospec-ai';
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
    title: 'Client Brief Drafter',
    domain: 'Accenture × Microsoft · Agentic AI',
    year: '2024–2026',
    categories: ['Enterprise', 'Agentic AI'],
    previewTag: '90% FASTER · GOLDEN AWARD',
    previewMetric: 'COPILOT STUDIO × OPENXML',
    summary:
      'Co-engineered with the Microsoft Copilot Studio Product Team to automate executive client briefings over enterprise repositories—slashing turnaround times by 90%.',
    bullets: [
      'Orchestrated multi-step agent reasoning with grounded guardrails, dynamic template binding, and role-based access control (RBAC).',
      'Built a deterministic document assembly pipeline using OpenXML, Dataverse, and Power Automate, eliminating manual synthesis errors.',
      'Recognized with the OCEO Hackathon 1st Prize Golden Award and G.O.A.T of the Month.',
    ],
    stack: [
      'Copilot Studio',
      'OpenXML',
      'Power Automate',
      'Dataverse',
      'Microsoft Graph',
      'SharePoint',
    ],
    diagram: {
      nodes: [
        {
          id: 'repos',
          label: 'Enterprise Repos',
          sublabel: 'SharePoint · Graph',
          tooltip: 'Indexes executive docs, account briefs, and SharePoint repositories via MS Graph.',
          x: 85,
          y: 130,
        },
        {
          id: 'copilot',
          label: 'Copilot Studio',
          sublabel: 'Multi-Step Agent',
          tooltip: 'Orchestrates reasoning and section synthesis with strict template binding.',
          x: 245,
          y: 130,
        },
        {
          id: 'rbac',
          label: 'RBAC & Guardrails',
          sublabel: 'Grounded Policy',
          tooltip: 'Enforces identity-scoped permissions and deterministic citation grounding.',
          x: 410,
          y: 130,
        },
        {
          id: 'power',
          label: 'Power Automate',
          sublabel: '+ Dataverse',
          tooltip: 'Coordinates async workflow state, approval hooks, and structured metadata.',
          x: 575,
          y: 130,
        },
        {
          id: 'docx',
          label: 'OpenXML .docx',
          sublabel: 'Executive Brief',
          tooltip: 'Generates pixel-accurate, branded executive Word briefings 90% faster.',
          x: 725,
          y: 130,
        },
      ],
      edges: [
        { from: 'repos', to: 'copilot' },
        { from: 'copilot', to: 'rbac' },
        { from: 'rbac', to: 'power' },
        { from: 'power', to: 'docx' },
      ],
    },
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
    domain: 'FinOps · AI Analytics',
    year: '2026',
    categories: ['Full-Stack', 'Enterprise'],
    previewTag: 'FINOPS ANALYTICS',
    previewMetric: 'ANOMALY SIGNALS',
    summary:
      'Real-time AI margin intelligence prototype surfacing pricing anomalies, unit-cost drift, and profitability signals for operations teams.',
    bullets: [
      'Built automated anomaly detection and natural-language margin diagnostics over operational datasets.',
      'Shipped containerized full-stack dashboard on Render with instant scenario simulation.',
    ],
    stack: ['Python', 'TypeScript', 'React', 'Generative AI', 'Render'],
    links: {
      github: 'https://github.com/TUSHAR-top/Unicel-AI',
    },
  },
  {
    id: '06',
    title: 'Autonomous 3D Navigation Agent',
    domain: 'R&D · Spatial AI',
    year: '2026',
    categories: ['R&D', 'Agentic AI'],
    previewTag: 'SPATIAL POLICY LOOP',
    previewMetric: '3D PATHFINDING',
    summary:
      'Python-based autonomous agent engineered for real-time 3D spatial navigation, obstacle avoidance, and goal-directed path planning.',
    bullets: [
      'Implemented continuous state-space decision loop balancing exploration, collision avoidance, and shortest-path convergence.',
      'Designed modular perception-to-action pipeline for deterministic testing and telemetry logging.',
    ],
    stack: ['Python', 'Autonomous Agents', 'Pathfinding', 'Simulation'],
    links: {
      github: 'https://github.com/TUSHAR-top',
    },
    diagram: {
      nodes: [
        {
          id: 'env',
          label: '3D Environment',
          sublabel: 'Spatial State',
          tooltip: 'Continuously samples 3D coordinates, target vectors, and obstacle bounds.',
          x: 85,
          y: 130,
        },
        {
          id: 'perc',
          label: 'Perception Parser',
          sublabel: 'Feature Vector',
          tooltip: 'Normalizes spatial distances and local occupancy grids per simulation tick.',
          x: 245,
          y: 130,
        },
        {
          id: 'policy',
          label: 'Policy Agent',
          sublabel: 'Pathfinding Loop',
          tooltip: 'Computes optimal trajectory balancing exploration and goal convergence.',
          x: 410,
          y: 130,
        },
        {
          id: 'guard',
          label: 'Collision Guard',
          sublabel: 'Safety Filter',
          tooltip: 'Validates next waypoint against hard obstacle clearance thresholds.',
          x: 575,
          y: 130,
        },
        {
          id: 'act',
          label: '3D Actuation',
          sublabel: 'Telemetry Log',
          tooltip: 'Executes movement step and logs deterministic state-action telemetry.',
          x: 725,
          y: 130,
        },
      ],
      edges: [
        { from: 'env', to: 'perc' },
        { from: 'perc', to: 'policy' },
        { from: 'policy', to: 'guard' },
        { from: 'guard', to: 'act' },
      ],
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
      'Awarded OCEO Hackathon 1st Prize Golden Award and G.O.A.T of the Month for shipping Client Brief Drafter.',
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
  copy: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: '01',
    title: 'Spec',
    copy: "I define the brief: system boundaries, RBAC rules, latency budgets, and what 'done' looks like.",
  },
  {
    id: '02',
    title: 'Antigravity',
    copy: 'Spins up the architecture, wires full-stack boilerplate, and iterates fast inside my workspace.',
  },
  {
    id: '03',
    title: 'Claude Code',
    copy: 'Takes the deep refactors in parallel: edge-case tests, schema migrations, and pipeline hardening.',
  },
  {
    id: '04',
    title: 'Review',
    copy: 'I read every diff. Agents write drafts; engineers own guardrails and outcomes.',
  },
  {
    id: '05',
    title: 'Ship',
    copy: 'CI goes green, Terraform/Docker deploys cleanly, and I monitor latency in production.',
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
      { name: 'Power Automate', exp: 'PROD', tooltip: 'Enterprise triggers' },
      { name: 'Git', exp: 'DAILY', tooltip: 'git log --graph' },
      { name: 'VS Code', exp: 'DAILY', tooltip: 'Vim-mode ready' },
    ],
  },
];

export const CERTIFICATIONS_DATA = {
  honors: [
    '🏆 OCEO Hackathon 1st Prize Golden Award (Accenture)',
    '🐐 G.O.A.T of the Month (Office of the CEO IT)',
    '🎓 GATE Qualified (DS & AI)',
  ],
  cloudAndArch: [
    { name: 'Anthropic Claude Certified Architect', issuer: 'Anthropic' },
    { name: 'Google Professional Data Engineer', issuer: 'Google Cloud' },
    { name: 'Google Associate Data Practitioner', issuer: 'Google Cloud' },
    { name: 'CPS Gemini Enterprise Agent Dev/Deployment', issuer: 'Google' },
    { name: 'Patent Laws for Engineers', issuer: 'NPTEL / IP' },
  ],
  aiMlSecurity: [
    { name: 'Google Professional ML Engineer', issuer: 'Google Cloud' },
    { name: 'Generative AI Leader', issuer: 'Google Cloud' },
    { name: 'AWS Certified AI Practitioner', issuer: 'Amazon Web Services' },
    { name: 'Microsoft AI Business Professional', issuer: 'Microsoft' },
    { name: 'CyberOps Associate', issuer: 'Cisco' },
    { name: 'Data Science for Engineers', issuer: 'NPTEL' },
    { name: 'Industry 4.0 & IIoT', issuer: 'NPTEL' },
    { name: 'Data Analytics', issuer: 'Certification' },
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
  // Optional Formspree / Web3Forms endpoint. Leave empty to use built-in toast + mailto fallback.
  formEndpoint: '',
};
