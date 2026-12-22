# Contributing

Contributions to the skill, examples and documentation are welcome. Anyone can fork this repository and open a pull request.

## Start small

- Add a synthetic example showing a `partial` result or a blocked attempt. See how the [recheck example](examples/recheck-needed/README.md) preserves earlier evidence.
- Run the workflow in an actual agent client and document the client version, target revision, steps, observed results and limits. Installing files alone does not demonstrate that the workflow ran.
- Clarify an instruction that led to an ambiguous or unsupported review conclusion.

Use [Discussions](https://github.com/goAuD/security-review-ledger/discussions) for questions, experiences and early ideas. Use an [issue](https://github.com/goAuD/security-review-ledger/issues/new/choose) to describe a larger concrete change before implementing it. Small fixes can go straight to a pull request.

## Make a change

1. Fork the repository, clone your fork and create a branch.

   ```sh
   git switch -c improve-ledger-example
   ```

2. Read [the skill](skills/security-review-ledger/SKILL.md) and [the example requirement](examples/recipe-access/requirement.md). Keep the change focused. Use English for shared instructions and documentation. Generated reviews use the user's language.

   Use an EditorConfig-aware editor to keep UTF-8, LF line endings and two-space indentation. [.editorconfig](.editorconfig) controls editing defaults. [.gitattributes](.gitattributes) keeps checked-out text consistent across platforms. File digests in recorded reviews refer to exact bytes.

3. Run the package checks and all four examples from the repository root with Node.js 22.20 or later.

   ```sh
   node --test --test-reporter=tap tests/skill-package.test.mjs examples/recipe-access/read-recipe.test.mjs tests/recipe-variants.test.mjs examples/recheck-needed/read-recipe.test.mjs examples/http-methods/draft.test.mjs examples/agent-actions/preview.test.mjs
   ```

   The [package checks](tests/skill-package.test.mjs) verify the file inventory, licenses, inline resource links and isolated first-review preparation for both clients. When deliberately adding or removing a bundled file, update the [inventory](tests/skill-files.mjs) in the same change. Keep scratch files and private reviews outside the skill directory.

   For instruction or template changes, also try a relevant [agent trial](tests/agent-trials.md). For an independent first review, [prepare an isolated directory](tests/agent-trials.md#1-first-review) before launching the agent. Record what actually ran and what remains unverified. If you cannot run a check, explain that in the pull request.

4. Commit and push your branch to your fork, then open a pull request against `main`. Explain the problem, the resulting behavior and the checks performed.

## Merge and release safeguards

The [main branch ruleset](https://github.com/goAuD/security-review-ledger/rules/26684736) requires a pull request, an up-to-date branch, all four CI jobs and resolved review conversations. It blocks force pushes and deletion. The rules apply to maintainers and integrations too. No additional reviewer is required, so a solo maintainer can merge after the checks pass.

Pin GitHub Actions to full commit SHAs and note the release version alongside each pin. If you rename jobs or change the Node.js matrix, coordinate the required checks with the maintainer. The [release tag ruleset](https://github.com/goAuD/security-review-ledger/rules/26685521) blocks updates and deletion of `v*` tags. Publish corrections under a new version.

## Preserve the review contract

- State the source of an expected outcome. Label assumptions explicitly.
- Keep stable scenario IDs and historical attempts. Add new evidence instead of rewriting an old run as if it were fresh.
- Distinguish source inspection, installation and actual workflow execution. A green example test does not establish complete security coverage.
- Use synthetic data only in contributions, screenshots and logs. Remove secrets, real identities, private paths and customer information before sharing.
- Keep discussions respectful and specific. Explain disagreements using requirements or evidence.

Report security concerns through [SECURITY.md](SECURITY.md). Maintainers follow the [release instructions](releases/README.md) when publishing a version.
