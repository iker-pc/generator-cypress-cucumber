import Generator, { PromptAnswers } from 'yeoman-generator';

import { nameQuestion } from './const/questions/name';
import { descriptionConfirmQuestion } from './const/questions/descriptionConfirm';
import { descriptionQuestion } from './const/questions/description';
import { baseUrlQuestion } from './const/questions/baseUrl';
import { consulConnectionQuestion } from './const/questions/consulConnection';
import {
  consulHostQuestion,
  consulPortQuestion,
  consulTokenQuestion,
} from './const/questions/consulHost';
import { envConfirmQuestion } from './const/questions/envConfirmQuestion';
import { envUrlQuestion } from './const/questions/envUrlQuestion';

// Generator lifecycle's utils
import generateConsulConfiguration from './lifecycles/writing/consul/consulConfiguration';
import generateTestDefinitions from './lifecycles/writing/test-definitions/testDefinitions';
import generateCypressBaseCode from './lifecycles/writing/cypress/generateCypressBaseCode';
import generateEnvFiles from './lifecycles/writing/env-files/generateEnvFiles';
import generateAgentDocs from './lifecycles/writing/agent-docs/generateAgentDocs';

export default class MyGenerator extends Generator {
  private answers: PromptAnswers | null = null;

  async prompting() {
    this.answers = await this.prompt([
      nameQuestion,
      descriptionConfirmQuestion,
      {
        ...descriptionQuestion,
        when: (answers) => answers.descriptionConfirm,
      },
      baseUrlQuestion,
      consulConnectionQuestion,
      {
        ...consulHostQuestion('prod'),
        when: (answers) => answers.consulConnection,
      },
      {
        ...consulPortQuestion('prod'),
        when: (answers) => answers.consulConnection,
      },
      {
        ...consulTokenQuestion('prod'),
        when: (answers) => answers.consulConnection,
      },
      envConfirmQuestion('dev'),
      {
        ...envUrlQuestion('dev'),
        when: (answers) => answers.devEnv,
      },
      {
        ...consulHostQuestion('dev'),
        when: (answers) => answers.devEnv && answers.consulConnection,
      },
      {
        ...consulPortQuestion('dev'),
        when: (answers) => answers.devEnv && answers.consulConnection,
      },
      {
        ...consulTokenQuestion('dev'),
        when: (answers) => answers.devEnv && answers.consulConnection,
      },
      envConfirmQuestion('pre'),
      {
        ...envUrlQuestion('pre'),
        when: (answers) => answers.preEnv,
      },
      {
        ...consulHostQuestion('pre'),
        when: (answers) => answers.preEnv && answers.consulConnection,
      },
      {
        ...consulPortQuestion('pre'),
        when: (answers) => answers.preEnv && answers.consulConnection,
      },
      {
        ...consulTokenQuestion('pre'),
        when: (answers) => answers.preEnv && answers.consulConnection,
      },
    ]);
  }

  writing() {
    if (!this.answers) {
      return;
    }

    const {
      name,
      description,
      baseUrl,
      consulConnection,
      consulHost,
      consulPort,
      consulToken,
      devEnv,
      devEnvUrl,
      devEnvConsulHost,
      devEnvConsulPort,
      devEnvConsulToken,
      preEnv,
      preEnvUrl,
      preEnvConsulHost,
      preEnvConsulPort,
      preEnvConsulToken,
    } = this.answers;

    const basePackageJson = this.fs.readJSON(this.templatePath('package.json')) as Record<
      string,
      unknown
    > & {
      devDependencies?: Record<string, string>;
    };

    const packageJson = {
      ...basePackageJson,
      name,
      ...(description && { description }),
      devDependencies: {
        ...basePackageJson.devDependencies,
      },
    };

    if (consulConnection) {
      generateConsulConfiguration(this, packageJson);
    }

    const tsConfig = this.fs.readJSON(this.templatePath('tsconfig.json'));
    const destPathTsConfig = this.destinationPath('projects/tsconfig.json');
    this.fs.writeJSON(destPathTsConfig, tsConfig);

    const destPackageJsonPath = this.destinationPath('projects/package.json');
    this.fs.writeJSON(destPackageJsonPath, packageJson);

    generateEnvFiles(
      this,
      {
        production: baseUrl,
        dev: devEnvUrl,
        pre: preEnvUrl,
      },
      Boolean(consulConnection),
      {
        production: {
          consulHost,
          consulPort,
          consulToken,
        },
        dev: {
          consulHost: devEnvConsulHost,
          consulPort: devEnvConsulPort,
          consulToken: devEnvConsulToken,
        },
        pre: {
          consulHost: preEnvConsulHost,
          consulPort: preEnvConsulPort,
          consulToken: preEnvConsulToken,
        },
      }
    );
    generateTestDefinitions(this, consulConnection);
    generateCypressBaseCode(this, devEnv, preEnv, consulConnection, false);
    generateAgentDocs(this, {
      name: String(name),
      description: description ? String(description) : undefined,
      devEnv: Boolean(devEnv),
      preEnv: Boolean(preEnv),
      consulConnection: Boolean(consulConnection),
    });
  }

  install() {
    if (this.options.skipInstall) {
      return;
    }

    this.spawnSync('npm', ['install'], {
      cwd: this.destinationPath('projects'),
      stdio: 'inherit',
    });
  }
}
