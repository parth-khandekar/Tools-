import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import {
  getPdfPageCount,
  imageToPdfBytes,
  mergePdfBytes,
  parsePageRanges,
  rotatePdfBytes,
  splitPdfAllPages,
  splitPdfByRanges,
} from './pdfUtils.ts';

// Minimal valid 1x1 transparent PNG
const ONE_BY_ONE_PNG = Uint8Array.from(
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64',
  ),
);

test('parsePageRanges parses single pages and ranges accurately', () => {
  assert.deepEqual(parsePageRanges('1-3, 5', 6), [0, 1, 2, 4]);
  assert.throws(() => parsePageRanges('0-2', 5), /out of bounds/);
  assert.throws(() => parsePageRanges('4-2', 5), /greater than/);
  assert.throws(() => parsePageRanges('abc', 5), /Invalid page/);
});

test('imageToPdfBytes creates a valid PDF from PNG images', async () => {
  const bytes = await imageToPdfBytes(
    [
      { bytes: ONE_BY_ONE_PNG, mimeType: 'image/png', name: 'a.png' },
      { bytes: ONE_BY_ONE_PNG, mimeType: 'image/png', name: 'b.png' },
    ],
    { pageSize: 'a4', orientation: 'portrait', marginPt: 24 },
  );
  const count = await getPdfPageCount(bytes);
  assert.equal(count, 2);
});

test('mergePdfBytes, splitPdfByRanges, splitPdfAllPages, and rotatePdfBytes preserve structure', async () => {
  const doc1 = await PDFDocument.create();
  doc1.addPage([200, 300]);
  doc1.addPage([200, 300]);
  const bytes1 = await doc1.save();

  const doc2 = await PDFDocument.create();
  doc2.addPage([200, 300]);
  const bytes2 = await doc2.save();

  const merged = await mergePdfBytes([bytes1, bytes2]);
  assert.equal(await getPdfPageCount(merged), 3);

  const splitRange = await splitPdfByRanges(merged, '2-3');
  assert.equal(splitRange.pageCount, 2);
  assert.equal(await getPdfPageCount(splitRange.bytes), 2);

  const all = await splitPdfAllPages(merged);
  assert.equal(all.length, 3);

  const rotated = await rotatePdfBytes(merged, 90, '1, 3');
  assert.equal(rotated.rotatedCount, 2);
  const loadedRotated = await PDFDocument.load(rotated.bytes);
  assert.equal(loadedRotated.getPage(0).getRotation().angle, 90);
  assert.equal(loadedRotated.getPage(1).getRotation().angle, 0);
  assert.equal(loadedRotated.getPage(2).getRotation().angle, 90);
});
