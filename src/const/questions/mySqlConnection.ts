import { CustomPrompQuestion } from '../../types/CustomPrompQuestion';

const mySqlConnectionQuestion: CustomPrompQuestion = {
  type: 'confirm',
  name: 'mySqlConnection',
  message: 'Do you want to add a MySQL connection to your project? (default: No)',
  default: false,
};

export { mySqlConnectionQuestion };
