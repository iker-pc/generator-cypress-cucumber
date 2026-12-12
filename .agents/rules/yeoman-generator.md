---
description: Coding, typing, naming, and modular integration guidelines for the Yeoman generator TypeScript source in src/.
---

# Yeoman Generator Source Rules (`src/`)

Apply these rules whenever editing TypeScript source files under `src/` (excluding `src/templates/`).

## Naming Conventions

- **Directories:** `kebab-case` (e.g. `env-files/`, `test-definitions/`).
- **Modules, functions, and question files:** `camelCase` (e.g. `consulConnection.ts`, `generateEnvFiles.ts`).
- **Types, interfaces, and classes:** `PascalCase` (e.g. `ConsulConfiguration.ts`, `MyGenerator`).

## TypeScript & Strictness

- **Avoid `any` in new or modified code.** Use explicit types, typed interfaces, or `unknown` with type guards. Legacy `any` occurrences may remain untouched unless you are already refactoring that file.
- Keep `src/` strictly compatible with the root `tsconfig.json` (`strict: true`, CommonJS output to `generators/app/`).

## Lifecycle & Folder Organization

- Keep `src/index.ts` focused on coordinating Yeoman lifecycles (`prompting`, `writing`, `install`) and delegating file writing to dedicated helpers.
- Place prompt definitions in `src/const/questions/` and gate optional prompts with `when`.
- Place file-writing logic in `src/lifecycles/writing/<feature>/`.
- Place shared TypeScript types under `src/types/<feature>/`.

## Optional Integrations Pattern (Consul, MySQL, MongoDB)

- Gate every optional external integration behind a boolean prompt flag (e.g. `consulConnection`, `mySqlConnection`, `mongoConnection`).
- Support per-environment credentials/settings (`prod`, optional `dev`, optional `pre`).
- Isolate each integration in its own modules across `src/const/questions/`, `src/types/<integration>/`, and `src/lifecycles/writing/<integration>/`.
- Only add integration npm dependencies, manager classes, Cypress tasks, env vars, and example `.auto.feature` / `.cy.ts` files when that integration is enabled.
