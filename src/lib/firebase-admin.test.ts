import crypto from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyFirebaseIdToken } from './firebase-admin.ts';

function signTestJwt(
  payload: Record<string, unknown>,
  privateKey: crypto.KeyObject,
  headerOverrides: Record<string, unknown> = {},
): string {
  const header = { alg: 'RS256', typ: 'JWT', kid: 'test-kid-1', ...headerOverrides };
  const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signingInput = `${headerB64}.${payloadB64}`;
  const sig = crypto.sign('RSA-SHA256', Buffer.from(signingInput, 'utf8'), privateKey);
  return `${signingInput}.${sig.toString('base64url')}`;
}

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const publicJwk = publicKey.export({ format: 'jwk' }) as crypto.JsonWebKey & { kid?: string };
publicJwk.kid = 'test-kid-1';

const NOW = 1_800_000_000;
const PROJECT_ID = 'bitify-a36f7';

test('verifyFirebaseIdToken validates authentic RS256 Firebase claims', async () => {
  const token = signTestJwt(
    {
      iss: `https://securetoken.google.com/${PROJECT_ID}`,
      aud: PROJECT_ID,
      sub: 'user-uid-123',
      email: 'user@example.com',
      name: 'Test User',
      iat: NOW - 30,
      auth_time: NOW - 30,
      exp: NOW + 3600,
    },
    privateKey,
  );

  const decoded = await verifyFirebaseIdToken(token, {
    projectId: PROJECT_ID,
    nowSeconds: NOW,
    publicKeysByKid: { 'test-kid-1': publicJwk },
  });

  assert.equal(decoded.uid, 'user-uid-123');
  assert.equal(decoded.email, 'user@example.com');
  assert.equal(decoded.name, 'Test User');
});

test('verifyFirebaseIdToken rejects expired, wrong-audience, and tampered tokens', async () => {
  const expired = signTestJwt(
    {
      iss: `https://securetoken.google.com/${PROJECT_ID}`,
      aud: PROJECT_ID,
      sub: 'user-uid-123',
      iat: NOW - 7200,
      exp: NOW - 10,
    },
    privateKey,
  );

  await assert.rejects(
    verifyFirebaseIdToken(expired, {
      projectId: PROJECT_ID,
      nowSeconds: NOW,
      publicKeysByKid: { 'test-kid-1': publicJwk },
    }),
    /expired/,
  );

  const wrongAud = signTestJwt(
    {
      iss: `https://securetoken.google.com/${PROJECT_ID}`,
      aud: 'other-project',
      sub: 'user-uid-123',
      iat: NOW - 10,
      exp: NOW + 3600,
    },
    privateKey,
  );

  await assert.rejects(
    verifyFirebaseIdToken(wrongAud, {
      projectId: PROJECT_ID,
      nowSeconds: NOW,
      publicKeysByKid: { 'test-kid-1': publicJwk },
    }),
    /audience/,
  );

  const valid = signTestJwt(
    {
      iss: `https://securetoken.google.com/${PROJECT_ID}`,
      aud: PROJECT_ID,
      sub: 'user-uid-123',
      iat: NOW - 10,
      exp: NOW + 3600,
    },
    privateKey,
  );
  const tamperedParts = valid.split('.');
  tamperedParts[1] = Buffer.from(
    JSON.stringify({
      iss: `https://securetoken.google.com/${PROJECT_ID}`,
      aud: PROJECT_ID,
      sub: 'attacker-uid',
      iat: NOW - 10,
      exp: NOW + 3600,
    }),
  ).toString('base64url');

  await assert.rejects(
    verifyFirebaseIdToken(tamperedParts.join('.'), {
      projectId: PROJECT_ID,
      nowSeconds: NOW,
      publicKeysByKid: { 'test-kid-1': publicJwk },
    }),
    /signature/,
  );
});
