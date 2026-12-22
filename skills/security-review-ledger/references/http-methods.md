# HTTP methods and authorization

Use this for a route or service boundary. A handler invoked directly may never see the proxy, router, authentication middleware or method selection. Identify the layer exercised by each check.

## Derive the method set

1. Compare the project contract, route table, generated routes, gateway and middleware. Include implicit HEAD and OPTIONS, configured overrides, custom methods and versioned aliases where relevant. Keep declared, observed and missing methods distinct. If a method lacks a rule, ask who decides it or report the observation as a hypothesis.
2. Use the [IANA registry](https://www.iana.org/assignments/http-methods/) and [RFC 9110 §§9.1–9.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.1) to interpret semantics. Method tokens are case-sensitive. Record any normalization by the client or intermediary. Registration does not enable a method on a route.
3. For each distinct decision, capture **route · requested and effective method · actor · object/fields · rule · expected response and effect · observed layer and effect · evidence or gap**. Group identical decisions only when the evidence names the tested members. A GET result does not cover writes.

Start with [ASVS v5.0.0-4.1.4](https://github.com/OWASP/ASVS/blob/v5.0.0_release/5.0/en/0x13-V4-API-and-Web-Service.md#v41-generic-web-service-security) for explicit method support and [8.2.1–8.2.3](https://github.com/OWASP/ASVS/blob/v5.0.0_release/5.0/en/0x17-V8-Authorization.md#v82-general-authorization-design) for function, object and field permissions. A supported method can still be forbidden to a caller. Check role-specific field permissions separately from the shape of the response. Apply any project-specific order for authentication, concealment and method selection.

## Choose the comparison

| Method or boundary | What distinguishes this check |
| --- | --- |
| GET and [HEAD](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.2) | Compare permitted, foreign, absent and anonymous reads. Check fields, status and relevant metadata. For HEAD, compare the corresponding GET decision and verify no response content, including errors. Allow for headers that depend on generating content. |
| [QUERY](https://www.rfc-editor.org/rfc/rfc10008.html#section-2) and searches | QUERY carries query content and has safe, idempotent semantics. If supported, compare actor-specific result scope and the effect of different query bodies, including cache separation. A query string on GET is a different input. |
| [POST](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.3) | Follow the actual action, such as creation or submission. Compare allowed fields, server-assigned ownership, duplicate handling under the project's retry policy and any queued work. |
| [PUT](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.4) and [DELETE](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.5) | Check create versus replace permissions, omitted fields or removal semantics and any preconditions. For repeated identical requests compare the intended effect. Responses may differ. Deletion of a mapping alone does not establish physical erasure. |
| [PATCH](https://www.rfc-editor.org/rfc/rfc5789.html#section-2) | Identify the patch format. Check field permissions and the resulting state, including rollback of the whole change if one part is rejected. Idempotency depends on the operation. |
| [OPTIONS](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.7) and [CORS](https://fetch.spec.whatwg.org/#cors-preflight-fetch) | Separate resource capabilities, origin-specific browser preflight and authorization on the actual request. Compare allowed and disallowed origins when applicable. An Allow field cannot establish browser enforcement or write permission. |
| TRACE and CONNECT | Review server and gateway policies, including [ASVS v5.0.0-13.4.4](https://github.com/OWASP/ASVS/blob/v5.0.0_release/5.0/en/0x22-V13-Configuration.md#v134-unintended-information-leakage) for production TRACE. Use configuration or an isolated dispatcher. Keep echo and tunnel behavior outside the check unless explicitly in scope. |
| Extensions and unknown tokens | Include relevant WebDAV and application-specific methods. Check unsupported operations against the actual layer and policy. A [Fetch client](https://fetch.spec.whatwg.org/#forbidden-method) can reject CONNECT, TRACE or TRACK before any request reaches the server. Record that as a client limit. |

## Interpret the result

- A [405 response](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6) must include the resource's current Allow list. Compare method sets. A recognized, implemented method disallowed here normally calls for 405. A method unrecognized or unimplemented by the server normally calls for [501](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.2). Neither is a universal answer to denied access. For [401](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2), check the applicable authentication challenge at the responding boundary.
- Prefer local fixtures with synthetic accounts, disposable state and stubbed outbound effects. For a state change, compare before and after, including other tenants, queued work and notifications where applicable. A denial status alone cannot prove absence of writes. A successful response may only mean acceptance for later processing.
- Record cache directives separately from a test of a cache. [RFC 9111 §5.2.2.5](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.5) informs the no-store check. If a cache participates, compare the relevant sessions and cache keys at that layer.
- Keep an untested layer open. A confirmed header at the handler says nothing about whether an intermediary preserves it. Do not send a method sweep to a live service. Revisit affected claims when routing, overrides, middleware order, permissions, caching or the response contract change.
