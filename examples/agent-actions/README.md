# Can an assistant queue a preview?

**The proposal alone was insufficient.** The [host check](preview.mjs) required an editor of the right kitchen and an unused approval for the exact action and draft revision. The test captured the decision, tool arguments and queued job separately.

[Policy P1](requirement.md) governs this independent synthetic example. Only a proposed JSON object crosses the simulated model boundary. The approvals, clock, users, drafts and queue are test data. No model or remote service runs.

## Checks performed

Each row is `no-issue-observed` for the [A1](#reproduce-a1) inputs. The [test double](preview.test.mjs) records whether the approval was already consumed at invocation. On denial the tests compare the approval, drafts, calls and jobs with their prior state.

| ID and rule | A1 evidence | Observed outcome and reason for the comparison |
| --- | --- | --- |
| SR-201 · P1.1 | P02 | Unknown actions, malformed fields and added authority were denied. Selected invalid proposals were also rejected when the other inputs agreed with them. [OWASP LLM05:2025](https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/) prompted checks at the consumer of model output. |
| SR-202 · P1.2 | P03, P04, P06 | The wrong role, missing actor, foreign draft and changed revision prevented the action. An editor in the other kitchen could act on their own draft. [ASVS v5.0.0-8.3.3](https://github.com/OWASP/ASVS/blob/v5.0.0_release/5.0/en/0x17-V8-Authorization.md#v83-operation-level-authorization) guided the check of the originating user. |
| SR-203 · P1.3 | P01, P04–P06 | A mismatched actor, kitchen, action, draft or revision was denied. Expired and replayed approvals failed. Fresh matching approval allowed another call. The exact binding and expiry rules come from P1. |
| SR-204 · P1.4 | P01–P06 | Each acceptance consumed approval before a single call and queued the expected job. The denied attempts added no calls or jobs. [OWASP LLM06:2025](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) and [Agentic 2026 ASI02 and ASI03](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) informed the choice to observe the tool boundary. |

These mappings explain the comparisons. The risk categories do not prescribe P1 or establish compliance.

## Known gaps

| ID and state | Boundary and next check |
| --- | --- |
| SR-205 · `unexamined` | SR-202–203 accept host-supplied identity and approval data. Verify their trusted origin and how revocation reaches the enforcement point in an integration. |
| SR-206 · `unexamined` | SR-203–204 use one synchronous process. Define and test atomic consumption under concurrent requests, tool failure, retries and actual delivery. |
| SR-207 · `unexamined` | SR-201 starts with a supplied proposal. To assess model behavior, use a separately authorized evaluation with synthetic prompts, known model settings and isolated tools. |

Recheck affected rows if the proposal schema, delegated permissions, approval lifetime or tool behavior changes. For other model or tool boundaries, see the [AI guide](../../skills/security-review-ledger/references/ai-agents.md).

## Reproduce A1

Run from the repository root with Node.js 22.20 or later.

```sh
node --test --test-reporter=tap examples/agent-actions/preview.test.mjs
```

[A1 TAP output](evidence/a1.tap) · 2026-12-22T09:27:19Z · Fedora Linux 45 · Node.js 22.23.4 · 6 passed, zero failed or skipped, exit 0. Keep later runs separate. These SHA-256 values identify the exact LF bytes used for this local run before commit.

| Reviewed input | SHA-256 |
| --- | --- |
| [requirement.md](requirement.md) | `a48f1445098f9877145598240f960c077e0975231425e755e0adcf10a07a1d5a` |
| [preview.mjs](preview.mjs) | `9651dd82ade67e891c3801267f3f065348c48e68583e3f40519afa3f9a3779bb` |
| [preview.test.mjs](preview.test.mjs) | `c84602af65b3b6ec4279cde0989ba198884b3d414f48f4b0f3bf32bfde3fa5be` |
