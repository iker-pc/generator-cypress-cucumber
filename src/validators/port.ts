const MIN_PORT = 1;
const MAX_PORT = 65535;
const POSITIVE_INTEGER_REGEX = /^[1-9]\d*$/;

export const validatePort = (input: string): true | string => {
  const trimmed = input.trim();

  if (!trimmed) {
    return 'Port is required.';
  }

  if (!POSITIVE_INTEGER_REGEX.test(trimmed)) {
    return `Port must be a valid integer between ${MIN_PORT} and ${MAX_PORT}.`;
  }

  const portNumber = Number(trimmed);
  if (portNumber < MIN_PORT || portNumber > MAX_PORT) {
    return `Port must be a valid integer between ${MIN_PORT} and ${MAX_PORT}.`;
  }

  return true;
};
