export const validateConsulToken = (input: string): true | string => {
  const trimmed = input.trim();

  if (!trimmed) {
    return true;
  }

  if (/\s/.test(trimmed)) {
    return 'Consul token must not contain spaces or line breaks.';
  }

  return true;
};
