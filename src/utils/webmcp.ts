/**
 * WebMCP: exposes structured, read-only tools to in-browser AI agents
 * (https://github.com/webmachinelearning/webmcp). Agents can call these
 * instead of scraping the DOM. Feature-detected, so it's a no-op in
 * browsers without a model context.
 */

const SITE = 'https://ayeangad.xyz';

const PAGES = [
  { path: '/', title: 'Home', description: 'Overview, bio, and selected work.' },
  { path: '/resume', title: 'Resume', description: 'Experience, skills, and projects.' },
  { path: '/writing', title: 'Writing', description: 'Technical articles on retrieval, agents, and AI engineering.' },
  { path: '/archive', title: 'Code Archive', description: 'Open-source projects and experiments.' },
  { path: '/writing/context-os', title: 'What Actually Deserves to Be in the Context Window', description: 'Lessons from building ContextOS, a hybrid retrieval and planning pipeline.' },
  { path: '/writing/retrieval-arena', title: 'What I Learned Building an Evaluation Framework for RAG', description: 'BM25 vs vector vs hybrid retrieval and LLM-as-a-judge under identical conditions.' },
] as const;

const PROJECTS = [
  { name: 'Tacit Routes', url: 'https://github.com/ayeangad/tacit-routes', summary: 'A 147k-weight model that predicts how Amazon drivers order their stops, beating Claude Opus 5.5 in a pre-registered evaluation.' },
  { name: 'Check and Retry', url: 'https://github.com/ayeangad/check-and-retry', summary: 'What self-checking and retrying does for image-workflow agents on real ComfyUI.' },
  { name: 'basediff', url: 'https://github.com/ayeangad/basediff', summary: 'Paired regression gate for swapping the model under a working system.' },
  { name: 'Trace-to-Specialist', url: 'https://github.com/ayeangad/Trace-to-Specialist', summary: 'Trace mining, model routing, and SFT + GRPO specialist training.' },
  { name: 'CacheSpeech', url: 'https://github.com/ayeangad/CacheSpeech', summary: 'Cache-aware streaming ASR inference study.' },
  { name: 'ContextOS', url: 'https://github.com/ayeangad/ContextOS', summary: 'Token-budget-aware context orchestration and retrieval for long-horizon LLM agents.' },
  { name: 'Retrieval Arena', url: `${SITE}/writing/retrieval-arena`, summary: 'An evaluation framework comparing chunking and retrieval strategies.' },
] as const;

const PROFILE = {
  name: 'Angad Sankhla',
  role: 'Applied AI Engineer',
  currently: 'Urumi AI (Sep 2026 – present)',
  focus: ['Retrieval systems', 'AI infrastructure', 'LLM evaluation'],
  resumePdf: `${SITE}/resume/Angad_Sankhla_Resume.pdf`,
  links: {
    github: 'https://github.com/ayeangad',
    linkedin: 'https://linkedin.com/in/angad-sankhla',
    twitter: 'https://twitter.com/ayeangad',
  },
  llmsTxt: `${SITE}/llms.txt`,
};

type ToolResult = { content: { type: 'text'; text: string }[] };

interface WebMCPTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<ToolResult> | ToolResult;
}

interface ModelContext {
  registerTool?: (tool: WebMCPTool) => unknown;
}

const json = (data: unknown): ToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
});

const EMPTY_SCHEMA = { type: 'object', properties: {}, additionalProperties: false };

export function registerWebMCPTools(navigate: (path: string) => void): void {
  const mc =
    (navigator as Navigator & { modelContext?: ModelContext }).modelContext ??
    (document as Document & { modelContext?: ModelContext }).modelContext;
  if (!mc?.registerTool) return;

  const tools: WebMCPTool[] = [
    {
      name: 'get_profile',
      description: "Get Angad Sankhla's profile: role, current employer, focus areas, resume PDF and social links.",
      inputSchema: EMPTY_SCHEMA,
      annotations: { readOnlyHint: true },
      execute: () => json(PROFILE),
    },
    {
      name: 'list_projects',
      description: 'List Angad Sankhla\'s selected projects with links and one-line summaries.',
      inputSchema: EMPTY_SCHEMA,
      annotations: { readOnlyHint: true },
      execute: () => json(PROJECTS),
    },
    {
      name: 'list_pages',
      description: 'List every page on ayeangad.xyz (including articles) with its path and description.',
      inputSchema: EMPTY_SCHEMA,
      annotations: { readOnlyHint: true },
      execute: () => json(PAGES.map((p) => ({ ...p, url: `${SITE}${p.path}` }))),
    },
    {
      name: 'open_page',
      description: 'Navigate this site to one of its pages. Use list_pages to see valid paths.',
      inputSchema: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            enum: PAGES.map((p) => p.path),
            description: 'Site path to open, e.g. "/resume".',
          },
        },
        required: ['path'],
        additionalProperties: false,
      },
      execute: ({ path }) => {
        const page = PAGES.find((p) => p.path === path);
        if (!page) return json({ ok: false, error: `Unknown path: ${String(path)}` });
        navigate(page.path);
        return json({ ok: true, opened: `${SITE}${page.path}`, title: page.title });
      },
    },
  ];

  for (const tool of tools) {
    try {
      mc.registerTool(tool);
    } catch (err) {
      console.warn(`[webmcp] could not register ${tool.name}`, err);
    }
  }
}
