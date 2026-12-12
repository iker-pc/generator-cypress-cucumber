const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

export const validateUrl = (input: string): true | string => {
  const trimmed = input.trim();

  if (!trimmed) {
    return 'URL is required.';
  }

  if (/\s/.test(trimmed)) {
    return 'URL must not contain spaces.';
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return 'URL must be a valid http:// or https:// URL (e.g. https://example.com or http://localhost:3000).';
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol) || !parsed.hostname) {
    return 'URL must use the http:// or https:// protocol (e.g. https://example.com or http://localhost:3000).';
  }

  return true;
};
