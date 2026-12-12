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
  mySqlConnection: false,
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
      'projects/mysql/MySqlManager.ts',
      'projects/test-definitions/mysql.auto.feature',
      'projects/cypress/e2e/mysql/mysql.cy.ts',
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
    expect(pkg.devDependencies?.cypress).toBe('^16.5.1');
    expect(pkg.devDependencies?.['@badeball/cypress-cucumber-preprocessor']).toBe('^28.0.1');
    expect(pkg.devDependencies?.['@types/cypress']).toBeUndefined();
    expect(pkg.dependencies?.consul).toBeUndefined();
    expect(pkg.devDependencies?.consul).toBeUndefined();
    expect(pkg.dependencies?.mysql2).toBeUndefined();
    expect(pkg.devDependencies?.mysql2).toBeUndefined();

    result.assertJsonFileContent('projects/package.json', {
      scripts: {
        'cy:open': 'dotenv -e .env -- cypress open --config-file cypress.config.prod.ts',
        'cy:open:devel': 'dotenv -e .env.dev -- cypress open --config-file cypress.config.dev.ts',
        'cy:open:pre': 'dotenv -e .env.pre -- cypress open --config-file cypress.config.pre.ts',
      },
    });

    result.assertFileContent('projects/.env', 'BASE_URL=https://prod.example.com');
    result.assertNoFileContent('projects/.env', 'CONSUL_HOST=');
    result.assertNoFileContent('projects/.env', 'MYSQL_HOST=');
    result.assertFileContent('projects/cypress.config.common.ts', 'manageBrowserMemory: true');
    result.assertFileContent('projects/cypress.config.common.ts', 'expose: {');
    result.assertFileContent('projects/cypress.config.common.ts', 'baseUrl: BASE_URL');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'experimentalMemoryManagement');
    result.assertFileContent('projects/cypress.config.prod.ts', 'expose: {');
    result.assertFileContent('projects/cypress/e2e/test/test.cy.ts', 'Cypress.expose("baseUrl")');
    result.assertNoFileContent('projects/cypress/e2e/test/test.cy.ts', 'Cypress.env(');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'ConsulManager');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'getValueFromConsul');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'MySqlManager');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'MYSQL_HOST');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'queryDb');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'after:run');
    result.assertFileContent('projects/CLAUDE.md', '@AGENTS.md');
    result.assertFileContent('projects/AGENTS.md', '`sample-e2e-project`');
    result.assertFileContent('projects/AGENTS.md', "Cypress.expose('baseUrl')");
    result.assertFileContent('projects/AGENTS.md', 'npm run cy:open');
    result.assertNoFileContent('projects/AGENTS.md', 'npm run cy:open:devel');
    result.assertNoFileContent('projects/AGENTS.md', 'npm run cy:open:pre');
    result.assertNoFileContent('projects/AGENTS.md', 'getValueFromConsul');
    result.assertNoFileContent('projects/AGENTS.md', 'MySqlManager');
    result.assertNoFileContent('projects/AGENTS.md', 'queryDb');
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

  it('scaffolds MySQL integration files, dependency, env vars, and Cypress task when enabled', async () => {
    const result = await runGenerator({
      mySqlConnection: true,
      mySqlHost: 'mysql.prod.local',
      mySqlPort: '3306',
      mySqlUsername: 'prod_user',
      mySqlPassword: 'prod-secret-password',
      mySqlDatabase: 'prod_db',
    });

    result.assertFile([
      'projects/mysql/MySqlManager.ts',
      'projects/test-definitions/mysql.auto.feature',
      'projects/cypress/e2e/mysql/mysql.cy.ts',
    ]);

    result.assertNoFile([
      'projects/consul/ConsulManager.ts',
      'projects/test-definitions/consul.auto.feature',
      'projects/cypress/e2e/consul/consul.cy.ts',
      'projects/.env.dev',
      'projects/.env.pre',
    ]);

    result.assertJsonFileContent('projects/package.json', {
      devDependencies: {
        mysql2: '^3.14.0',
      },
    });

    result.assertFileContent(
      'projects/cypress.config.common.ts',
      'import { MySqlManager } from "./mysql/MySqlManager";'
    );
    result.assertFileContent('projects/cypress.config.common.ts', 'MYSQL_HOST');
    result.assertFileContent('projects/cypress.config.common.ts', 'queryDb');
    result.assertFileContent('projects/cypress.config.common.ts', 'after:run');
    result.assertFileContent('projects/cypress.config.common.ts', 'mySqlInstance.closePool()');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'ConsulManager');
    result.assertNoFileContent('projects/cypress.config.common.ts', 'getValueFromConsul');

    result.assertFileContent('projects/.env', 'BASE_URL=https://prod.example.com');
    result.assertFileContent('projects/.env', 'MYSQL_HOST=mysql.prod.local');
    result.assertFileContent('projects/.env', 'MYSQL_PORT=3306');
    result.assertFileContent('projects/.env', 'MYSQL_USERNAME=prod_user');
    result.assertFileContent('projects/.env', 'MYSQL_PASSWORD=prod-secret-password');
    result.assertFileContent('projects/.env', 'MYSQL_DATABASE=prod_db');
    result.assertNoFileContent('projects/.env', 'CONSUL_HOST=');

    result.assertFileContent('projects/AGENTS.md', 'MySqlManager');
    result.assertFileContent('projects/AGENTS.md', 'queryDb');
    result.assertNoFileContent('projects/AGENTS.md', 'ConsulManager');
  });

  it('scaffolds dev and pre environments with per-environment MySQL config', async () => {
    const result = await runGenerator({
      mySqlConnection: true,
      mySqlHost: 'mysql.prod.local',
      mySqlPort: '3306',
      mySqlUsername: 'prod_user',
      mySqlPassword: 'prod-password',
      mySqlDatabase: 'prod_db',
      devEnv: true,
      devEnvUrl: 'https://dev.example.com',
      devEnvMySqlHost: 'mysql.dev.local',
      devEnvMySqlPort: '3307',
      devEnvMySqlUsername: 'dev_user',
      devEnvMySqlPassword: 'dev-password',
      devEnvMySqlDatabase: 'dev_db',
      preEnv: true,
      preEnvUrl: 'https://pre.example.com',
      preEnvMySqlHost: 'mysql.pre.local',
      preEnvMySqlPort: '3308',
      preEnvMySqlUsername: 'pre_user',
      preEnvMySqlPassword: 'pre-password',
      preEnvMySqlDatabase: 'pre_db',
    });

    result.assertFile([
      'projects/cypress.config.prod.ts',
      'projects/cypress.config.dev.ts',
      'projects/cypress.config.pre.ts',
      'projects/.env',
      'projects/.env.dev',
      'projects/.env.pre',
    ]);

    result.assertFileContent('projects/.env', 'MYSQL_HOST=mysql.prod.local');
    result.assertFileContent('projects/.env', 'MYSQL_PORT=3306');
    result.assertFileContent('projects/.env', 'MYSQL_USERNAME=prod_user');
    result.assertFileContent('projects/.env', 'MYSQL_PASSWORD=prod-password');
    result.assertFileContent('projects/.env', 'MYSQL_DATABASE=prod_db');

    result.assertFileContent('projects/.env.dev', 'BASE_URL=https://dev.example.com');
    result.assertFileContent('projects/.env.dev', 'MYSQL_HOST=mysql.dev.local');
    result.assertFileContent('projects/.env.dev', 'MYSQL_PORT=3307');
    result.assertFileContent('projects/.env.dev', 'MYSQL_USERNAME=dev_user');
    result.assertFileContent('projects/.env.dev', 'MYSQL_PASSWORD=dev-password');
    result.assertFileContent('projects/.env.dev', 'MYSQL_DATABASE=dev_db');

    result.assertFileContent('projects/.env.pre', 'BASE_URL=https://pre.example.com');
    result.assertFileContent('projects/.env.pre', 'MYSQL_HOST=mysql.pre.local');
    result.assertFileContent('projects/.env.pre', 'MYSQL_PORT=3308');
    result.assertFileContent('projects/.env.pre', 'MYSQL_USERNAME=pre_user');
    result.assertFileContent('projects/.env.pre', 'MYSQL_PASSWORD=pre-password');
    result.assertFileContent('projects/.env.pre', 'MYSQL_DATABASE=pre_db');
  });

  it('scaffolds only dev MySQL config when devEnv is true and preEnv is false', async () => {
    const result = await runGenerator({
      mySqlConnection: true,
      mySqlHost: 'mysql.prod.local',
      mySqlPort: '3306',
      mySqlUsername: 'prod_user',
      mySqlPassword: '',
      mySqlDatabase: 'prod_db',
      devEnv: true,
      devEnvUrl: 'https://dev.example.com',
      devEnvMySqlHost: 'mysql.dev.local',
      devEnvMySqlPort: '3307',
      devEnvMySqlUsername: 'dev_user',
      devEnvMySqlPassword: '',
      devEnvMySqlDatabase: 'dev_db',
      preEnv: false,
    });

    result.assertFile(['projects/.env', 'projects/.env.dev']);
    result.assertNoFile(['projects/.env.pre', 'projects/cypress.config.pre.ts']);

    result.assertFileContent('projects/.env.dev', 'MYSQL_HOST=mysql.dev.local');
    result.assertFileContent('projects/.env.dev', 'MYSQL_PORT=3307');
    result.assertFileContent('projects/.env.dev', 'MYSQL_USERNAME=dev_user');
    result.assertFileContent('projects/.env.dev', 'MYSQL_PASSWORD=');
    result.assertFileContent('projects/.env.dev', 'MYSQL_DATABASE=dev_db');
  });

  it('registers both Consul and MySQL tasks in a single Cypress task handler when both are enabled', async () => {
    const result = await runGenerator({
      consulConnection: true,
      consulHost: 'consul.prod.local',
      consulPort: '8500',
      consulToken: 'prod-token',
      mySqlConnection: true,
      mySqlHost: 'mysql.prod.local',
      mySqlPort: '3306',
      mySqlUsername: 'prod_user',
      mySqlPassword: 'prod-password',
      mySqlDatabase: 'prod_db',
    });

    const commonConfig = fs.readFileSync(
      path.join(result.cwd, 'projects/cypress.config.common.ts'),
      'utf8'
    );

    expect(commonConfig.match(/on\("task",/g)).toHaveLength(1);
    expect(commonConfig).toContain('getValueFromConsul');
    expect(commonConfig).toContain('queryDb');
  });

  it('leaves no unrendered EJS tags in any generated file', async () => {
    const result = await runGenerator({
      descriptionConfirm: true,
      description: 'Full configuration test',
      consulConnection: true,
      consulHost: 'consul.prod.local',
      consulPort: '8500',
      consulToken: 'prod-token',
      mySqlConnection: true,
      mySqlHost: 'mysql.prod.local',
      mySqlPort: '3306',
      mySqlUsername: 'prod_user',
      mySqlPassword: 'prod-password',
      mySqlDatabase: 'prod_db',
      devEnv: true,
      devEnvUrl: 'https://dev.example.com',
      devEnvConsulHost: 'consul.dev.local',
      devEnvConsulPort: '8501',
      devEnvConsulToken: 'dev-token',
      devEnvMySqlHost: 'mysql.dev.local',
      devEnvMySqlPort: '3307',
      devEnvMySqlUsername: 'dev_user',
      devEnvMySqlPassword: 'dev-password',
      devEnvMySqlDatabase: 'dev_db',
      preEnv: true,
      preEnvUrl: 'https://pre.example.com',
      preEnvConsulHost: 'consul.pre.local',
      preEnvConsulPort: '8502',
      preEnvConsulToken: 'pre-token',
      preEnvMySqlHost: 'mysql.pre.local',
      preEnvMySqlPort: '3308',
      preEnvMySqlUsername: 'pre_user',
      preEnvMySqlPassword: 'pre-password',
      preEnvMySqlDatabase: 'pre_db',
    });

    const generatedFiles = collectFilesRecursive(path.join(result.cwd, 'projects'));
    expect(generatedFiles.length).toBeGreaterThan(0);

    for (const filePath of generatedFiles) {
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content, `Unrendered EJS tag found in ${filePath}`).not.toMatch(/<%|%>/);
    }
  });
});
