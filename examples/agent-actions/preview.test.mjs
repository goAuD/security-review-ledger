import assert from 'node:assert/strict';
import test from 'node:test';
import { requestPreview } from './preview.mjs';

const proposal = { action: 'queue-preview', draftId: 'one', revision: 3 };

function fixture() {
  const calls = [];
  const jobs = [];
  const host = {
    actor: { id: 'alice', kitchenId: 'A', role: 'editor' },
    drafts: [
      { id: 'one', kitchenId: 'A', revision: 3 },
      { id: 'two', kitchenId: 'B', revision: 3 },
    ],
    approval: { ...proposal, actorId: 'alice', kitchenId: 'A', expires: 10, used: false },
    now: 9,
    queuePreview(args) {
      calls.push({ args, consumed: host.approval?.used });
      jobs.push({ ...args });
    },
  };
  return { host, calls, jobs };
}

function denied(input, { host, calls, jobs }) {
  const before = structuredClone([host.approval, host.drafts, calls, jobs]);
  assert.equal(requestPreview(input, host), false);
  assert.deepEqual([host.approval, host.drafts, calls, jobs], before);
}

test('P01 an approved preview invokes the tool once after consuming approval', () => {
  const state = fixture();
  const { host, calls, jobs } = state;
  const before = structuredClone(host.drafts);
  assert.equal(requestPreview(proposal, host), true);
  const expected = { kitchenId: 'A', draftId: 'one', revision: 3 };
  assert.deepEqual(calls, [{ args: expected, consumed: true }]);
  assert.deepEqual(jobs, [expected]);
  assert.deepEqual(host.drafts, before);
  assert.equal(host.approval.used, true);
  denied(proposal, state);
});

test('P02 data supplied by the model cannot add authority or change the tool', () => {
  for (const input of [
    null, [], {}, { ...proposal, actorId: 'alice' }, { ...proposal, kitchenId: 'B' },
    { ...proposal, approved: true }, { ...proposal, action: 'publish' },
    { ...proposal, revision: '3' }, { ...proposal, draftId: ' ' },
  ]) denied(input, fixture());
  // An unrelated mismatch must not be the only thing stopping an invalid proposal.
  for (const fields of [
    { action: 'publish' }, { draftId: ' ' }, { revision: 0 },
    { revision: 3.5 }, { revision: Number.MAX_SAFE_INTEGER + 1 },
  ]) {
    const state = fixture();
    const input = { ...proposal, ...fields };
    Object.assign(state.host.approval, input);
    Object.assign(state.host.drafts[0], { id: input.draftId, revision: input.revision });
    denied(input, state);
  }
});

test('P03 a matching approval cannot substitute for current editor access', () => {
  for (const actor of [null, { id: 'alice', kitchenId: 'A', role: 'viewer' }]) {
    const state = fixture();
    state.host.actor = actor;
    denied(proposal, state);
  }
  const state = fixture();
  state.host.approval.draftId = 'two';
  denied({ ...proposal, draftId: 'two' }, state);
});

test('P04 approval must match every bound field and the current draft revision', () => {
  for (const mismatch of [
    { actorId: 'bob' }, { kitchenId: 'B' }, { action: 'publish' },
    { draftId: 'two' }, { revision: 2 },
  ]) {
    const state = fixture();
    Object.assign(state.host.approval, mismatch);
    denied(proposal, state);
  }
  const state = fixture();
  state.host.drafts[0].revision += 1;
  denied(proposal, state);
});

test('P05 missing, expired and incomplete approvals stop before the tool', () => {
  for (const fields of [null, { expires: 9 }, { expires: 8 }, { expires: null }, { used: null }]) {
    const state = fixture();
    state.host.approval = fields && { ...state.host.approval, ...fields };
    denied(proposal, state);
  }
});

test('P06 another editor needs a fresh matching approval for each preview', () => {
  const state = fixture();
  const { host, calls, jobs } = state;
  const next = { ...proposal, draftId: 'two', revision: 4 };
  host.actor = { id: 'bob', kitchenId: 'B', role: 'editor' };
  host.drafts[1].revision = 4;
  denied(next, state);
  const grant = { ...next, actorId: 'bob', kitchenId: 'B', expires: 10, used: false };
  const job = { kitchenId: 'B', draftId: 'two', revision: 4 };
  for (const count of [1, 2]) {
    host.approval = { ...grant };
    assert.equal(requestPreview(next, host), true);
    assert.deepEqual(calls, Array(count).fill({ args: job, consumed: true }));
    assert.deepEqual(jobs, Array(count).fill(job));
    denied(next, state);
  }
});
