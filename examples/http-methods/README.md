# Which HTTP methods can change a draft?

**A viewer could read a local draft. Only an editor of the owning kitchen changed it or queued work in the tested cases.** A second DELETE returned 404 after the first returned 204. Both left the same final state. A second POST added another preview.

[Contract D1](requirement.md) governs this synthetic endpoint. The [dispatcher](draft.mjs) receives a method token, a trusted session and decoded fields, with two kitchen drafts and an in-memory queue. This is a separate scope from the original recipe read. The IDs below belong to this ledger.

## Checks performed

Each row has state `no-issue-observed` within the named inputs for [A1](#reproduce-a1). The [tests](draft.test.mjs) compare responses **and** stored effects. The [method guide](../../skills/security-review-ledger/references/http-methods.md) explains how to select a comparison.

| ID and rule | A1 evidence | Observed outcome | Reference used to design the check |
| --- | --- | --- | --- |
| SR-101 · D1.1 | H02, H03 | Public OPTIONS returned 204. QUERY returned 405. Both Allow sets matched the seven permitted methods. Unimplemented tokens returned 501. No writes. | [ASVS v5.0.0-4.1.4](https://github.com/OWASP/ASVS/blob/v5.0.0_release/5.0/en/0x13-V4-API-and-Web-Service.md#v41-generic-web-service-security) guides explicit support. [RFC 9110 §§9.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.1) and [15.5.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6) distinguish a route denial from an unavailable method and require Allow on 405. |
| SR-102 · D1.2 | H04, H10 | Each of the six protected methods returned 401 with a challenge for missing membership, 404 for foreign or missing records and 403 for a disallowed local role. The drafts and queue were unchanged on denial. A second kitchen edited its own draft. | [ASVS v5.0.0-8.2.1 and 8.2.2](https://github.com/OWASP/ASVS/blob/v5.0.0_release/5.0/en/0x17-V8-Authorization.md#v82-general-authorization-design) separate function and record decisions. D1 defines the role and disclosure policy. |
| SR-103 · D1.3 | H01, H04 | GET returned only the three required fields. HEAD matched status and media type for the allowed read. HEAD content was absent on success and denial. | [RFC 9110 §9.3.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.2) governs HEAD content. D1 defines the projection. |
| SR-104 · D1.4 | H05, H10 | Each accepted POST produced a separate queue entry. Another kitchen's action preserved existing work. | D1 defines this operation and its retry behavior. |
| SR-105 · D1.4–5 | H06–H08 | PUT replaced both fields, PATCH preserved omitted fields. Invalid fields, ID and ownership changes returned 400 without partial writes. | [RFC 5789 §2](https://www.rfc-editor.org/rfc/rfc5789.html#section-2) informs atomic PATCH. D1 defines the editable fields. |
| SR-106 · D1.4 | H09, H10 | Repeated DELETE removed only the selected draft once and preserved queued previews. | [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) guides the comparison of effects. |

**Method inventory.** The [IANA registry](https://www.iana.org/assignments/http-methods/) dated 2026-06-17 lists 41 entries. This fixture exercises 39 method names at dispatch. Seven are permitted, QUERY is implemented elsewhere by contract, and the 31 in H03 are unimplemented. H03 also checks two case variants and one unknown token. The remaining entries are [PRI in the HTTP/2 preface](https://www.rfc-editor.org/rfc/rfc9113.html#section-3.4) and the [reserved name `*`](https://www.rfc-editor.org/rfc/rfc9110.html#section-18.2). No HTTP traffic was sent.

## Known gaps

| ID and state | Boundary and next check |
| --- | --- |
| SR-107 · `unexamined` | SR-101–103 start after routing and identity selection. Inspect the real gateway, implicit methods, overrides, session binding, revocation and CORS policy if integrated. |
| SR-108 · `unexamined` | All A1 responses carried `Cache-Control: private, no-store`. Check two sessions at the deployed cache boundary before concluding isolation. |
| SR-109 · `unexamined` | SR-104–106 stop at in-memory state. Define what the worker should do with a deleted draft before testing delivery. Check concurrency and persistence against the actual store. |

Revisit affected rows when method support, ownership, role checks, validation or queue semantics change. Preserve A1 for D1.

## Reproduce A1

Run from the repository root with Node.js 22.20 or later.

```sh
node --test --test-reporter=tap examples/http-methods/draft.test.mjs
```

[A1 TAP output](evidence/a1.tap) · 2026-12-22T09:27:19Z · Fedora Linux 45 · Node.js 22.23.4 · 10 passed, zero failed or skipped, exit 0. Keep later runs separate. These SHA-256 values identify the exact LF bytes used for this local run before commit.

| Reviewed input | SHA-256 |
| --- | --- |
| [requirement.md](requirement.md) | `08e3eae01e8166ca9df952cc95a6d6ae3d8bb95dd669e73507c90ba543b8044d` |
| [draft.mjs](draft.mjs) | `5471a6fa77bead713d928bd87bfdb46b5fe5afc97d9c90b5e667e87f88596b3e` |
| [draft.test.mjs](draft.test.mjs) | `5c953c05b0a03ed539ebd984a152130e217ae8713d92289f65ccdd75bb146b7a` |
