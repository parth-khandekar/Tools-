import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildIndexNowPayload,
  DEFAULT_INDEXNOW_HOST,
  extractSitemapUrls,
  isValidIndexNowKey,
  submitIndexNow,
  verifyKeyFileLive,
} from './indexnow';

test('isValidIndexNowKey accepts valid keys and rejects invalid ones', () => {
  assert.equal(isValidIndexNowKey('8e90376f22c0d1493a76fe28ab4d46bc'), true);
  assert.equal(isValidIndexNowKey('my-key-1234'), true);
  assert.equal(isValidIndexNowKey('short'), false);
  assert.equal(isValidIndexNowKey('bad_key!'), false);
});

test('extractSitemapUrls parses all live FileRize sitemap URLs cleanly', () => {
  const sitemapPath = path.resolve(process.cwd(), 'public/sitemap.xml');
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const urls = extractSitemapUrls(xml, DEFAULT_INDEXNOW_HOST);

  assert.equal(urls.length, 26);
  assert.equal(urls[0], 'https://www.filerize.online/');
  assert.ok(urls.includes('https://www.filerize.online/tools/merge-pdf'));
  assert.ok(urls.includes('https://www.filerize.online/terms'));
});

test('buildIndexNowPayload constructs valid IndexNow payload and rejects host mismatch', () => {
  const key = '8e90376f22c0d1493a76fe28ab4d46bc';
  const payload = buildIndexNowPayload({
    host: DEFAULT_INDEXNOW_HOST,
    key,
    urlList: [
      'https://www.filerize.online/',
      'https://www.filerize.online/',
      'https://www.filerize.online/tools/pdf-compressor',
    ],
  });

  assert.deepEqual(payload, {
    host: 'www.filerize.online',
    key,
    keyLocation: `https://www.filerize.online/${key}.txt`,
    urlList: [
      'https://www.filerize.online/',
      'https://www.filerize.online/tools/pdf-compressor',
    ],
  });

  assert.throws(() =>
    buildIndexNowPayload({
      host: DEFAULT_INDEXNOW_HOST,
      key,
      urlList: ['https://example.com/'],
    }),
  );
});

test('verifyKeyFileLive detects matching text vs HTML fallback', async () => {
  const key = '8e90376f22c0d1493a76fe28ab4d46bc';
  const okRes = await verifyKeyFileLive(
    `https://www.filerize.online/${key}.txt`,
    key,
    (async () => new Response(`${key}\n`, { status: 200 })) as typeof fetch,
  );
  assert.equal(okRes.verified, true);

  const htmlRes = await verifyKeyFileLive(
    `https://www.filerize.online/${key}.txt`,
    key,
    (async () => new Response('<!doctype html><html></html>', { status: 200 })) as typeof fetch,
  );
  assert.equal(htmlRes.verified, false);
});

test('submitIndexNow handles 200/202 success and error responses cleanly', async () => {
  const payload = buildIndexNowPayload({
    host: DEFAULT_INDEXNOW_HOST,
    key: '8e90376f22c0d1493a76fe28ab4d46bc',
    urlList: ['https://www.filerize.online/'],
  });

  const accepted = await submitIndexNow(
    payload,
    (async () => new Response('', { status: 202 })) as typeof fetch,
  );
  assert.equal(accepted.ok, true);
  assert.equal(accepted.status, 202);
  assert.equal(accepted.submittedCount, 1);

  const rejected = await submitIndexNow(
    payload,
    (async () => new Response('Forbidden', { status: 403 })) as typeof fetch,
  );
  assert.equal(rejected.ok, false);
  assert.equal(rejected.status, 403);
});
