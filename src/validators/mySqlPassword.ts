export const validateMySqlPassword = (input: string): true | string => {
  if (/[\r\n]/.test(input)) {
    return 'MySQL password must not contain line breaks.';
  }

  return true;
};
