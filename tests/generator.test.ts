import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import helpers from 'yeoman-test';

const GENERATOR_PATH = path.resolve(__dirname, '../generators/app');

const BASE_ANSWERS = {
  name: 'sample-e2e-project',
  descriptionConfirm: false,
  baseUrl: 'https://prod.example.com',
  consulConnection: false,
  devEnv: false,
  preEnv: false,
};

const runGenerator = (overrides: Record<string, unknown> = {}) =>
  helpers
    .run(GENERATOR_PATH)
    .withOptions({ skipInstall: true })
    .withAnswers({
      ...BASE_ANSWERS,
      ...overrides,
    });

const collectFilesRecursive = (dir: string): string[] => {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? collectFilesRecursive(fullPath) : [fullPath];
  });
};

describe('generator-cypress-cucumber', () => {
  it('scaffolds minimal prod-only project without optional features', async () => {
    const result = await runGenerator();

    result.assertFile([
      'projects/package.json',
      'projects/tsconfig.json',
      'projects/cypress.config.common.ts',
      'projects/cypress.config.prod.ts',
      'projects/.env',
      'projects/test-definitions/test.auto.feature',
      'projects/cypress/e2e/test/test.cy.ts',
      'projects/cypress/support/e2e.ts',
      'projects/cypress/support/commands.ts',
      'projects/cypress/support/commands/test.ts',
      'projects/AGENTS.md',
      'projects/CLAUDE.md',
    ]);

    result.assertNoFile([
      'projects/cypress.config.dev.ts',
      'projects/cypress.config.pre.ts',
      'projects/.env.dev',
      'projects/.env.pre',
      'projects/consul/ConsulManager.ts',
      'projects/test-definitions/consul.auto.feature',
      'projects/cypress/e2e/consul/consul.cy.ts',
    ]);

    const pkg = JSON.parse(
      fs.readFileSync(path.join(result.cwd, 'projects/package.json'), 'utf8')
    ) as {
      name: string;
      description?: string;
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };

    expect(pkg.name).toBe('sample-e2e-project');
    expect(pkg.description).toBeUndefined();
    expect(pkg.dependencies?.consul).toBeUndefined();
    expect(pkg.devDependencies?.consul).toBeUndefined();

    result.assertFileContent('projects/.env', 'BASE_URL=https://prod.example.com');
    result.assertNoFileContent('projects/.env', 'CONSUL_HOST=');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'ConsulManager');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'getValueFromConsul');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'queryDb');
    result.assertFileContent('projects/CLAUDE.md', '@AGENTS.md');
    result.assertFileContent('projects/AGENTS.md', '`sample-e2e-project`');
    result.assertFileContent('projects/AGENTS.md', 'npm run cy:open');
    result.assertNoFileContent('projects/AGENTS.md', 'npm run cy:open:devel');
    result.assertNoFileContent('projects/AGENTS.md', 'npm run cy:open:pre');
    result.assertNoFileContent('projects/AGENTS.md', 'getValueFromConsul');
  });

  it('includes description in package.json when descriptionConfirm is enabled', async () => {
    const result = await runGenerator({
      descriptionConfirm: true,
      description: 'End-to-end Cypress test suite',
    });

    result.assertJsonFileContent('projects/package.json', {
      name: 'sample-e2e-project',
      description: 'End-to-end Cypress test suite',
    });
  });

  it('scaffolds Consul integration files, dependency, env vars, and Cypress task when enabled', async () => {
    const result = await runGenerator({
      consulConnection: true,
      consulHost: 'consul.prod.local',
      consulPort: '8500',
      consulToken: 'prod-secret-token',
    });

    result.assertFile([
      'projects/consul/ConsulManager.ts',
      'projects/test-definitions/consul.auto.feature',
      'projects/cypress/e2e/consul/consul.cy.ts',
    ]);

    result.assertJsonFileContent('projects/package.json', {
      devDependencies: {
        consul: '^2.0.1',
      },
    });

    result.assertFileContent(
      'projects/cypress.config.common.ts',
      'import { ConsulManager } from "./consul/ConsulManager";'
    );
    result.assertFileContent('projects/cypress.config.common.ts', 'getValueFromConsul');

    result.assertFileContent('projects/.env', 'BASE_URL=https://prod.example.com');
    result.assertFileContent('projects/.env', 'CONSUL_HOST=consul.prod.local');
    result.assertFileContent('projects/.env', 'CONSUL_PORT=8500');
    result.assertFileContent('projects/.env', 'CONSUL_TOKEN=prod-secret-token');
    result.assertFileContent('projects/AGENTS.md', 'ConsulManager');
    result.assertFileContent('projects/AGENTS.md', 'getValueFromConsul');
  });

  it('scaffolds only dev environment when devEnv is true and preEnv is false', async () => {
    const result = await runGenerator({
      devEnv: true,
      devEnvUrl: 'https://dev.example.com',
      preEnv: false,
    });

    result.assertFile(['projects/cypress.config.dev.ts', 'projects/.env.dev']);
    result.assertNoFile(['projects/cypress.config.pre.ts', 'projects/.env.pre']);

    result.assertFileContent('projects/.env.dev', 'BASE_URL=https://dev.example.com');
    result.assertNoFileContent('projects/.env.dev', 'CONSUL_HOST=');
  });

  it('scaffolds dev and pre environments with per-environment Consul config', async () => {
    const result = await runGenerator({
      consulConnection: true,
      consulHost: 'consul.prod.local',
      consulPort: '8500',
      consulToken: 'prod-token',
      devEnv: true,
      devEnvUrl: 'https://dev.example.com',
      devEnvConsulHost: 'consul.dev.local',
      devEnvConsulPort: '8501',
      devEnvConsulToken: 'dev-token',
      preEnv: true,
      preEnvUrl: 'https://pre.example.com',
      preEnvConsulHost: 'consul.pre.local',
      preEnvConsulPort: '8502',
      preEnvConsulToken: 'pre-token',
    });

    result.assertFile([
      'projects/cypress.config.prod.ts',
      'projects/cypress.config.dev.ts',
      'projects/cypress.config.pre.ts',
      'projects/.env',
      'projects/.env.dev',
      'projects/.env.pre',
    ]);

    result.assertFileContent('projects/.env.dev', 'BASE_URL=https://dev.example.com');
    result.assertFileContent('projects/.env.dev', 'CONSUL_HOST=consul.dev.local');
    result.assertFileContent('projects/.env.dev', 'CONSUL_PORT=8501');
    result.assertFileContent('projects/.env.dev', 'CONSUL_TOKEN=dev-token');

    result.assertFileContent('projects/.env.pre', 'BASE_URL=https://pre.example.com');
    result.assertFileContent('projects/.env.pre', 'CONSUL_HOST=consul.pre.local');
    result.assertFileContent('projects/.env.pre', 'CONSUL_PORT=8502');
    result.assertFileContent('projects/.env.pre', 'CONSUL_TOKEN=pre-token');
    result.assertFileContent('projects/AGENTS.md', 'npm run cy:open:devel');
    result.assertFileContent('projects/AGENTS.md', 'npm run cy:open:pre');
  });

  it('leaves no unrendered EJS tags in any generated file', async () => {
    const result = await runGenerator({
      descriptionConfirm: true,
      description: 'Full configuration test',
      consulConnection: true,
      consulHost: 'consul.prod.local',
      consulPort: '8500',
      consulToken: 'prod-token',
      devEnv: true,
      devEnvUrl: 'https://dev.example.com',
      devEnvConsulHost: 'consul.dev.local',
      devEnvConsulPort: '8501',
      devEnvConsulToken: 'dev-token',
      preEnv: true,
      preEnvUrl: 'https://pre.example.com',
      preEnvConsulHost: 'consul.pre.local',
      preEnvConsulPort: '8502',
      preEnvConsulToken: 'pre-token',
    });

    const generatedFiles = collectFilesRecursive(path.join(result.cwd, 'projects'));
    expect(generatedFiles.length).toBeGreaterThan(0);

    for (const filePath of generatedFiles) {
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content, `Unrendered EJS tag found in ${filePath}`).not.toMatch(/<%|%>/);
    }
  });
});
