import { createHash, timingSafeEqual } from 'node:crypto';

const getHash = (text: string) => createHash('sha256').update(text).digest();

/**
 * Whether a value from a request is the secret. Always false when no secret is set. The hashes have the same length and
 * take the same time to compare, so the answer gives nothing away about the secret.
 */
const isSecret = (value: unknown, secret?: string): boolean =>
  Boolean(secret) && typeof value === 'string' && timingSafeEqual(getHash(value), getHash(String(secret)));

export default isSecret;
