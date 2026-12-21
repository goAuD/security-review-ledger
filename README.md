# Security Review Ledger

**A security review the next developer can pick up.**

Give your coding agent one feature to review. Get a Markdown record of the rules it found, the checks it actually ran and the questions still open. When a rule or implementation changes, keep the old evidence and recheck the affected scenarios.

[Try it in Codex](#try-it-in-codex) · [Read a review](examples/recipe-access/review.md) · [Follow a recheck](examples/recheck-needed/README.md) · [Contribute](CONTRIBUTING.md) · [Release notes](releases/README.md)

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

In the project you want to review, install the [published v0.1.2 skill](releases/v0.1.2.md). The [skills CLI](https://skills.sh/docs/cli) requires Node.js 22.20 or later. This command pins both versions and disables CLI telemetry for the install.

```sh
npx --yes skills@1.12.1 add goAuD/security-review-ledger@v0.1.2 --skill security-review-ledger --agent codex --project --copy --no-telemetry
```

For the latest changes on `main`, including the Codex display name and the updated review instructions, omit `@v0.1.2` from the repository name. Check the source revision in `skills-lock.json`.

Open Codex in that project. Type `$` to select the skill or use the following prompt.

> Use $security-review-ledger to review one access-controlled read in this project. Find the rule in the project, check one permitted case and one denied case where safe, and tell me what remains unverified. Keep it brief. Report here without changing the app.

**Continue a review** when the code or requirements change.

> Use $security-review-ledger to update our existing review of this feature. Identify which claims the change affects. Keep earlier attempts and append fresh evidence for those claims in the same private ledger. List proposed fixes separately.

**Check whether a finding can close** using only supplied evidence.

> Use $security-review-ledger to compare this finding, the reported fix and the latest CI output. Was the relevant behavior checked on the changed version? Give me the decision and the next step. Use only the supplied records. Do not rerun tests or edit files.

The agent replies in your language. Ask for a file when you want a durable ledger. Choose an authorized private location for application evidence. Keep credentials, personal data and private logs out of shared reports.

<details>
<summary><strong>Use this checkout or another agent</strong></summary>

The tag above installs the released skill. To evaluate the version in this checkout, open the repository in your agent and name the entry point explicitly. This also disambiguates [same-named Codex skills](https://developers.openai.com/codex/skills/).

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

### Run both examples

From a checkout of this repository, run both commands with Node.js 22.20 or later. The tests call the handlers in memory. They need no server, accounts or package installation.

```sh
node --test --test-reporter=tap examples/recipe-access/read-recipe.test.mjs
node --test --test-reporter=tap examples/recheck-needed/read-recipe.test.mjs
```

Compare your results with the [original rule](examples/recipe-access/requirement.md), the [revised rule](examples/recheck-needed/requirement.md) and the [recorded attempts](examples/recheck-needed/README.md#sr-001). Each command checks a different copy of the handler.

## What goes into a review

| Resource | What it helps you decide |
| --- | --- |
| [Skill instructions](skills/security-review-ledger/SKILL.md) | Which claims are supported, which are assumptions and which need a recheck? |
| [Ledger template](skills/security-review-ledger/assets/ledger-template.md) | How do I connect a compact matrix, actual checks and known gaps without duplicating history? |
| [Local evidence guide](skills/security-review-ledger/references/local-evidence.md) | Did the check reach the target and execute its assertion? Where can the evidence be kept privately? |
| [Standards references](skills/security-review-ledger/references/standards.md) | Which published requirement is relevant, and what can this check actually establish? See the [worked mapping](examples/recipe-access/review.md#sr-002). |

A failing check can belong in both views. The attempt happened and the finding still needs work. Passing tests and an empty gap list cannot establish full coverage or compliance.

## Compatibility and evidence

The skill follows the [Agent Skills format](https://agentskills.io/specification) and is listed on [skills.sh](https://www.skills.sh/goaud/security-review-ledger/security-review-ledger). The client and project determine which checks can run.

| Check | Evidence and limits |
| --- | --- |
| Codex | [Practice prompts and observed results](tests/agent-trials.md) · [v0.1.2 workflow check](releases/v0.1.2.md#verification) · [Earlier paired trials](releases/v0.1.1.md#verification) |
| Installation | [v0.1.2 verification](releases/v0.1.2.md#verification) recorded byte-for-byte copies for Codex and Claude Code on Windows. A Claude Code review session is still [open for a volunteer](https://github.com/goAuD/security-review-ledger/issues/2). |
| Automated checks | [GitHub Actions](.github/workflows/checks.yml) checks package resources and both examples on Linux and Windows with Node.js 22.20.0 and 24. Check the [run for your revision](https://github.com/goAuD/security-review-ledger/actions/workflows/checks.yml). |

## Help shape the next review

Tell us about a check your agent misinterpreted or a step that made a review hard to resume. Use synthetic data. [Join the discussion](https://github.com/goAuD/security-review-ledger/discussions/3), [suggest an improvement](https://github.com/goAuD/security-review-ledger/issues/new?template=improvement.md) or [contribute a change](CONTRIBUTING.md). Please report vulnerabilities through the [private security channel](SECURITY.md).

## License

[MIT](LICENSE) · goAuD and contributors.
