---
name: prepare-release
description: >-
  Use this skill when the user asks to prepare, verify, or publish a new npm
  release of generator-cypress-cucumber.
---

# Prepare npm Release

Follow this checklist before publishing a new version to npm (see `docs/PUBLISHING.md` and `.github/workflows/npm-publish.yml`).

## Steps

### 1. Verify Git State

1. Confirm the current branch is `master` (or verify with the user before proceeding).
2. Run `git status` and ensure there are no uncommitted or untracked changes.

### 2. Run Full Verification

Run the complete local verification pipeline (same command used in `.github/workflows/npm-publish.yml` on Node 24.x):

```bash
npm run check
```

Do not proceed if `typecheck`, `lint`, `format:check`, `build`, or `test` fails.

### 3. Audit Published Package Contents

Run a dry-run pack and inspect the file list:

```bash
npm pack --dry-run
```

Verify that:
- `generators/app/index.js`, compiled `generators/app/**/*.js`, `generators/app/templates/**`, `package.json`, and `README.md` **are** included.
- Development, test, and agent files (`src/`, `tests/`, `.agents/`, `AGENTS.md`, `CLAUDE.md`, `eslint.config.mjs`, `vitest.config.mts`, `.prettierrc`, `docs/`) **are not** included.

### 4. Bump Version & Create Tag

Confirm the semver bump level (`patch`, `minor`, or `major`) with the user, then run:

```bash
npm version <patch|minor|major>
```

Verify that the new `vX.X.X` tag matches `version` in `package.json` (required by `.github/workflows/npm-publish.yml`).

### 5. Explicit Confirmation Before Pushing

**Always stop and ask the user for explicit confirmation before pushing the tag.** Pushing any `v*` tag triggers live npm publishing via GitHub Actions:

```bash
git push --follow-tags
```
