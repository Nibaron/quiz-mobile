/* eslint-disable no-bitwise */
const ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

const decodeBase64Url = (value: string) => {
  const text = value.replace(/-/g, '+').replace(/_/g, '/');
  let bits = 0;
  let size = 0;
  let output = '';
  for (const character of text) {
    const index = ALPHABET.indexOf(character);
    if (index < 0) break;
    bits = (bits << 6) | index;
    size += 6;
    if (size >= 8) {
      size -= 8;
      output += String.fromCharCode((bits >> size) & 0xff);
    }
  }
  return output;
};

/** Expiry time (ms) read from a JWT, or null when it cannot be read. */
export const tokenExpiresAt = (token: string) => {
  try {
    const { exp } = JSON.parse(decodeBase64Url(token.split('.')[1]));
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
};

/** True when the token has expired or will within marginMs. */
export const isTokenExpired = (token: string, marginMs = 30_000) => {
  const expiresAt = tokenExpiresAt(token);
  return expiresAt !== null && expiresAt - marginMs <= Date.now();
};
