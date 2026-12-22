# Releases

Use the [GitHub Releases page](https://github.com/goAuD/security-review-ledger/releases) to check publication status. The links below preserve the notes and evidence for each version.

- [v0.3.0 — HTTP methods, AI tool approvals and standards-based reviews](v0.3.0.md) · [Published release](https://github.com/goAuD/security-review-ledger/releases/tag/v0.3.0)
- [v0.2.0 — Codex reviews and evidence-based rechecks](v0.2.0.md) · [Published release](https://github.com/goAuD/security-review-ledger/releases/tag/v0.2.0)
- [v0.1.2 — standards references and review evidence](v0.1.2.md) · [Published release](https://github.com/goAuD/security-review-ledger/releases/tag/v0.1.2)
- [v0.1.1 — evidence precision](v0.1.1.md) · [Published release](https://github.com/goAuD/security-review-ledger/releases/tag/v0.1.1)
- [v0.1.0 — initial public release](v0.1.0.md) · [Published release](https://github.com/goAuD/security-review-ledger/releases/tag/v0.1.0)

## Maintainer procedure

### 1. Prepare the version

Review the complete diff since the previous tag. Run the [contribution checks](../CONTRIBUTING.md) and check the links in the proposed files. Document changes, compatibility and known limits in a new versioned note. Point the README installation at the intended tag. Merge the preparation pull request and wait for every **Example checks** job on the resulting `main` commit.

### 2. Tag the tested commit

Use a clean checkout at the tested commit. Substitute the intended version in the commands below. Verify that `HEAD` is the exact SHA from the successful run and that neither tag lookup returns a match. Stop if the tag already exists.

```sh
git status --porcelain
git rev-parse HEAD
git tag --list v0.3.0
git ls-remote --tags origin refs/tags/v0.3.0
```

Create and push only the annotated release tag. The [tag ruleset](https://github.com/goAuD/security-review-ledger/rules/26685521) blocks moving or deleting a published tag.

```sh
git tag -a v0.3.0 -m "Security Review Ledger v0.3.0"
git push origin refs/tags/v0.3.0
```

### 3. Verify and publish

From an empty temporary project, run the exact [installation command](../README.md#try-it-in-codex). Check that `skills-lock.json` identifies the intended commit. Compare every installed file with the tagged skill and check for missing or unexpected files. Record client discovery or an actual workflow trial separately from the copy check.

Back in the repository, create a draft from the existing tag.

```sh
gh release create v0.3.0 --repo goAuD/security-review-ledger --verify-tag --draft --title "v0.3.0 — HTTP methods, AI tool approvals and standards-based reviews" --notes-file releases/v0.3.0.md
```

Add the exact CI run, tested commit, client versions, install results and remaining limits to the draft. Verify the draft and publish it. Confirm the public release points to the tested tag. Copy the final notes into this directory and link the published release in a documentation pull request. Keep the tag on the original tested commit.
