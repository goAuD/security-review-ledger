import assert from 'node:assert/strict';
import test from 'node:test';
import { handleDraft } from './draft.mjs';

const viewer = { kitchenId: 'A', role: 'viewer' };
const editor = { kitchenId: 'A', role: 'editor' };
const original = { id: 'one', title: 'Soup', servings: 2, kitchenId: 'A' };
const other = { id: 'two', title: 'Tart', servings: 6, kitchenId: 'B' };
const edits = { title: 'Salad', servings: 4 };
const allowed = ['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE'];
const actions = ['POST', 'PUT', 'PATCH', 'DELETE'];
const fresh = () => ({ drafts: [{ ...original }, { ...other }], previews: [] });

function call(store, method, session = editor, id = 'one', fields = edits) {
  const response = handleDraft(store, { method, session, id, fields });
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store', method);
  return response;
}

function empty(response, status, message) {
  assert.equal(response.status, status, message);
  assert.equal(response.body, null, message);
}

test('H01 GET projects the local draft and HEAD keeps its metadata without a body', async () => {
  const store = fresh();
  for (const actor of [viewer, editor]) {
    const get = call(store, 'GET', actor);
    assert.equal(get.status, 200);
    assert.deepEqual(await get.json(), { id: 'one', title: 'Soup', servings: 2 });
    const head = call(store, 'HEAD', actor);
    empty(head, get.status);
    assert.equal(get.headers.get('Content-Type'), 'application/json');
    assert.equal(head.headers.get('Content-Type'), get.headers.get('Content-Type'));
  }
  assert.deepEqual(store, fresh());
});

test('H02 OPTIONS advertises the same method set as the 405 for QUERY', () => {
  const store = fresh();
  for (const [method, status] of [['OPTIONS', 204], ['QUERY', 405]]) {
    for (const session of [null, editor]) {
      const result = call(store, method, session);
      empty(result, status, method);
      assert.deepEqual(result.headers.get('Allow').split(/, */).sort(), [...allowed].sort());
      assert.deepEqual(store, fresh());
    }
  }
});

// IANA HTTP Method Registry, updated 2026-06-17. Exclude PRI and the reserved "*".
// Test the dispatcher directly. Fetch forbids construction of some of these requests.
const unimplemented = [
  'ACL', 'BASELINE-CONTROL', 'BIND', 'CHECKIN', 'CHECKOUT', 'CONNECT', 'COPY',
  'LABEL', 'LINK', 'LOCK', 'MERGE', 'MKACTIVITY', 'MKCALENDAR', 'MKCOL',
  'MKREDIRECTREF', 'MKWORKSPACE', 'MOVE', 'ORDERPATCH', 'PROPFIND', 'PROPPATCH',
  'REBIND', 'REPORT', 'SEARCH', 'TRACE', 'UNBIND', 'UNCHECKOUT', 'UNLINK', 'UNLOCK',
  'UPDATE', 'UPDATEREDIRECTREF', 'VERSION-CONTROL',
];

test('H03 unimplemented methods, case variants and an unknown token stop at dispatch', () => {
  for (const method of [...unimplemented, 'get', 'Patch', 'X-DRAFT']) {
    for (const actor of [null, editor]) {
      const store = fresh();
      empty(call(store, method, actor), 501, method);
      assert.deepEqual(store, fresh(), method);
    }
  }
});

test('H04 every protected method checks membership, record and role without side effects', () => {
  for (const method of ['GET', 'HEAD', ...actions]) {
    for (const session of [null, { role: 'editor' }]) {
      const store = fresh();
      const result = call(store, method, session);
      empty(result, 401, method);
      assert.equal(result.headers.get('WWW-Authenticate'), 'Bearer realm="drafts"', method);
      assert.deepEqual(store, fresh(), method);
    }
    const denials = [
      [editor, 'two', 404], [editor, 'missing', 404],
      [viewer, 'two', 404], [viewer, 'missing', 404],
      [{ kitchenId: 'A', role: 'unknown' }, 'one', 403],
    ];
    if (actions.includes(method)) denials.push([viewer, 'one', 403]);
    for (const [session, id, status] of denials) {
      const store = fresh();
      store.previews.push({ kitchenId: 'B', id: 'two' });
      const before = structuredClone(store);
      empty(call(store, method, session, id), status, method);
      assert.deepEqual(store, before, method);
    }
  }
});

test('H05 POST accepts a preview on each call and leaves the drafts alone', () => {
  const store = fresh();
  for (const count of [1, 2]) {
    empty(call(store, 'POST'), 202);
    assert.deepEqual(store.drafts, fresh().drafts);
    assert.deepEqual(store.previews, Array(count).fill({ kitchenId: 'A', id: 'one' }));
  }
});

test('H06 repeating PUT preserves the replacement and changes no other record', () => {
  const store = fresh();
  for (let i = 0; i < 2; i++) {
    empty(call(store, 'PUT'), 204);
    assert.deepEqual(store, { drafts: [{ ...original, ...edits }, other], previews: [] });
  }
});

test('H07 PATCH preserves omitted fields and accepts both serving limits', () => {
  const store = fresh();
  for (const servings of [1, 12]) {
    empty(call(store, 'PATCH', editor, 'one', { servings }), 204);
    assert.deepEqual(store, { drafts: [{ ...original, servings }, other], previews: [] });
  }
  empty(call(store, 'PATCH', editor, 'one', { title: 'New' }), 204);
  assert.deepEqual(store, { drafts: [{ ...original, servings: 12, title: 'New' }, other], previews: [] });
  empty(call(store, 'PATCH'), 204);
  assert.deepEqual(store, { drafts: [{ ...original, ...edits }, other], previews: [] });
});

test('H08 invalid input and attempts to change ownership or identity leave no partial writes', () => {
  for (const method of ['PUT', 'PATCH']) {
    const invalid = [
      null, [], {}, 'bad', { ...edits, title: ' ' }, { ...edits, title: 2 },
      { ...edits, servings: 0 }, { ...edits, servings: 13 }, { ...edits, servings: 1.5 },
      { ...edits, kitchenId: 'B' }, { ...edits, id: 'two' }, { ...edits, note: 'extra' },
    ];
    if (method === 'PUT') invalid.push({ title: 'Only' }, { servings: 3 });
    for (const fields of invalid) {
      const store = fresh();
      empty(call(store, method, editor, 'one', fields), 400, method);
      assert.deepEqual(store, fresh(), method);
    }
  }
});

test('H09 repeating DELETE changes the response but removes only the owned draft once', () => {
  const store = fresh();
  for (const status of [204, 404]) {
    empty(call(store, 'DELETE'), status);
    assert.deepEqual(store, { drafts: [other], previews: [] });
  }
});

test('H10 editing a second kitchen preserves the first draft and existing queue', async () => {
  const store = fresh();
  const second = { kitchenId: 'B', role: 'editor' };
  const draftB = { ...other, title: 'Bread' };
  const firstJob = { kitchenId: 'A', id: 'one' };
  empty(call(store, 'POST'), 202);
  empty(call(store, 'PATCH', second, 'two', { title: draftB.title }), 204);
  assert.deepEqual(store, { drafts: [original, draftB], previews: [firstJob] });
  const result = call(store, 'GET', second, 'two');
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { id: 'two', title: 'Bread', servings: 6 });
  empty(call(store, 'POST', second, 'two'), 202);
  empty(call(store, 'DELETE', second, 'two'), 204);
  assert.deepEqual(store, {
    drafts: [original],
    previews: [firstJob, { kitchenId: 'B', id: 'two' }],
  });
});
