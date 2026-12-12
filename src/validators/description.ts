const MAX_DESCRIPTION_LENGTH = 500;

export const validateDescription = (input: string): true | string => {
  const trimmed = input.trim();

  if (!trimmed) {
    return 'Project description is required.';
  }

  if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
    return `Project description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  return true;
};
