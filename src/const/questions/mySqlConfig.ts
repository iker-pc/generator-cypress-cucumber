import { CustomPrompQuestion } from '../../types/CustomPrompQuestion';
import { validateHost } from '../../validators/host';
import { validateMySqlDatabase } from '../../validators/mySqlDatabase';
import { validateMySqlPassword } from '../../validators/mySqlPassword';
import { validateMySqlUsername } from '../../validators/mySqlUsername';
import { validatePort } from '../../validators/port';
import { trimInput } from '../../validators/trimInput';

const mySqlHostQuestion = (env: 'prod' | 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'input',
  name: env === 'prod' ? 'mySqlHost' : `${env}EnvMySqlHost`,
  message:
    env === 'prod'
      ? 'Insert the MySQL host of your project:'
      : `Insert the ${env} environment MySQL host of your project:`,
  filter: trimInput,
  validate: validateHost,
});

const mySqlPortQuestion = (env: 'prod' | 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'input',
  name: env === 'prod' ? 'mySqlPort' : `${env}EnvMySqlPort`,
  message:
    env === 'prod'
      ? 'Insert the MySQL port of your project:'
      : `Insert the ${env} environment MySQL port of your project:`,
  default: '3306',
  filter: trimInput,
  validate: validatePort,
});

const mySqlUsernameQuestion = (env: 'prod' | 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'input',
  name: env === 'prod' ? 'mySqlUsername' : `${env}EnvMySqlUsername`,
  message:
    env === 'prod'
      ? 'Insert the MySQL username of your project:'
      : `Insert the ${env} environment MySQL username of your project:`,
  filter: trimInput,
  validate: validateMySqlUsername,
});

const mySqlPasswordQuestion = (env: 'prod' | 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'password',
  mask: '*',
  name: env === 'prod' ? 'mySqlPassword' : `${env}EnvMySqlPassword`,
  message:
    env === 'prod'
      ? 'Insert the MySQL password of your project (optional):'
      : `Insert the ${env} environment MySQL password of your project (optional):`,
  validate: validateMySqlPassword,
});

const mySqlDatabaseQuestion = (env: 'prod' | 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'input',
  name: env === 'prod' ? 'mySqlDatabase' : `${env}EnvMySqlDatabase`,
  message:
    env === 'prod'
      ? 'Insert the MySQL database name of your project:'
      : `Insert the ${env} environment MySQL database name of your project:`,
  filter: trimInput,
  validate: validateMySqlDatabase,
});

export {
  mySqlHostQuestion,
  mySqlPortQuestion,
  mySqlUsernameQuestion,
  mySqlPasswordQuestion,
  mySqlDatabaseQuestion,
};
