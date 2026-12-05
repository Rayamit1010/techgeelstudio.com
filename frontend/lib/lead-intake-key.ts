type Attempt = { signature: string; key: string };
type AttemptRef = { current: Attempt | null };

/** Same form contents reuse the same receipt lookup key, even after a network error. */
export function leadSubmissionKey(ref: AttemptRef, payload: unknown): string {
  const signature = JSON.stringify(payload);
  if (ref.current?.signature === signature) return ref.current.key;
  const key = globalThis.crypto.randomUUID();
  ref.current = { signature, key };
  return key;
}
