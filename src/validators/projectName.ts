const MAX_PACKAGE_NAME_LENGTH = 214;
const NPM_PACKAGE_NAME_REGEX = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;

export const validateProjectName = (input: string): true | string => {
  const trimmed = input.trim();

  if (!trimmed) {
    return 'Project name is required.';
  }

  if (trimmed.length > MAX_PACKAGE_NAME_LENGTH) {
    return `Project name must be ${MAX_PACKAGE_NAME_LENGTH} characters or fewer.`;
  }

  if (!NPM_PACKAGE_NAME_REGEX.test(trimmed)) {
    return 'Project name must be a valid npm package name (lowercase letters, numbers, hyphens, underscores, or dots; optional @scope/ prefix; no spaces).';
  }

  return true;
};
