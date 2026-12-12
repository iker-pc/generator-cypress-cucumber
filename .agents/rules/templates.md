---
description: Guidelines for editing scaffolded Cypress + Cucumber project templates under src/templates/.
---

# Project Template Rules (`src/templates/`)

Apply these rules whenever creating or editing template files under `src/templates/`.

## Separation & Hygiene

- Treat `src/templates/` as the source of the **generated Cypress + Cucumber project**, completely separate from the Yeoman generator's own `package.json` and `tsconfig.json`.
- **Never hardcode company/project names, real hostnames, passwords, or access tokens** in templates. Use EJS variables or generic placeholder values.

## Cypress & Cucumber Structure

- **Feature files (`test-definitions/`):** Use `kebab-case` with the `.auto.feature` suffix (e.g. `consul.auto.feature`) to match `specPattern: "./test-definitions/**/*.auto.feature"` in `cypress.config.common.ts.ejs`.
- **Step definitions (`cypress/e2e/`):** Place under `cypress/e2e/<feature>/<feature>.cy.ts.ejs`.
- **Custom commands (`cypress/support/`):** Define commands under `cypress/support/commands/` and re-export them from `cypress/support/commands.ts.ejs`.
- **Integration managers:** Name classes and template files in `PascalCase` (e.g. `ConsulManager.ts.ejs`, `MySqlManager.ts.ejs`, `MongoManager.ts.ejs`) and expose Node-side operations to Cypress tests via `on("task", ...)` in `cypress.config.common.ts.ejs`.

## EJS Templates & Environment Files

- Guard all optional integration imports, environment variable checks, Cypress `task` handlers, and `.env` entries behind EJS conditionals (`<% if (...) { %>`).
- Use `this.fs.copyTpl` for any file containing EJS syntax (`<% ... %>` / `<%= ... %>`), and reserve `this.fs.copy` for static files with no template interpolation.
- Keep generated `.env*` filenames consistent between `src/lifecycles/writing/env-files/` and the `dotenv -e ...` scripts in `src/templates/package.json`.
- Avoid `any` in new template TypeScript code (e.g. prefer `unknown[]` or typed parameters in Cypress task signatures).
