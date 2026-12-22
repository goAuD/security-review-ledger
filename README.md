# Security Review Ledger

**A security review the next developer can pick up.**

Give your coding agent one feature to review. Get a Markdown record of the rules it found, the checks it actually ran and the questions still open. When a rule or implementation changes, keep the old evidence and recheck the affected scenarios.

[Try it in Codex](#try-it-in-codex) · [Read a review](examples/recipe-access/review.md) · [Follow a recheck](examples/recheck-needed/README.md) · [HTTP methods](examples/http-methods/README.md) · [AI tool approval](examples/agent-actions/README.md) · [Contribute](CONTRIBUTING.md) · [Release notes](releases/README.md)

## The test passed. Why check again?

A recipe client used to receive an ID and a title. Now it should receive **only the ID**. The old test still passes because it *requires* the field the new rule excludes.

```mermaid
flowchart TB
  accTitle: SR-001 — Which test checks the new rule?
  accDescr: A member may now receive only the recipe ID. T01 passed because it expected the title. T06 caught the extra title. After the title was removed, the same test passed on the corrected response.
  rule("SR-001 · Recipe access<br/>Return only the ID")
  rule -->|Old rule| old("T01 passes<br/>Expects ID and title")
  rule -->|New rule| fail("T06 fails<br/>Extra title returned")
  old -->|Keep the evidence| stale("Recheck needed<br/>Run T06 on this version")
  fail -->|Remove the title| pass("T06 passes after the fix<br/>HTTP 200 with ID only")

  classDef contract fill:#143352,stroke:#5489b6,color:#ffffff
  classDef past fill:#eef3f8,stroke:#64748b,color:#1e293b
  classDef pending fill:#fff7db,stroke:#b7791f,color:#713f12
  classDef finding fill:#fff1f2,stroke:#be3455,color:#881337
  classDef verified fill:#e6f9f2,stroke:#12826b,color:#064e3b
  class rule contract
  class old past
  class stale pending
  class fail finding
  class pass verified
```

Follow one scenario through the [original pass](examples/recheck-needed/evidence/a1.tap), [failed comparison](examples/recheck-needed/evidence/a2.tap) and [successful recheck](examples/recheck-needed/evidence/a3.tap). The [ledger](examples/recheck-needed/README.md#sr-001) keeps all three. The fix is verified for this member and recipe.

## Try it in Codex

In the project you want to review, install [Security Review Ledger v0.3.0](releases/v0.3.0.md). The [skills CLI](https://skills.sh/docs/cli) requires Node.js 22.20 or later. This command pins both versions and disables CLI telemetry for the install.

```sh
npx --yes skills@1.12.1 add goAuD/security-review-ledger@v0.3.0 --skill security-review-ledger --agent codex --project --copy --no-telemetry
```

For use across projects, replace `--project` with `--global`. Choose one scope to avoid duplicate entries. Open Codex and type `$` to select the skill, or try this prompt.

> Use $security-review-ledger to review one access-controlled read in this project. Find the rule in the project, check one permitted case and one denied case where safe, and tell me what remains unverified. Keep it brief. Report here without changing the app.

**Review a larger change** across trust boundaries.

> Use $security-review-ledger to map the security impact of this change. Follow the caller through HTTP routes, jobs and any AI tools to the data they can change. Select relevant standards and link each comparison to its evidence or gap. Use safe local checks and leave the application unchanged.

**Continue a review** when the code or requirements change.

> Use $security-review-ledger to update our existing review of this feature. Identify which claims the change affects. Keep earlier attempts and append fresh evidence for those claims in the same private ledger. List proposed fixes separately.

**Check whether a finding can close** using only supplied evidence.

> Use $security-review-ledger to compare this finding, the reported fix and the latest CI output. Was the relevant behavior checked on the changed version? Give me the decision and the next step. Use only the supplied records. Do not rerun tests or edit files.

The agent replies in your language. Ask for a file when you want a durable ledger. Choose an authorized private location for application evidence. Keep credentials, personal data and private logs out of shared reports.

<details>
<summary><strong>Use this checkout or another agent</strong></summary>

For a project installation, check the source revision in `skills-lock.json`. To evaluate this checkout directly, open the repository in your agent and name the entry point explicitly. This also disambiguates [same-named Codex skills](https://developers.openai.com/codex/skills/).

> Follow `skills/security-review-ledger/SKILL.md` in this checkout. Review `examples/recipe-access` against its written requirement. Run the local tests and return a short ledger using fresh evidence. Leave the example unchanged.

For another client, copy the entire [skill directory](skills/security-review-ledger) to its documented skill location, or omit `--agent codex` from the install command and choose a client. The Markdown workflow itself requires no runtime. The example code lives in this repository and is separate from the installed skill.

</details>

## Five passing tests. Two open questions.

Two kitchens use the same recipe service. The [sample ledger](examples/recipe-access/review.md) links each scenario to its requirement, test and limits.

| Checks performed | Known gaps and follow-up |
| --- | --- |
| **SR-001** — A member can read their kitchen's recipe. | **SR-004** — Does the real login system bind the session to the right kitchen? |
| **SR-002** — Foreign and missing recipes have matching responses. A forged kitchen query or header leaves a permitted read unchanged. | **SR-005** — Could a shared cache serve one kitchen's response to another? |
| **SR-003** — An anonymous request receives no recipe data. | Both questions need checks outside this in-memory fixture. |

## Try the examples

| Question | What the example demonstrates |
| --- | --- |
| [Who can read a recipe?](examples/recipe-access/review.md) | Five original tests and a [separate follow-up](tests/recipe-variants.test.mjs) that compares both kitchens, with the query and header alone, together and absent. The follow-up also characterizes the current cache directive. |
| [What if the rule changes?](examples/recheck-needed/README.md) | The same passing test can require a field that the new rule excludes. |
| [What can each HTTP method do?](examples/http-methods/README.md) | A denied request must leave drafts and queued work intact. Repeating DELETE and repeating POST have different effects. |
| [Can an assistant act on my behalf?](examples/agent-actions/README.md) | A proposed action, an approval, a tool call and a queued job are separate facts. The example uses an in-memory tool double. |

Run any of these commands from the repository root with Node.js 22.20 or later. No server, model, credentials or package installation is needed.

```sh
node --test --test-reporter=tap examples/recipe-access/read-recipe.test.mjs
node --test --test-reporter=tap tests/recipe-variants.test.mjs
node --test --test-reporter=tap examples/recheck-needed/read-recipe.test.mjs
node --test --test-reporter=tap examples/http-methods/draft.test.mjs
node --test --test-reporter=tap examples/agent-actions/preview.test.mjs
```

Use the [independent first-review setup](tests/agent-trials.md#1-first-review) to try the skill without exposing the sample ledger or old test output to the agent.

## What goes into a review

| Resource | What it helps you decide |
| --- | --- |
| [Skill instructions](skills/security-review-ledger/SKILL.md) | Which claims are supported, which are assumptions and which need a recheck? |
| [Ledger template](skills/security-review-ledger/assets/ledger-template.md) | How do I connect a compact matrix, actual checks and known gaps without duplicating history? |
| [Local evidence guide](skills/security-review-ledger/references/local-evidence.md) | Did the check reach the target and execute its assertion? Where can the evidence be kept privately? |
| [Standards and coverage](skills/security-review-ledger/references/standards.md) | Which ASVS or MASVS comparison applies? How can NIST SSDF and ISO/IEC context guide the review? |
| [HTTP methods](skills/security-review-ledger/references/http-methods.md) | Which methods does the route accept, which actions may this actor take and what changed? |
| [AI and agent boundaries](skills/security-review-ledger/references/ai-agents.md) | Did an agent write the change, does a model participate at runtime, or both? Who authorizes the effect? |

A failing check can belong in both views. The attempt happened and the finding still needs work. Passing tests and an empty gap list cannot establish full coverage or compliance.

## Compatibility and evidence

The skill follows the [Agent Skills format](https://agentskills.io/specification) and is listed on [skills.sh](https://www.skills.sh/goaud/security-review-ledger/security-review-ledger). The client and project determine which checks can run.

| Check | Evidence and limits |
| --- | --- |
| Codex | [Practice prompts and observed results](tests/agent-trials.md) cover a first review, a rule change and a skipped recheck. [Earlier paired trials](releases/v0.1.1.md#verification) are preserved. |
| Installation | See the [v0.3.0 verification notes](releases/v0.3.0.md#verification). |
| Claude Code | The [2.1.353 trial](docs/validation/claude-code.md) at `e5bfda4` used the v0.2.0 skill. Both sessions saw the prior review. [A fresh v0.3.0 session without that context](https://github.com/goAuD/security-review-ledger/issues/15) is tracked separately. |
| Automated checks | [GitHub Actions](.github/workflows/checks.yml) checks package resources, isolated trial preparation and all four examples on Linux and Windows with Node.js 22.20.0 and 24. Check the [run for your revision](https://github.com/goAuD/security-review-ledger/actions/workflows/checks.yml). |

## Help shape the next review

Tell us about a check your agent misinterpreted or a step that made a review hard to resume. Use synthetic data. [Join the discussion](https://github.com/goAuD/security-review-ledger/discussions/3), [suggest an improvement](https://github.com/goAuD/security-review-ledger/issues/new?template=improvement.md) or [contribute a change](CONTRIBUTING.md). Please report vulnerabilities through the [private security channel](SECURITY.md).

## License

[MIT](LICENSE) · goAuD and contributors.
