import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const skill = new URL('../skills/security-review-ledger/', import.meta.url);
const read = path => readFileSync(new URL(path, skill), 'utf8');

test('the bundled skill carries the repository license', () => {
  assert.equal(read('LICENSE'), read('../../LICENSE'));
});

test('the entry point links directly to the resources shipped with the skill', () => {
  // Check our simple inline file links against the actual, case-sensitive inventory.
  const resources = ['assets', 'references'].flatMap(directory =>
    readdirSync(new URL(directory, skill), { withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => `${directory}/${entry.name}`)
  );
  const links = new Set();
  for (const [, href] of read('SKILL.md').matchAll(/\]\(([^)]+)\)/g)) {
    const url = new URL(href, skill);
    if (url.protocol === 'https:') continue;
    assert.ok(url.href.startsWith(skill.href), `Link leaves the skill: ${href}`);
    url.hash = '';
    const path = decodeURIComponent(url.href.slice(skill.href.length));
    assert.ok(resources.includes(path), `Missing skill resource: ${href}`);
    links.add(path);
  }
  assert.ok(links.size > 0, 'No resources linked from SKILL.md');
  assert.deepEqual(links, new Set(resources));
});
