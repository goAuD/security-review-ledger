## Problem and change

Describe the concrete problem and the resulting behavior. Link an issue if one exists.

## Verification

List the exact checks performed, their results and any limits. For instruction changes, describe the scenario, agent client and skill revision used (see `tests/agent-trials.md`). Mark checks that did not run.

```sh
node --test --test-reporter=tap tests/skill-package.test.mjs examples/recipe-access/read-recipe.test.mjs tests/recipe-variants.test.mjs examples/recheck-needed/read-recipe.test.mjs examples/http-methods/draft.test.mjs examples/agent-actions/preview.test.mjs
```

## Review notes

- [ ] Shared examples and evidence use synthetic data only and contain no secrets or private information.
- [ ] Expected outcomes have a source, or assumptions are explicit.
- [ ] Existing scenario IDs and historical evidence are preserved where applicable.
