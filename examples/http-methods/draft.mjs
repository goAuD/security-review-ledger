// Synthetic dispatcher. The host supplies the session and decoded JSON.
const methods = ['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE'];
const allow = methods.join(', ');

function respond(status, headers = {}, body = null) {
  return new Response(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store', ...headers },
  });
}

function validFields(fields, replace) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return false;
  const keys = Object.keys(fields);
  if (!keys.length || (replace && keys.length !== 2)) return false;
  return keys.every(key => {
    if (key === 'title') return typeof fields.title === 'string' && fields.title.trim() !== '';
    if (key === 'servings') {
      return Number.isInteger(fields.servings) && fields.servings >= 1 && fields.servings <= 12;
    }
    return false;
  });
}

export function handleDraft(store, { method, session, id, fields }) {
  if (method === 'OPTIONS') return respond(204, { Allow: allow });
  if (method === 'QUERY') return respond(405, { Allow: allow });
  if (!methods.includes(method)) return respond(501);

  if (!session?.kitchenId) return respond(401, { 'WWW-Authenticate': 'Bearer realm="drafts"' });
  const index = store.drafts.findIndex(d => d.id === id && d.kitchenId === session.kitchenId);
  if (index < 0) return respond(404);

  const draft = store.drafts[index];
  if (method === 'GET' || method === 'HEAD') {
    if (session.role !== 'viewer' && session.role !== 'editor') return respond(403);
    const body = method === 'HEAD'
      ? null
      : JSON.stringify({ id, title: draft.title, servings: draft.servings });
    return respond(200, { 'Content-Type': 'application/json' }, body);
  }

  if (session.role !== 'editor') return respond(403);
  switch (method) {
    case 'POST':
      store.previews.push({ kitchenId: session.kitchenId, id });
      return respond(202);
    case 'PUT':
    case 'PATCH':
      if (!validFields(fields, method === 'PUT')) return respond(400);
      Object.assign(draft, fields);
      return respond(204);
    case 'DELETE':
      store.drafts.splice(index, 1);
      return respond(204);
    default:
      return respond(501);
  }
}
