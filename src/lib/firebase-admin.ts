import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { BITIFY_PUBLIC_FIREBASE_CONFIG } from '../config/firebasePublicConfig.js';

const FIREBASE_JWK_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const MAX_CLOCK_SKEW_SECONDS = 60;
const FALLBACK_JWK_TTL_MS = 300_000;
const MIN_JWK_REFRESH_INTERVAL_MS = 30_000;

interface GoogleJwk extends crypto.JsonWebKey {
  kid?: string;
  alg?: string;
  use?: string;
}

export interface DecodedFirebaseIdToken {
  uid: string;
  sub: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
  auth_time?: number;
  email?: string;
  name?: string;
  picture?: string;
  [key: string]: unknown;
}

interface JwkCacheState {
  keysByKid: Map<string, GoogleJwk>;
  expiresAtMs: number;
  fetchedAtMs: number;
}

let jwkCache: JwkCacheState | null = null;

function resolveProjectId(): string | undefined {
  const fromEnv =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim();
  if (fromEnv) return fromEnv;

  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
        projectId?: unknown;
      };
      if (typeof raw.projectId === 'string' && raw.projectId.trim()) {
        return raw.projectId.trim();
      }
    }
  } catch {
    // Ignore missing or unreadable local config in serverless deployments
  }

  return BITIFY_PUBLIC_FIREBASE_CONFIG.projectId;
}

export const firebaseProjectId = resolveProjectId();

function parseMaxAgeMs(cacheControl: string | null): number {
  if (!cacheControl) return FALLBACK_JWK_TTL_MS;
  const match = /max-age=(\d+)/i.exec(cacheControl);
  if (!match) return FALLBACK_JWK_TTL_MS;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return FALLBACK_JWK_TTL_MS;
  return seconds * 1000;
}

async function fetchGoogleJwks(fetchImpl: typeof fetch): Promise<JwkCacheState> {
  const res = await fetchImpl(FIREBASE_JWK_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public keys (${res.status})`);
  }
  const body = (await res.json()) as { keys?: GoogleJwk[] };
  if (!Array.isArray(body.keys)) {
    throw new Error('Invalid Firebase JWK response');
  }
  const keysByKid = new Map<string, GoogleJwk>();
  for (const key of body.keys) {
    if (key && typeof key.kid === 'string' && key.kid) {
      keysByKid.set(key.kid, key);
    }
  }
  const nowMs = Date.now();
  const ttlMs = parseMaxAgeMs(res.headers.get('cache-control'));
  return {
    keysByKid,
    fetchedAtMs: nowMs,
    expiresAtMs: nowMs + ttlMs,
  };
}

async function getJwkForKid(
  kid: string,
  fetchImpl: typeof fetch,
): Promise<GoogleJwk | undefined> {
  const nowMs = Date.now();
  if (!jwkCache || nowMs >= jwkCache.expiresAtMs) {
    jwkCache = await fetchGoogleJwks(fetchImpl);
  }
  const found = jwkCache.keysByKid.get(kid);
  if (found) return found;

  if (nowMs - jwkCache.fetchedAtMs >= MIN_JWK_REFRESH_INTERVAL_MS) {
    jwkCache = await fetchGoogleJwks(fetchImpl);
    return jwkCache.keysByKid.get(kid);
  }
  return undefined;
}

export function resetJwkCacheForTests() {
  jwkCache = null;
}

export interface VerifyFirebaseTokenOptions {
  projectId?: string;
  nowSeconds?: number;
  fetchImpl?: typeof fetch;
  publicKeysByKid?: Record<string, GoogleJwk>;
}

export async function verifyFirebaseIdToken(
  idToken: string,
  options: VerifyFirebaseTokenOptions = {},
): Promise<DecodedFirebaseIdToken> {
  const projectId = options.projectId ?? firebaseProjectId;
  if (!projectId) {
    throw new Error('Firebase project ID is not configured');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new Error('Malformed Firebase ID token');
  }
  const [headerB64, payloadB64, sigB64] = parts;

  let header: { alg?: unknown; kid?: unknown; typ?: unknown };
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
      alg?: unknown;
      kid?: unknown;
      typ?: unknown;
    };
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as Record<
      string,
      unknown
    >;
  } catch {
    throw new Error('Invalid Firebase ID token encoding');
  }

  if (header.alg !== 'RS256') {
    throw new Error('Unsupported Firebase ID token algorithm');
  }
  if (typeof header.kid !== 'string' || !header.kid) {
    throw new Error('Missing Firebase ID token key ID');
  }

  const jwk = options.publicKeysByKid
    ? options.publicKeysByKid[header.kid]
    : await getJwkForKid(header.kid, options.fetchImpl ?? fetch);

  if (!jwk || jwk.kty !== 'RSA') {
    throw new Error('Firebase public signing key not found');
  }

  const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const signatureValid = crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${headerB64}.${payloadB64}`, 'utf8'),
    publicKey,
    Buffer.from(sigB64, 'base64url'),
  );
  if (!signatureValid) {
    throw new Error('Invalid Firebase ID token signature');
  }

  const nowSeconds = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  const exp = payload.exp;
  const iat = payload.iat;
  const authTime = payload.auth_time;
  const aud = payload.aud;
  const iss = payload.iss;
  const sub = payload.sub;

  if (typeof exp !== 'number' || !Number.isFinite(exp) || exp <= nowSeconds) {
    throw new Error('Firebase ID token has expired');
  }
  if (
    typeof iat !== 'number' ||
    !Number.isFinite(iat) ||
    iat > nowSeconds + MAX_CLOCK_SKEW_SECONDS
  ) {
    throw new Error('Firebase ID token issued-at time is invalid');
  }
  if (
    authTime !== undefined &&
    (typeof authTime !== 'number' ||
      !Number.isFinite(authTime) ||
      authTime > nowSeconds + MAX_CLOCK_SKEW_SECONDS)
  ) {
    throw new Error('Firebase ID token auth_time is invalid');
  }
  if (aud !== projectId) {
    throw new Error('Firebase ID token audience mismatch');
  }
  if (iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Firebase ID token issuer mismatch');
  }
  if (typeof sub !== 'string' || sub.length === 0 || sub.length > 128) {
    throw new Error('Firebase ID token subject is invalid');
  }

  return {
    ...payload,
    uid: sub,
    sub,
    aud,
    iss,
    exp,
    iat,
    ...(typeof authTime === 'number' ? { auth_time: authTime } : {}),
    ...(typeof payload.email === 'string' ? { email: payload.email } : {}),
    ...(typeof payload.name === 'string' ? { name: payload.name } : {}),
    ...(typeof payload.picture === 'string' ? { picture: payload.picture } : {}),
  };
}

export const adminAuth = {
  verifyIdToken: (idToken: string) => verifyFirebaseIdToken(idToken),
};
