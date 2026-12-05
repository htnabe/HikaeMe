# Testing Policy

This document defines where each test type should run in this repository.

## Policy

- Unit tests run locally and in CI.
- E2E tests (Playwright) run in CI only.

## Local Development

Run unit tests locally:

```bash
npm test
```

Do not run `npm run test:e2e` as part of local git hooks.

### Example Site Dependencies

Keep the root `package.json` as the source of dependency declarations. When
`package.json` or `package-lock.json` is staged, Husky's **pre-commit** hook
runs `npm run sync:example-deps`, checks dependency metadata, and stages the
generated example site files. It stops if dependency files have unstaged
changes, to avoid committing unintended changes. Sync failures also stop the
commit.

To synchronize manually:

```bash
npm run sync:example-deps
```

This runs `hugo mod npm pack` and `npm install` inside `exampleSite`.
The example site has its own lockfile; its complete resolved dependency tree does
not have to be identical to the root's tree.

The metadata check compares root dependency declarations with the root lockfile,
the Hugo-generated workspace manifest, and the example site's lockfile workspace
metadata. The pre-push hook runs unit tests without checking synchronization.
Dependabot and other commits that bypass local hooks can leave the example site
out of sync; synchronize it locally when needed.

## CI

CI installs both the root and example site dependencies with `npm ci` without
checking synchronization. Test code and test runners remain at the repository
root; Hugo builds and E2E tests use the example site and its local `node_modules`.
Each workflow run resolves the latest stable Hugo release once and shares that
version between the build and E2E jobs. It does not select prereleases.

CI runs both test categories for non-docs changes:

- Unit tests in the `test` job
- E2E tests in the `e2e` job

For pull requests that only change documentation files (`README.md`, `docs/**`, `.github/**/*.md`), both CI test commands are skipped:

- `npm test`
- `npm run test:e2e`

The CI job still installs dependencies, runs the Hugo production build, and validates Algolia JSON outputs for docs-only pull requests.

See [CI workflow](../../.github/workflows/ci.yml) for details.