import assert from 'node:assert/strict';
import test from 'node:test';
import { readRecipe } from './read-recipe.mjs';

test('T06 member receives only the stored recipe ID under R2', async () => {
  const recipes = [{ id: 'r1', kitchenId: 'kitchen-a', title: 'Bean soup' }];
  const request = new Request('https://example.test/recipe?id=r1');
  const result = readRecipe(request, { kitchenId: 'kitchen-a' }, recipes);

  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { id: 'r1' });
});
