import { CustomPrompQuestion } from '../../types/CustomPrompQuestion';

const descriptionConfirmQuestion: CustomPrompQuestion = {
  type: 'confirm',
  name: 'descriptionConfirm',
  message: 'Do you want to add a description to your project? (default: Yes)',
  default: true,
};

export { descriptionConfirmQuestion };
