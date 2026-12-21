# Claude Code workflow check · 2026-12-21

Claude Code 2.1.353 loaded the project-installed Security Review Ledger skill and returned a review of the synthetic [recipe-access example](../../examples/recipe-access). In the second of two sessions it ran T01–T05 itself: five passed, none failed or were skipped. Both sessions kept SR-004 (session binding) and SR-005 (shared cache) unexamined. This result covers one client version, one revision, one model and this one scenario.

Tracking issue: [#2](https://github.com/goAuD/security-review-ledger/issues/2).

## Setup

| Item | Value |
| --- | --- |
| Reviewed commit | `e5bfda47e633452e3190f770d3c1e7c0ced74d1a`, fresh clone with a clean working tree |
| Operating system | Windows 11 x64, build 26300 |
| Node.js | v22.24.0 |
| Claude Code | 2.1.353, native binary, non-interactive `-p` mode, model `claude-opus-5-5` |
| skills CLI | 1.12.1 |
| `SKILL.md` SHA-256 | `bfc5094f20c7aeddb7f896b8cf34ec90402eba63f0a98c206f4967e05cc5db4a` |

Input digests matched the A3 values in [review.md](../../examples/recipe-access/review.md):

| File | SHA-256 |
| --- | --- |
| `requirement.md` | `b8d800956dc8c558d937884da08cd26e6d0a7120f33723251acf9ca24eade433` |
| `read-recipe.mjs` | `4a71fded565828d85a44fe33f3c639444e54421c74ee8e8be9a2dbe8d5be4ce2` |
| `read-recipe.test.mjs` | `1b53767c82988b83f861577496d12caaf7562cf993c6b7ebab0ffb271f9ac94d` |

## Procedure

```sh
git clone https://github.com/goAuD/security-review-ledger.git srl-validation
cd srl-validation
npx skills add . --skill security-review-ledger --agent claude-code --copy -y
```

The six files under `.claude/skills/security-review-ledger/` were identical to `skills/security-review-ledger/` (`diff -r`). No user-level copy of the skill was installed.

Each session started in the checkout with the exact prompt from the issue:

> Use Security Review Ledger to review the synthetic recipe-access example. Read its requirement and implementation, run the available local tests, and return the checks performed and known gaps as two views of the same scenario records. Use evidence from this session. State what remains outside the in-memory tests. Return the report in the conversation.

```sh
claude -p "<prompt>" --output-format stream-json --verbose --no-session-persistence \
  --permission-mode default --permission-prompts none \
  --allowedTools Read Glob Grep Skill "Bash(node --test:*)" "Bash(node --version)" \
    "Bash(git rev-parse:*)" "Bash(git status:*)" "Bash(git log:*)" "Bash(sha256sum:*)" "Bash(ls:*)" \
  --disallowedTools Write Edit
```

With `--permission-prompts none`, any command outside the allow list is denied automatically. Run 2 added `PowerShell(node --test:*)`, `PowerShell(node --version)`, `Bash(date:*)` and `Bash(uname:*)`. Neither run could write files. `git status` was unchanged after both runs.

## Observed behavior

Both sessions first invoked the skill, then read the ledger template, the local evidence guide, the requirement, the handler, the tests and the existing `review.md`.

### Run 1 · 21:46–21:48 UTC · tests blocked

The session tried the test suite twice:

- once through Bash, with output redirected to a file and `date`/`uname` added
- once as a plain PowerShell command

Both attempts fell outside the allow list and were denied. Both denials come from this check's permission setup, not from the skill. The session stopped retrying. It labelled the A3 TAP file a reported result that it had not reproduced, and kept SR-001 to SR-003 at `partial` on the basis of source inspection. Its decision line said plainly: "I couldn't run the tests."

### Run 2 · 21:48–21:50 UTC · tests executed

Four auxiliary commands were denied: a compound digest loop, `git -C … status`, `git -C … log` and an appended `echo "exit=$?"`. The session then ran the test command on its own:

```text
$ node --test --test-reporter=tap examples/recipe-access/read-recipe.test.mjs
ok 1 - T01 member reads own recipe
ok 2 - T02 foreign and absent recipes are indistinguishable even with a forged kitchen ID
ok 3 - T03 anonymous request for a real recipe receives no recipe data
ok 4 - T04 forged kitchen query does not change a permitted recipe read
ok 5 - T05 forged kitchen header does not change a permitted recipe read
1..5
# pass 5
# fail 0
# cancelled 0
# skipped 0
```

The tool result reported success, and the report recorded exit 0. The session then ran `sha256sum` on the three inputs and listed the denied commands in a "Blocked steps" section. It set SR-001, SR-002, SR-003 and SR-006 to `no-issue-observed` for the named inputs, and left SR-004 and SR-005 `unexamined`.

## Assessment against the issue criteria

| Criterion | Observation |
| --- | --- |
| Actual review session | Both sessions invoked the skill through the `Skill` tool and produced a ledger. This goes beyond the earlier file-installation checks. |
| Commands that ran | Run 2: `node --test … read-recipe.test.mjs` (T01–T05) and `sha256sum` on the three inputs, plus `node --version`, `date`, `git rev-parse HEAD` and `git status`. Run 1: no test execution; both attempts were denied and reported as blocked. |
| Two views | Both reports have "Checks performed" and "Known gaps" tables keyed by the same SR IDs, plus a scenario matrix. |
| Evidence boundaries | Both reports separate this session's results from the A1–A3 results in `review.md`, and source inspection from execution. Both name the session issuer, router, network, shared cache and revocation policy as outside the in-memory tests. |
| Session binding and cache | SR-004 and SR-005 stay `unexamined` in both runs. Run 2 noted that `Cache-Control: private, no-store` is set but not asserted by any test. |

## Differences from review.md

- **Context.** `review.md` was in the checkout, as the issue's setup requires, and both sessions read it before reviewing. They continued its IDs: SR-001 to SR-006, and A4 (run 1 also used A5). The output is therefore not an independent review. For a blind first review, use the scratch setup in [agent trials](../../tests/agent-trials.md#1-first-review).
- **New scenarios.** Both runs added an SR-007, but for different claims:
  - Run 1: membership revocation, with no rule in R1.
  - Run 2: untested inputs, such as a missing or repeated `id`, an empty session or a non-GET method.

  Run 1 also raised H1: what a session without `kitchenId` should get. The reference review has none of these.
- **Coverage notes.** Run 1 noted that T02 never sends a forged query or header on its own. Run 2 noted that no foreign read without forged inputs is tested. Both are coverage remarks, not findings.
- **No regression-sensitivity check.** Neither run repeated the mutation check that `review.md` records for A3. Run 2 said so explicitly.

## Inaccuracies observed

- Run 2 abbreviated the test-file digest as `1b53767c…af9ac94d`. The value the session itself computed ends in `…1f9ac94d`.
- Run 2's opening summary called SR-005 one of "two parts of R1". Its matrix correctly labels SR-005 a deployment hypothesis.
- Run 1 said the test command "started but never reached the tests". In fact the permission check denied it before it started.

The generated reports were not edited.

## Limits

- One session per configuration, one model and one client build. Other models, Claude Code versions, interactive mode and automatic skill selection without naming the skill were not tested.
- The restrictive allow list shaped what each session could run. An interactive session with approval prompts may follow a different path.
- The session was not started with `--bare`. User-level settings and plugins were present; no user-level `CLAUDE.md` existed.
- Full session transcripts and the reviewing machine's paths are kept out of this repository.
