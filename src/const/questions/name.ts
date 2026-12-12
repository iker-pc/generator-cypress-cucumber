import { CustomPrompQuestion } from '../../types/CustomPrompQuestion';
import { validateProjectName } from '../../validators/projectName';
import { trimInput } from '../../validators/trimInput';

const nameQuestion: CustomPrompQuestion = {
  type: 'input',
  name: 'name',
  message: 'What is the name of your project?',
  filter: trimInput,
  validate: validateProjectName,
};

export { nameQuestion };
