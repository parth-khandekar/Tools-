import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBasePath, stripBasePath, withBasePath } from './routerUtils.ts';

test('normalizeBasePath normalizes root and repository subpaths', () => {
  assert.equal(normalizeBasePath('/'), '/');
  assert.equal(normalizeBasePath(''), '/');
  assert.equal(normalizeBasePath('/toolspace'), '/toolspace/');
  assert.equal(normalizeBasePath('toolspace/'), '/toolspace/');
});

test('stripBasePath extracts app routes cleanly under GitHub Pages subpaths', () => {
  assert.equal(stripBasePath('/tools/pdf-compressor', '/'), '/tools/pdf-compressor');
  assert.equal(stripBasePath('/toolspace', '/toolspace/'), '/');
  assert.equal(stripBasePath('/toolspace/', '/toolspace/'), '/');
  assert.equal(
    stripBasePath('/toolspace/tools/pdf-compressor', '/toolspace/'),
    '/tools/pdf-compressor',
  );
  assert.equal(stripBasePath('/toolspace/index.html', '/toolspace/'), '/index.html');
});

test('withBasePath builds valid browser URLs for root and subpath deployments', () => {
  assert.equal(withBasePath('/', '/'), '/');
  assert.equal(withBasePath('/tools/pdf-compressor', '/'), '/tools/pdf-compressor');
  assert.equal(withBasePath('/', '/toolspace/'), '/toolspace/');
  assert.equal(
    withBasePath('/tools/pdf-compressor', '/toolspace/'),
    '/toolspace/tools/pdf-compressor',
  );
});
