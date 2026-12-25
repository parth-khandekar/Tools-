import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './passwordAuth.ts';

test('hashPassword and verifyPassword validate matching passwords and reject wrong ones', async () => {
  const hash = await hashPassword('CorrectHorse99!');
  assert.ok(hash.includes(':'));
  assert.equal(await verifyPassword('CorrectHorse99!', hash), true);
  assert.equal(await verifyPassword('wrong-password', hash), false);
  assert.equal(await verifyPassword('CorrectHorse99!', 'malformed'), false);
});

test('signSessionToken and verifySessionToken verify valid tokens and reject tampered or expired ones', () => {
  const token = signSessionToken({
    uid: 'local_123',
    email: 'user@example.com',
    name: 'Alex Rivera',
  });
  const parsed = verifySessionToken(token);
  assert.ok(parsed);
  assert.equal(parsed.uid, 'local_123');
  assert.equal(parsed.email, 'user@example.com');
  assert.equal(parsed.name, 'Alex Rivera');

  const parts = token.split('.');
  const tampered = `${parts[0]}.${parts[1]}.tampered_sig`;
  assert.equal(verifySessionToken(tampered), null);

  const expired = signSessionToken(
    { uid: 'local_123', email: 'user@example.com', name: 'Alex' },
    -1000,
  );
  assert.equal(verifySessionToken(expired), null);
});
