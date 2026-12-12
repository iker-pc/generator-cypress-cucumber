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
import { mySqlConnectionQuestion } from './const/questions/mySqlConnection';
import {
  mySqlDatabaseQuestion,
  mySqlHostQuestion,
  mySqlPasswordQuestion,
  mySqlPortQuestion,
  mySqlUsernameQuestion,
} from './const/questions/mySqlConfig';
import { envConfirmQuestion } from './const/questions/envConfirmQuestion';
import { envUrlQuestion } from './const/questions/envUrlQuestion';

// Generator lifecycle's utils
import generateConsulConfiguration from './lifecycles/writing/consul/consulConfiguration';
import generateMySqlConfiguration from './lifecycles/writing/mysql/mySqlConfiguration';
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
      mySqlConnectionQuestion,
      {
        ...mySqlHostQuestion('prod'),
        when: (answers) => answers.mySqlConnection,
      },
      {
        ...mySqlPortQuestion('prod'),
        when: (answers) => answers.mySqlConnection,
      },
      {
        ...mySqlUsernameQuestion('prod'),
        when: (answers) => answers.mySqlConnection,
      },
      {
        ...mySqlPasswordQuestion('prod'),
        when: (answers) => answers.mySqlConnection,
      },
      {
        ...mySqlDatabaseQuestion('prod'),
        when: (answers) => answers.mySqlConnection,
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
      {
        ...mySqlHostQuestion('dev'),
        when: (answers) => answers.devEnv && answers.mySqlConnection,
      },
      {
        ...mySqlPortQuestion('dev'),
        when: (answers) => answers.devEnv && answers.mySqlConnection,
      },
      {
        ...mySqlUsernameQuestion('dev'),
        when: (answers) => answers.devEnv && answers.mySqlConnection,
      },
      {
        ...mySqlPasswordQuestion('dev'),
        when: (answers) => answers.devEnv && answers.mySqlConnection,
      },
      {
        ...mySqlDatabaseQuestion('dev'),
        when: (answers) => answers.devEnv && answers.mySqlConnection,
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
      {
        ...mySqlHostQuestion('pre'),
        when: (answers) => answers.preEnv && answers.mySqlConnection,
      },
      {
        ...mySqlPortQuestion('pre'),
        when: (answers) => answers.preEnv && answers.mySqlConnection,
      },
      {
        ...mySqlUsernameQuestion('pre'),
        when: (answers) => answers.preEnv && answers.mySqlConnection,
      },
      {
        ...mySqlPasswordQuestion('pre'),
        when: (answers) => answers.preEnv && answers.mySqlConnection,
      },
      {
        ...mySqlDatabaseQuestion('pre'),
        when: (answers) => answers.preEnv && answers.mySqlConnection,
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
      mySqlConnection,
      mySqlHost,
      mySqlPort,
      mySqlUsername,
      mySqlPassword,
      mySqlDatabase,
      devEnv,
      devEnvUrl,
      devEnvConsulHost,
      devEnvConsulPort,
      devEnvConsulToken,
      devEnvMySqlHost,
      devEnvMySqlPort,
      devEnvMySqlUsername,
      devEnvMySqlPassword,
      devEnvMySqlDatabase,
      preEnv,
      preEnvUrl,
      preEnvConsulHost,
      preEnvConsulPort,
      preEnvConsulToken,
      preEnvMySqlHost,
      preEnvMySqlPort,
      preEnvMySqlUsername,
      preEnvMySqlPassword,
      preEnvMySqlDatabase,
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

    if (mySqlConnection) {
      generateMySqlConfiguration(this, packageJson);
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
      },
      Boolean(mySqlConnection),
      {
        production: {
          mySqlHost,
          mySqlPort,
          mySqlUsername,
          mySqlPassword,
          mySqlDatabase,
        },
        dev: {
          mySqlHost: devEnvMySqlHost,
          mySqlPort: devEnvMySqlPort,
          mySqlUsername: devEnvMySqlUsername,
          mySqlPassword: devEnvMySqlPassword,
          mySqlDatabase: devEnvMySqlDatabase,
        },
        pre: {
          mySqlHost: preEnvMySqlHost,
          mySqlPort: preEnvMySqlPort,
          mySqlUsername: preEnvMySqlUsername,
          mySqlPassword: preEnvMySqlPassword,
          mySqlDatabase: preEnvMySqlDatabase,
        },
      }
    );
    generateTestDefinitions(this, Boolean(consulConnection), Boolean(mySqlConnection));
    generateCypressBaseCode(
      this,
      Boolean(devEnv),
      Boolean(preEnv),
      Boolean(consulConnection),
      Boolean(mySqlConnection)
    );
    generateAgentDocs(this, {
      name: String(name),
      description: description ? String(description) : undefined,
      devEnv: Boolean(devEnv),
      preEnv: Boolean(preEnv),
      consulConnection: Boolean(consulConnection),
      mySqlConnection: Boolean(mySqlConnection),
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
