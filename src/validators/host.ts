import { isIP } from 'node:net';

const MAX_HOSTNAME_LENGTH = 253;
const HOSTNAME_LABEL_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const INVALID_HOST_MESSAGE =
  'Host must be a valid hostname or IP address without protocol, port, or path (e.g. localhost, 127.0.0.1, or consul.example.com).';

export const validateHost = (input: string): true | string => {
  const trimmed = input.trim();

  if (!trimmed) {
    return 'Host is required.';
  }

  if (/\s/.test(trimmed)) {
    return 'Host must not contain spaces.';
  }

  if (isIP(trimmed) !== 0) {
    return true;
  }

  if (trimmed.length > MAX_HOSTNAME_LENGTH) {
    return INVALID_HOST_MESSAGE;
  }

  const labels = trimmed.split('.');
  const lastLabel = labels[labels.length - 1];

  if (/^\d+$/.test(lastLabel)) {
    return INVALID_HOST_MESSAGE;
  }

  const allLabelsValid = labels.every((label) => HOSTNAME_LABEL_REGEX.test(label));
  if (!allLabelsValid) {
    return INVALID_HOST_MESSAGE;
  }

  return true;
};
