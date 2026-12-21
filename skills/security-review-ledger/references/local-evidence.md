# Local runtime and evidence

These examples illustrate reporting choices. They provide no evidence about your application.

## Select the intended environment

Read the project's instructions, dependency declarations and test commands. Prefer its existing environment over an unrelated interpreter on the machine. Record the runtime actually used, relevant dependency versions and fixture configuration.

For example, a Python project may document `.venv` while the system `python` lacks a required package. Check the existing environment before calling the application test unavailable or proposing an installation. A Node.js project may specify its version through a manifest or version file. Keep any necessary setup within the user's authorized scope.

## Describe how far a check reached

Consider a local suite that exits with code 0.

| Check | What happened | What the ledger can say |
| --- | --- | --- |
| T01 | The relevant assertion completed and met a sourced expectation. | No issue observed for that claim and fixture. |
| T02 | Fixture creation was blocked. The target and assertion did not run. | Inconclusive attempt. Name the missing prerequisite and next check. |
| P01 | A configuration getter returned 30 seconds. No deadline was specified. | Actual latency is unknown. Establish the timing requirement and measure the behavior separately. |

For structured evidence, separate `attempted`, `target_reached` and `assertion_executed`. Use `null` or an explicit not-applicable value for fields that do not describe a source inspection or observation-only probe. Record the outcome separately. An assertion can run and fail.

## Report a blocked recheck in one paragraph

> **SR-008 remains open (`recheck-needed`).** The supplied CI report A1 (v3, 10 Dec) shows an expired invitation was accepted despite R2. The change log reports a fix in v4. CI A2 (20 Dec) skipped the expiry test T5 because the clock fixture was unavailable. I reviewed those reports only. Restore the fixture and repeat T5 on v4 with an invitation past its expiry time.

## Store private reviews deliberately

When persistent output is requested, use the project's existing authorized review location. If there is none, choose and state a suitable project-local location. Here is one possible layout.

```text
.local/security-reviews/<scope>/
  review.md
  checks/
    <versioned-or-preserved-procedure>
  evidence/
    <attempt-id>-<timestamp>.<format>
```

For local-only material, first check where the destination resolves and whether Git already tracks it. Follow the project's exclusion convention before writing. For a scope named `document-read`, run these from the repository root.

```sh
git ls-files -- .local/security-reviews/document-read/
git check-ignore -v -- .local/security-reviews/document-read/review.md
```

For a new private ledger, expect no tracked files and a matching ignore rule for each intended output. If a location might expose the review, use an authorized private alternative or return a sanitized summary and ask where to save it. Ignore rules do not untrack files or provide access control, encryption or backup. State whether preservation is local-only or uses an authorized private versioned location.

Keep one canonical ledger for the scope. Append attempts with distinct evidence files, retain old findings and preserve the procedure used for each run. Identify a committed procedure by its revision. Keep a versioned copy of an ad hoc helper alongside its digest. A digest alone cannot recover an overwritten script.

When moving a ledger, resolve relative links from the new location and verify they still identify the original artifacts. Do not copy raw private logs just to make a link work.
