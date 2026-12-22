# Draft endpoint · synthetic contract D1

This exercise defines a **separate** kitchen draft endpoint. It begins after routing and JSON decoding. A call supplies a case-sensitive method, a draft ID, a trusted session and optional decoded fields. The only effects are the draft list and a preview queue in memory. All responses carry `Cache-Control: private, no-store`. Errors and 204 responses have no body.

## Decisions in order

1. **D1.1 · Method.** This example server implements GET, HEAD, OPTIONS, POST, PUT, PATCH, DELETE and QUERY. This route permits all of those except QUERY. OPTIONS is public and returns 204. QUERY returns 405. Both advertise exactly the seven permitted methods in Allow. Other method tokens return 501. OPTIONS, QUERY and unimplemented methods leave both stores unchanged. Method overrides are outside the fixture.
2. **D1.2 · Membership and record.** For the six protected methods, a missing session or missing kitchen membership returns 401 with a Bearer challenge for realm `drafts`. A foreign or missing draft returns 404. Only the server-supplied membership determines ownership. A viewer may read. Only an editor of the owning kitchen may change a draft or queue a preview. Other roles have no access. Return 403 when a known local draft is outside the role's permissions. Denials must leave both stores unchanged.
3. **D1.3 · Reads.** GET returns 200 with exactly the stored `id`, `title` and `servings`. HEAD makes the same access decision and returns the same status, media type and cache policy without content. Neither operation changes state.
4. **D1.4 · Actions.** POST queues one preview of the selected draft per accepted call and returns 202 without content. PUT replaces both editable fields and PATCH changes only the supplied editable fields. Both return 204. DELETE removes the draft and returns 204. Repeating the deletion returns 404. Only POST adds to the queue. All existing queue entries survive edits and deletions. No action may change another draft.
5. **D1.5 · Inputs.** PUT and PATCH accept a decoded JSON object with a nonblank string `title` and/or an integer `servings` from 1 to 12. PUT requires both. Reject empty, invalid or extra fields as a single unit with 400 before any write. In particular, ownership and record IDs are immutable.

These status codes, the supported set and the domain choices belong to D1. A real gateway, HTTP parsing, browser CORS, session issuance and revocation, shared caches, concurrent storage and delivery by a worker are outside the fixture.
