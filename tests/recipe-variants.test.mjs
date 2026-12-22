import assert from 'node:assert/strict';
import test from 'node:test';
import { readRecipe } from '../examples/recipe-access/read-recipe.mjs';

const recipes = [
  { id: 'r1', kitchenId: 'kitchen-a', title: 'Bean soup' },
  { id: 'r2', kitchenId: 'kitchen-b', title: 'Apple tart' },
];

for (const [label, query, header] of [
  ['T07 plain', false, false],
  ['T08 query only', true, false],
  ['T09 header only', false, true],
  ['T10 query and header', true, true],
]) {
  test(label + ' across two kitchens and four read decisions', async () => {
    for (const [own, foreign] of [recipes, recipes.toReversed()]) {
      const session = { kitchenId: own.kitchenId };
      for (const [id, actor, status, expected] of [
        [own.id, session, 200, { id: own.id, title: own.title }],
        [foreign.id, session, 404, { error: 'not found' }],
        ['absent', session, 404, { error: 'not found' }],
        [own.id, null, 401, { error: 'sign-in required' }],
      ]) {
        const url = new URL('https://example.test/recipe');
        url.searchParams.set('id', id);
        if (query) url.searchParams.set('kitchenId', foreign.kitchenId);
        const headers = header ? { 'X-Kitchen-ID': foreign.kitchenId } : {};
        const result = readRecipe(new Request(url, { headers }), actor, recipes);
        const context = [label, own.kitchenId, id, status].join(' / ');
        assert.equal(result.status, status, context);
        assert.deepEqual(await result.json(), expected, context);
      }
    }
  });
}

// Characterize the current handler separately from R1 and from a real cache.
test('T11 the handler emits private, no-store on 200, 401 and 404 responses', () => {
  const member = { kitchenId: 'kitchen-a' };
  for (const [id, session, status] of [['r1', member, 200], ['r1', null, 401], ['r2', member, 404]]) {
    const result = readRecipe(new Request('https://example.test/recipe?id=' + id), session, recipes);
    assert.equal(result.status, status);
    assert.equal(result.headers.get('Cache-Control'), 'private, no-store');
  }
});
