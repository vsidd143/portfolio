import crypto from 'node:crypto';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const MIN_FILL_TIME_MS = 2500; // 2.5s minimum human fill time
const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

// Ephemeral fallback secret for local dev only if CONTACT_TOKEN_SECRET is unset
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return process.env.CONTACT_TOKEN_SECRET || EPHEMERAL_DEV_SECRET;
}

function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

/**
 * Generates a stateless HMAC-SHA256 challenge token containing issued-at timestamp and IP hash.
 */
export function issueChallengeToken(clientIp: string): string {
  const issuedAt = Date.now().toString(36);
  const ipDigest = hashIp(clientIp);
  const payload = `${issuedAt}.${ipDigest}`;
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

/**
 * Verifies the stateless challenge token, checks minimum fill duration and TTL.
 */
export function verifyChallengeToken(
  token: string,
  clientIp: string
): { ok: boolean; reason?: string } {
  if (!token || typeof token !== 'string') {
    return { ok: false, reason: 'Missing verification token.' };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, reason: 'Malformed verification token.' };
  }

  const [issuedAtB36, ipDigest, providedSig] = parts;
  if (!issuedAtB36 || !ipDigest || !providedSig) {
    return { ok: false, reason: 'Incomplete verification token.' };
  }

  const payload = `${issuedAtB36}.${ipDigest}`;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { ok: false, reason: 'Invalid verification signature.' };
  }

  if (ipDigest !== hashIp(clientIp)) {
    return { ok: false, reason: 'Client verification mismatch.' };
  }

  const issuedAt = Number.parseInt(issuedAtB36, 36);
  if (Number.isNaN(issuedAt)) {
    return { ok: false, reason: 'Invalid token timestamp.' };
  }

  const elapsed = Date.now() - issuedAt;
  if (elapsed < MIN_FILL_TIME_MS) {
    return { ok: false, reason: 'Form submitted too quickly.' };
  }
  if (elapsed > TOKEN_TTL_MS) {
    return { ok: false, reason: 'Form session expired. Please refresh and try again.' };
  }

  return { ok: true };
}

// In-memory fallback store (used when Upstash Redis is not configured)
const memoryStore = new Map<string, { count: number; resetAt: number }>();

function checkMemoryRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = memoryStore.get(key);

  if (!entry || now > entry.resetAt) {
    memoryStore.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Production-appropriate rate limiter:
 * - Uses Upstash Redis REST API when UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN are set
 *   (distributed across all serverless instances).
 * - Falls back to in-memory limiting when Redis is not configured.
 */
export async function checkRateLimit(
  clientIp: string
): Promise<{ allowed: boolean; retryAfterSeconds: number; mode: 'redis' | 'memory' }> {
  const key = `contact_rl:${hashIp(clientIp)}`;
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const pipelineRes = await fetch(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', key],
          ['PEXPIRE', key, WINDOW_MS, 'NX'],
          ['PTTL', key],
        ]),
        cache: 'no-store',
      });

      if (pipelineRes.ok) {
        const data = (await pipelineRes.json()) as Array<{ result?: number }>;
        const count = Number(data[0]?.result ?? 1);
        const ttlMs = Number(data[2]?.result ?? WINDOW_MS);

        if (count > MAX_REQUESTS_PER_WINDOW) {
          return {
            allowed: false,
            retryAfterSeconds: Math.max(1, Math.ceil(ttlMs / 1000)),
            mode: 'redis',
          };
        }
        return { allowed: true, retryAfterSeconds: 0, mode: 'redis' };
      }
    } catch {
      // Fall through to memory limiter if Redis is temporarily unreachable
    }
  }

  const fallback = checkMemoryRateLimit(key);
  return { ...fallback, mode: 'memory' };
}
