const MAX_DATABASE_NAME_LENGTH = 64;

export const validateMySqlDatabase = (input: string): true | string => {
  const trimmed = input.trim();

  if (!trimmed) {
    return 'MySQL database name is required.';
  }

  if (/\s/.test(trimmed)) {
    return 'MySQL database name must not contain spaces or line breaks.';
  }

  if (trimmed.length > MAX_DATABASE_NAME_LENGTH) {
    return `MySQL database name must be ${MAX_DATABASE_NAME_LENGTH} characters or fewer.`;
  }

  return true;
};
