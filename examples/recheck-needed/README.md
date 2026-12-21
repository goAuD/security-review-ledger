# When a passing test goes stale

The client used to display a recipe title. Now it only needs the ID. The old test still passes, but it **requires** the very field the new rule excludes. Which evidence can we keep?

This is a synthetic continuation of [SR-001, member reads own recipe](../recipe-access/review.md#sr-001). Attempt IDs below are local to this walkthrough. The [original example](../recipe-access/requirement.md) still uses R1.

## SR-001

**Current state · `no-issue-observed` under [R2](requirement.md) for the copied handler.** Member A requested recipe `r1` from kitchen A. After the correction, the direct handler call returned HTTP 200 and exactly `{"id":"r1"}`.

| What changed | State at that point | Evidence and consequence |
| --- | --- | --- |
| A1 · [R1](../recipe-access/requirement.md) | `no-issue-observed` | [T01 passed](evidence/a1.tap). HTTP 200 with exactly `id` and `title` was correct for R1. |
| R2 takes effect | `recheck-needed` | No new execution yet. T01 cannot establish that the title is absent. A1 stays valid for R1. |
| A2 · R2 on the old behavior | `issue-found` | [T06 failed](evidence/a2.tap). The status was correct, but the body still included `title`. The client received an extra field. |
| A3 · R2 after correction | `no-issue-observed` | [The same T06 passed](evidence/a3.tap) after [the copy](read-recipe.mjs) stopped returning the title. This closes the A2 finding for this actor and record. |

**What remains open.** This check uses an injected session and an in-memory recipe. It does not settle [real session binding](../recipe-access/review.md#sr-004) or [shared-cache behavior](../recipe-access/review.md#sr-005). Recheck SR-001 when the projection, ownership lookup or response requirement changes.

## Reproduce the checks

Run these commands from the repository root with Node.js 22.20 or later. No server, credentials or package installation are needed.

```sh
node --test --test-reporter=tap examples/recipe-access/read-recipe.test.mjs
node --test --test-reporter=tap examples/recheck-needed/read-recipe.test.mjs
```

The first command runs T01–T05. Only T01 supplies the baseline for this scenario. The second runs [T06](read-recipe.test.mjs) against the corrected copy. Both commands should succeed.

To see **A2 fail**, copy the [original handler](../recipe-access/read-recipe.mjs) and the [new test](read-recipe.test.mjs) into the same empty temporary directory. From there, run `node --test --test-reporter=tap read-recipe.test.mjs`. Expect one failed body comparison showing the extra `title`. Keep your new results separate from the recorded evidence.

## Recorded inputs

All three runs used Fedora Linux 45 x86_64, Node.js 22.23.4 and the built-in test runner on 2026-12-21 UTC.

- **A1, 18:46:22.** First command, exit 0. [Baseline revision](https://github.com/goAuD/security-review-ledger/tree/c1a1e4cfcf21a0d96eccaae25fbd06eb8aa88ca3/examples/recipe-access). Five passes, no skips.
- **A2, 18:52:51.** Second command, exit 1. The copied handler was still byte-identical to the original. One failed comparison, no skips. Local path prefixes and trailing spaces were removed from the saved TAP output.
- **A3, 18:53:03.** Second command, exit 0. Only the handler's success response changed. One pass, no skips.

The following SHA-256 digests identify the uncommitted inputs used for A2 and A3. Each digest covers the file bytes with LF line endings.

| Input | SHA-256 |
| --- | --- |
| [R2](requirement.md), both attempts | `e2250bb9d7f838b5d0ca9920a2f6dfaf253b30cd9d201e09899405842aaf9da5` |
| [T06](read-recipe.test.mjs), both attempts | `9eebe1a8f9db3c411a33d4b7cc585b384418c267ae0354c2ef62b9ea55da88bc` |
| [A2 handler](../recipe-access/read-recipe.mjs) | `4a71fded565828d85a44fe33f3c639444e54421c74ee8e8be9a2dbe8d5be4ce2` |
| [A3 handler](read-recipe.mjs) | `2df1246daab786ebb9489b630e8b781b48be508911fff5cd14f44539ab0ff9e6` |
