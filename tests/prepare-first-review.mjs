// Run from the checkout, before starting the reviewing agent in the printed directory.
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { skillFiles } from './skill-files.mjs';

const clients = new Map([['claude-code', '.claude'], ['codex', '.agents']]);
const client = clients.get(process.argv[2]);
const sourceOnly = process.argv[3] === '--source-only';
if (!client || process.argv.length !== (sourceOnly ? 4 : 3)) {
  throw new Error('Usage: node tests/prepare-first-review.mjs <claude-code|codex> [--source-only]');
}

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const temp = realpathSync(tmpdir());
const rel = relative(root, temp);
if (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep)) {
  throw new Error('Choose a system temporary directory outside the checkout.');
}

const trial = mkdtempSync(join(temp, 'first-review-'));
function copy(source, destination) {
  const from = join(root, source);
  if (!lstatSync(from).isFile() || realpathSync(from) !== from) {
    throw new Error(`Expected a regular checkout file: ${source}`);
  }
  const to = join(trial, destination);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
}

try {
  for (const file of skillFiles) {
    const source = join('skills', 'security-review-ledger', file);
    copy(source, join(client, source));
  }
  const inputs = ['requirement.md', 'read-recipe.mjs'];
  if (!sourceOnly) inputs.push('read-recipe.test.mjs');
  for (const file of inputs) {
    const source = join('examples', 'recipe-access', file);
    copy(source, source);
  }
  console.log(trial);
} catch (error) {
  rmSync(trial, { recursive: true, force: true });
  throw error;
}
