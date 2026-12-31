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
    domain: 'Accenture · Multi-Agent',
    year: '2026',
    categories: ['Enterprise', 'Agentic AI'],
    defaultOpen: true,
    previewTag: '10+ AGENTS · BEDROCK',
    previewMetric: '120s API GW · IaC',
    summary:
      'An enterprise multi-agent orchestration engine where a centralized Master Agent routes intents and coordinates 10+ autonomous utility agents across Change Management workflows.',
    bullets: [
      'Architected Master-to-Utility agent orchestration using Amethyst Studio and structured prompt engineering.',
      'Engineered AWS-native RAG & Vector Search pipelines (Amazon Bedrock, Lambda, DynamoDB, S3, OpenSearch, Terraform) ingesting unstructured docs into validated JSON schemas.',
      'Elevated AWS API Gateway execution timeouts from 30s to 120s via quota scaling, eliminating request drops on heavy agent inference.',
    ],
    stack: [
      'Amazon Bedrock',
      'Python',
      'AWS Lambda',
      'OpenSearch',
      'DynamoDB',
      'Terraform',
      'API Gateway',
    ],
    diagram: {
      nodes: [
        {
          id: 'intent',
          label: 'User Intent',
          sublabel: 'API GW (120s)',
          tooltip: 'Ingress via scaled AWS API Gateway with 120s timeout quota for deep inference.',
          x: 95,
          y: 130,
        },
        {
          id: 'master',
          label: 'Master Agent',
          sublabel: 'Amethyst Studio',
          tooltip: 'Central router decomposing J&CM intents into deterministic tool & agent calls.',
          x: 290,
          y: 130,
        },
        {
          id: 'rag',
          label: 'Bedrock + OpenSearch',
          sublabel: 'Vector RAG',
          tooltip: 'Retrieves grounded enterprise chunks from S3-backed OpenSearch indexes.',
          x: 505,
          y: 62,
        },
        {
          id: 'utility',
          label: '10+ Utility Agents',
          sublabel: 'AWS Lambda',
          tooltip: 'Autonomous specialist agents executing Change Management sub-workflows.',
          x: 505,
          y: 198,
        },
        {
          id: 'output',
          label: 'Validated JSON',
          sublabel: 'DynamoDB State',
          tooltip: 'Schema-validated output persisted cleanly in DynamoDB with full audit trace.',
          x: 705,
          y: 130,
        },
      ],
      edges: [
        { from: 'intent', to: 'master' },
        { from: 'master', to: 'rag' },
        { from: 'master', to: 'utility' },
        { from: 'rag', to: 'output' },
        { from: 'utility', to: 'output' },
      ],
    },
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
    domain: 'Full-Stack · Multi-Agent RAG',
    year: '2026',
    categories: ['Full-Stack', 'Agentic AI'],
    previewTag: 'PRE-RETRIEVAL RBAC',
    previewMetric: 'FASTAPI + REACT + OPENXML',
    summary:
      'Zero-cloud-budget multi-agent enterprise briefing platform engineered with strict pre-retrieval RBAC and deterministic OpenXML .docx generation.',
    bullets: [
      'Full-stack FastAPI + React + TypeScript architecture running cleanly on constrained free-tier containers.',
      'Implemented local RAG vector indexing with SQLite + pre-retrieval permission filtering so unauthorized chunks never reach the LLM context.',
      'Automated branded executive .docx report generation via python-docx and OpenXML.',
    ],
    stack: ['FastAPI', 'React', 'TypeScript', 'Python', 'SQLite', 'OpenXML', 'Docker'],
    links: {
      demo: 'https://clientbriefingdrafter.onrender.com',
      github: 'https://github.com/TUSHAR-top',
    },
    diagram: {
      nodes: [
        {
          id: 'ui',
          label: 'React / TS UI',
          sublabel: 'Client Workspace',
          tooltip: 'Interactive brief builder with role simulation and live generation progress.',
          x: 85,
          y: 130,
        },
        {
          id: 'api',
          label: 'FastAPI + RBAC',
          sublabel: 'Permission Gate',
          tooltip: 'Filters document ACLs prior to vector search so restricted data never enters context.',
          x: 245,
          y: 130,
        },
        {
          id: 'vec',
          label: 'Local Vector RAG',
          sublabel: 'SQLite Index',
          tooltip: 'Zero-budget semantic + keyword hybrid retrieval inside containerized SQLite.',
          x: 410,
          y: 130,
        },
        {
          id: 'synth',
          label: 'Multi-Agent',
          sublabel: 'Synthesizer',
          tooltip: 'Specialist writer + critic agents verify factual alignment before export.',
          x: 575,
          y: 130,
        },
        {
          id: 'docx',
          label: 'OpenXML .docx',
          sublabel: 'python-docx',
          tooltip: 'Compiles structured sections into styled executive Word deliverables.',
          x: 725,
          y: 130,
        },
      ],
      edges: [
        { from: 'ui', to: 'api' },
        { from: 'api', to: 'vec' },
        { from: 'vec', to: 'synth' },
        { from: 'synth', to: 'docx' },
      ],
    },
  },
  {
    id: '04',
    title: 'TechnoSpec AI',
    domain: 'AI Engineering · Spec Intelligence',
    year: '2026',
    categories: ['Full-Stack', 'Agentic AI'],
    previewTag: 'SPEC EXTRACTION',
    previewMetric: 'COMPLIANCE MATRIX',
    summary:
      'AI-driven technical specification extraction and compliance comparison engine built to turn dense industrial datasheets into structured engineering matrices.',
    bullets: [
      'Automated multi-document spec parsing with structured LLM output validation.',
      'Built interactive comparison views to surface spec gaps and vendor deviations in seconds.',
    ],
    stack: ['Python', 'FastAPI', 'LLMs', 'React', 'Docker'],
    links: {
      github: 'https://github.com/TUSHAR-top/Unicel-AI',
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
