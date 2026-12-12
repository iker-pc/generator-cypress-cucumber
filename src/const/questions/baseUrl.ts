import { CustomPrompQuestion } from '../../types/CustomPrompQuestion';
import { trimInput } from '../../validators/trimInput';
import { validateUrl } from '../../validators/url';

const baseUrlQuestion: CustomPrompQuestion = {
  type: 'input',
  name: 'baseUrl',
  message: 'What is the base URL of your project?',
  filter: trimInput,
  validate: validateUrl,
};

export { baseUrlQuestion };
