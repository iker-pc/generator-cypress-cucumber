export const validateMySqlUsername = (input: string): true | string => {
  const trimmed = input.trim();

  if (!trimmed) {
    return 'MySQL username is required.';
  }

  if (/\s/.test(trimmed)) {
    return 'MySQL username must not contain spaces or line breaks.';
  }

  return true;
};
