// The installer fixture and package tests share an explicit allowlist.
export const resources = [
  'assets/ledger-template.md',
  'references/ai-agents.md',
  'references/http-methods.md',
  'references/local-evidence.md',
  'references/standards.md',
];

export const skillFiles = ['LICENSE', 'SKILL.md', 'agents/openai.yaml', ...resources];
