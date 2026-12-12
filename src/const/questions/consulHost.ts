import { CustomPrompQuestion } from '../../types/CustomPrompQuestion';
import { validateConsulToken } from '../../validators/consulToken';
import { validateHost } from '../../validators/host';
import { validatePort } from '../../validators/port';
import { trimInput } from '../../validators/trimInput';

const consulHostQuestion = (env: 'prod' | 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'input',
  name: env === 'prod' ? 'consulHost' : `${env}EnvConsulHost`,
  message:
    env === 'prod'
      ? 'Insert the consul host of your project:'
      : `Insert the ${env} environment consul host of your project:`,
  filter: trimInput,
  validate: validateHost,
});

const consulPortQuestion = (env: 'prod' | 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'input',
  name: env === 'prod' ? 'consulPort' : `${env}EnvConsulPort`,
  message:
    env === 'prod'
      ? 'Insert the consul port of your project:'
      : `Insert the ${env} environment consul port of your project:`,
  default: '8500',
  filter: trimInput,
  validate: validatePort,
});

const consulTokenQuestion = (env: 'prod' | 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'password',
  mask: '*',
  name: env === 'prod' ? 'consulToken' : `${env}EnvConsulToken`,
  message:
    env === 'prod'
      ? 'Insert the consul token of your project (optional):'
      : `Insert the ${env} environment consul token of your project (optional):`,
  filter: trimInput,
  validate: validateConsulToken,
});

export { consulHostQuestion, consulPortQuestion, consulTokenQuestion };
