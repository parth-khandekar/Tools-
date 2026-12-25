import crypto from 'node:crypto';

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 64;
const DEFAULT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

declare global {
  var _toolspaceSessionSecret: Buffer | undefined;
}

function getSessionSecret(): Buffer {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  if (!globalThis._toolspaceSessionSecret) {
    globalThis._toolspaceSessionSecret = crypto.randomBytes(32);
  }
  return globalThis._toolspaceSessionSecret;
}

function deriveScrypt(password: string, saltHex: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(
      password,
      saltHex,
      KEY_LEN,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P },
      (err, derived) => {
        if (err) reject(err);
        else resolve(derived);
      },
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const saltHex = crypto.randomBytes(16).toString('hex');
  const derived = await deriveScrypt(password, saltHex);
  return `${saltHex}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [saltHex, expectedHex] = parts;
  if (!saltHex || !expectedHex || !/^[0-9a-f]+$/i.test(expectedHex)) return false;

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const derivedBuf = await deriveScrypt(password, saltHex);
  if (derivedBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export interface SessionTokenPayload {
  uid: string;
  email: string;
  name: string;
  iat: number;
  exp: number;
}

export function signSessionToken(
  user: { uid: string; email: string; name: string },
  ttlMs = DEFAULT_SESSION_TTL_MS,
): string {
  const now = Date.now();
  const headerB64 = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'TSAUTH' })).toString('base64url');
  const payload: SessionTokenPayload = {
    uid: user.uid,
    email: user.email,
    name: user.name,
    iat: now,
    exp: now + ttlMs,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signingInput = `${headerB64}.${payloadB64}`;
  const sigB64 = crypto
    .createHmac('sha256', getSessionSecret())
    .update(signingInput)
    .digest('base64url');
  return `${signingInput}.${sigB64}`;
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  try {
    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
      alg?: string;
      typ?: string;
    };
    if (header.alg !== 'HS256' || header.typ !== 'TSAUTH') return null;

    const signingInput = `${headerB64}.${payloadB64}`;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(signingInput)
      .digest();
    const actualSig = Buffer.from(sigB64, 'base64url');
    if (actualSig.length !== expectedSig.length) return null;
    if (!crypto.timingSafeEqual(actualSig, expectedSig)) return null;

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (
      typeof payload.uid !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.exp !== 'number' ||
      payload.exp <= Date.now()
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
