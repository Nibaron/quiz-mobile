// Jest runs on Node, which has Buffer; the app itself does not
declare const Buffer: {
  from(text: string): { toString(encoding: 'base64url'): string };
};

/** An unsigned token with the given payload, good enough for the app's own checks. */
export const fakeToken = (payload: object, name = 'x') =>
  `${name}.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.sig`;
