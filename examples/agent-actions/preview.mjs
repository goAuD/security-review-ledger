// The proposal is untrusted. All other inputs come from the host.
export function requestPreview(proposal, { actor, drafts, approval, now, queuePreview }) {
  if (!proposal || typeof proposal !== 'object' || Array.isArray(proposal)) return false;
  const keys = Object.keys(proposal);
  if (keys.length !== 3 || !['action', 'draftId', 'revision'].every(key => keys.includes(key))) {
    return false;
  }

  const { action, draftId, revision } = proposal;
  if (action !== 'queue-preview' || typeof draftId !== 'string' || !draftId.trim()) return false;
  if (!Number.isSafeInteger(revision) || revision <= 0) return false;

  if (!actor?.id || !actor.kitchenId || actor.role !== 'editor') return false;
  const draft = drafts.find(item => item.id === draftId && item.kitchenId === actor.kitchenId);
  if (!draft || draft.revision !== revision) return false;

  if (!approval || approval.used !== false) return false;
  if (approval.actorId !== actor.id || approval.kitchenId !== actor.kitchenId) return false;
  if (approval.action !== action || approval.draftId !== draft.id || approval.revision !== revision) {
    return false;
  }
  if (!Number.isSafeInteger(now) || !Number.isSafeInteger(approval.expires) || now >= approval.expires) {
    return false;
  }

  approval.used = true;
  queuePreview({ kitchenId: draft.kitchenId, draftId: draft.id, revision: draft.revision });
  return true;
}
