import { CustomPrompQuestion } from '../../types/CustomPrompQuestion';
import { validateDescription } from '../../validators/description';
import { trimInput } from '../../validators/trimInput';

const descriptionQuestion: CustomPrompQuestion = {
  type: 'input',
  name: 'description',
  message: 'What is the description of your project?',
  filter: trimInput,
  validate: validateDescription,
};

export { descriptionQuestion };
