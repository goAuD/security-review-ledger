import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const skill = fileURLToPath(new URL('../skills/security-review-ledger/', import.meta.url));
const read = path => readFileSync(join(skill, path), 'utf8');
const resources = [
  'assets/ledger-template.md',
  'references/local-evidence.md',
  'references/standards.md',
];

test('the skill contains only the intended, nonempty regular files', () => {
  const expected = ['LICENSE', 'SKILL.md', 'agents/openai.yaml', ...resources];
  const files = [];
  for (const entry of readdirSync(skill, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const path = relative(skill, join(entry.parentPath, entry.name)).split(sep).join('/');
    assert.ok(entry.isFile(), `Expected a regular file: ${path}`);
    files.push(path);
  }
  assert.deepEqual(files.sort(), expected.sort());
  for (const path of files) assert.ok(read(path).trim(), `Empty skill file: ${path}`);
});

test('the bundled skill carries the repository license', () => {
  assert.equal(read('LICENSE'), read('../../LICENSE'));
});

test('the entry point links directly to the resources shipped with the skill', () => {
  // The skill uses simple inline links relative to SKILL.md.
  const links = new Set();
  for (const [, href] of read('SKILL.md').matchAll(/\]\(([^)]+)\)/g)) {
    if (href.startsWith('https://') || href.startsWith('#')) continue;
    const path = href.split('#')[0];
    assert.ok(resources.includes(path), `Unknown skill resource: ${href}`);
    links.add(path);
  }
  assert.deepEqual(links, new Set(resources));
});
