/** Require a configured signing secret before the standalone API accepts traffic. */
export function requireSigningSecret(secret: string | undefined): void {
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32 || secret !== secret.trim() || /^(change[_ -]?me|your[_ -]|example|replace[_ -])/i.test(secret)) {
    throw new Error('Set JWT_SECRET to a unique random value of at least 32 bytes.');
  }
}
