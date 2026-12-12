import { CustomPrompQuestion } from '../../types/CustomPrompQuestion';
import { trimInput } from '../../validators/trimInput';
import { validateUrl } from '../../validators/url';

const getQuestionNameByEnv = (env: 'dev' | 'pre'): 'devEnvUrl' | 'preEnvUrl' => {
  if (env === 'dev') {
    return 'devEnvUrl';
  }
  return 'preEnvUrl';
};

const envUrlQuestion = (env: 'dev' | 'pre'): CustomPrompQuestion => ({
  type: 'input',
  name: getQuestionNameByEnv(env),
  message: `What is the ${env} environment URL of your project?`,
  filter: trimInput,
  validate: validateUrl,
});

export { envUrlQuestion };
