---
name: add-integration
description: >-
  Use this skill when adding a new optional external service integration
  (such as MySQL, MongoDB, or similar) to the Cypress + Cucumber Yeoman generator.
---

# Add Optional Integration

Follow this checklist to add a new optional, environment-aware service integration (following the same modular pattern as Consul).

## Steps

### 1. Define Types & Prompt Names

1. Create `src/types/<integration>/<Integration>Configuration.ts` with a `PascalCase` interface describing the per-environment connection fields.
2. Add the new prompt field names (boolean activation flag plus `prod`, `dev`, and `pre` connection fields) to `CustomPrompQuestion` in `src/types/CustomPrompQuestion.ts`.

### 2. Add Yeoman Prompts

1. Create a boolean confirmation question in `src/const/questions/` (e.g. `<integration>Connection.ts`).
2. Create per-environment prompt factories parameterized by `'prod' | 'dev' | 'pre'` (following `src/const/questions/consulHost.ts`).
3. Register the prompts in `prompting()` inside `src/index.ts`:
   - Gate `prod` connection prompts with `when: (answers) => answers.<flag>`.
   - Gate `dev` and `pre` connection prompts with `when: (answers) => answers.devEnv && answers.<flag>` and `answers.preEnv && answers.<flag>`.

### 3. Add Project Templates (`src/templates/`)

1. Create the integration manager template at `src/templates/<integration>/<Integration>Manager.ts.ejs` (`PascalCase` class name, no `any` in new code).
2. Update `src/templates/.env.properties` with EJS-guarded environment variables (`<% if (<flag>) { %> ... <% } %>`).
3. Update `src/templates/cypress.config.common.ts.ejs` with EJS-guarded:
   - Manager import.
   - Startup validation of required environment variables.
   - `on("task", ...)` handlers (and `on("after:run", ...)` cleanup if the client uses a connection pool).
4. Add an example Gherkin feature at `src/templates/test-definitions/<integration>.auto.feature` and matching step definitions at `src/templates/cypress/e2e/<integration>/<integration>.cy.ts.ejs`.
5. Document the integration conditionally (`<% if (<flag>) { %> ... <% } %>`) in `src/templates/AGENTS.md.ejs` (and pass the flag in `generateAgentDocs`).
6. Never hardcode real hosts, passwords, tokens, or project/company names.

### 4. Wire the Writing Lifecycle

1. Create `src/lifecycles/writing/<integration>/<integration>Configuration.ts` that:
   - Adds the client dependency to `packageJson.devDependencies`.
   - Copies the manager template via `generator.fs.copyTpl` to `projects/<integration>/<Integration>Manager.ts`.
2. Invoke it conditionally inside `writing()` in `src/index.ts` **before** writing `projects/package.json`.
3. Update:
   - `src/lifecycles/writing/env-files/generateEnvFiles.ts` to pass the integration flag and per-env config to `.env`, `.env.dev`, and `.env.pre`.
   - `src/lifecycles/writing/test-definitions/testDefinitions.ts` to copy `<integration>.auto.feature` only when enabled.
   - `src/lifecycles/writing/cypress/generateCypressBaseCode.ts` to pass the flag to `cypress.config.common.ts.ejs` and only copy `cypress/e2e/<integration>/**` files when enabled.

### 5. Add Tests & Update Docs

1. Update `tests/generator.test.ts` to verify:
   - When disabled: no dependency, no manager/feature/step files, no env vars, no Cypress tasks.
   - When enabled (prod-only and with `dev` + `pre`): generated files, `package.json` dependency, Cypress config task registration, per-env `.env*` values, and no unrendered `<%` / `%>` tags.
2. Document the new prompt option and integration in `README.md`.

### 6. Verify

Run the full verification pipeline and confirm zero errors:

```bash
npm run check
```
