import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { resources, skillFiles } from './skill-files.mjs';

const skill = fileURLToPath(new URL('../skills/security-review-ledger/', import.meta.url));
const read = path => readFileSync(join(skill, path), 'utf8');

function regularFiles(root) {
  const files = [];
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const path = relative(root, join(entry.parentPath, entry.name)).split(sep).join('/');
    assert.ok(entry.isFile(), `Expected a regular file: ${path}`);
    files.push(path);
  }
  return files.sort();
}

test('the skill contains only the intended, nonempty regular files', () => {
  const files = regularFiles(skill);
  assert.deepEqual(files, skillFiles.toSorted());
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

test('first-review preparation isolates the skill and inputs, optionally withholding tests', t => {
  const parent = mkdtempSync(join(tmpdir(), 'ledger-check-'));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const root = fileURLToPath(new URL('../', import.meta.url));
  const prepare = (...args) => execFileSync(process.execPath, [
    join(root, 'tests', 'prepare-first-review.mjs'), ...args,
  ], {
    cwd: parent,
    env: { ...process.env, TMPDIR: parent, TMP: parent, TEMP: parent },
    encoding: 'utf8',
    stdio: 'pipe',
  }).trim();

  for (const [client, directory] of [['claude-code', '.claude'], ['codex', '.agents']]) {
    for (const flags of [[], ['--source-only']]) {
      const trial = prepare(client, ...flags);
      const inputs = ['requirement.md', 'read-recipe.mjs'];
      if (flags.length === 0) inputs.push('read-recipe.test.mjs');
      const entries = [
        ...skillFiles.map(name => [directory + '/skills/security-review-ledger/' + name, read(name)]),
        ...inputs.map(name => {
          const path = 'examples/recipe-access/' + name;
          return [path, readFileSync(join(root, path), 'utf8')];
        }),
      ];
      assert.deepEqual(regularFiles(trial), entries.map(([path]) => path).sort());
      for (const [path, expected] of entries) {
        assert.equal(readFileSync(join(trial, path), 'utf8'), expected, path);
      }
    }
  }
  assert.throws(() => prepare('other'), /Usage:/);
  assert.throws(() => prepare('claude-code', '--unknown'), /Usage:/);
  assert.equal(readdirSync(parent).length, 4);
});
