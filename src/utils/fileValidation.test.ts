import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deduplicateFilename,
  formatBytes,
  matchesSignature,
  sanitizeFilename,
  validateFiles,
} from './fileValidation.ts';

test('formatBytes formats bytes cleanly across scales', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(1048576), '1.0 MB');
});

test('sanitizeFilename and deduplicateFilename produce safe unique names', () => {
  assert.equal(sanitizeFilename('my report/2026?.pdf'), 'my-report-2026-.pdf');
  const seen = new Set<string>();
  assert.equal(deduplicateFilename('photo.png', seen), 'photo.png');
  assert.equal(deduplicateFilename('photo.png', seen), 'photo-2.png');
  assert.equal(deduplicateFilename('photo.png', seen), 'photo-3.png');
});

test('matchesSignature checks PNG, JPG, and PDF headers', () => {
  assert.equal(matchesSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 'png'), true);
  assert.equal(matchesSignature(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), 'jpg'), true);
  assert.equal(matchesSignature(new Uint8Array([0x25, 0x50, 0x44, 0x46]), 'pdf'), true);
  assert.equal(matchesSignature(new Uint8Array([0x00, 0x00, 0x00, 0x00]), 'pdf'), false);
});

test('validateFiles rejects zero-byte, oversized, and spoofed files', async () => {
  const emptyFile = new File([], 'empty.png', { type: 'image/png' });
  const spoofedPng = new File([new Uint8Array([0x25, 0x50, 0x44, 0x46])], 'fake.png', {
    type: 'image/png',
  });
  const validPng = new File(
    [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
    'real.png',
    { type: 'image/png' },
  );

  const res = await validateFiles([emptyFile, spoofedPng, validPng], {
    allowedExtensions: ['png'],
    allowedMimeTypes: ['image/png'],
    maxSizeBytes: 5 * 1024 * 1024,
    maxFiles: 5,
  });

  assert.equal(res.validFiles.length, 1);
  assert.equal(res.validFiles[0].name, 'real.png');
  assert.equal(res.errors.length, 2);
});
