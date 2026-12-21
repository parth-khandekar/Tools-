import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, PDFName, StandardFonts, rgb } from 'pdf-lib';
import {
  DEFAULT_COMPRESSION_SETTINGS,
  QUALITY_LEVELS,
  classifyPdfDocument,
  compressUncompressedPdfStreams,
  computeAdaptivePassPlan,
  deflateBytes,
  detectMatchingPreset,
  formatBytesInUnit,
  getQualityDescriptor,
  inflateBytes,
  inspectPdfObjects,
  parseUnitValueToBytes,
  percentToTargetBytes,
  stripPdfMetadata,
  targetBytesToPercent,
  unfilterPngPredictor,
} from './pdfCompressorMath.ts';

test('percentage and target output size stay synchronized (20 MB -> 5 MB = 75%)', () => {
  const twentyMb = 20 * 1024 * 1024;
  const fiveMb = 5 * 1024 * 1024;

  assert.equal(targetBytesToPercent(twentyMb, fiveMb), 75);
  assert.equal(percentToTargetBytes(twentyMb, 75), fiveMb);
  assert.equal(formatBytesInUnit(fiveMb, 'MB'), '5');
  assert.equal(parseUnitValueToBytes(5, 'MB'), fiveMb);
  assert.equal(parseUnitValueToBytes(500, 'KB'), 500 * 1024);
});

test('quality slider descriptors match exact specification labels', () => {
  const expected: Array<[number, string]> = [
    [100, 'Preserve maximum quality'],
    [90, 'Excellent quality'],
    [80, 'High quality'],
    [70, 'Good balanced quality'],
    [60, 'Medium quality'],
    [50, 'Noticeable quality compromise'],
    [40, 'Strong compression'],
    [30, 'Very strong compression'],
    [20, 'Very low quality'],
    [10, 'Maximum quality compromise'],
  ];

  assert.equal(QUALITY_LEVELS.length, expected.length);
  for (const [level, label] of expected) {
    assert.equal(getQualityDescriptor(level).label, label);
  }
  assert.equal(getQualityDescriptor(150).label, 'Preserve maximum quality');
  assert.equal(getQualityDescriptor(2).label, 'Maximum quality compromise');
});

test('preset detection distinguishes presets from custom overrides', () => {
  assert.equal(detectMatchingPreset(DEFAULT_COMPRESSION_SETTINGS), 'balanced');
  assert.equal(
    detectMatchingPreset({
      ...DEFAULT_COMPRESSION_SETTINGS,
      quality: 65,
    }),
    'custom',
  );
});

test('adaptive pass plan never lowers JPEG quality below user selection', () => {
  const plan = computeAdaptivePassPlan(
    {
      ...DEFAULT_COMPRESSION_SETTINGS,
      reductionPercent: 80,
      quality: 85,
      targetDpi: 'original',
      optimizeEmbeddedImages: true,
    },
    {
      documentCategory: 'image-heavy',
      imageCount: 4,
      originalBytes: 8_000_000,
    },
  );

  assert.ok(plan.length >= 2);
  for (const pass of plan) {
    assert.ok(pass.jpegQuality >= 0.85, 'JPEG quality must not drop below user setting');
    assert.equal(pass.flattenPagesIfAllowed, false);
  }
});

test('deflateBytes and inflateBytes round-trip and shrink repetitive stream data', async () => {
  const repetitive = new TextEncoder().encode('BT /F1 12 Tf 72 720 Td (Hello PDF) Tj ET\n'.repeat(60));
  const compressed = await deflateBytes(repetitive);
  assert.ok(compressed.length < repetitive.length * 0.25);

  const restored = await inflateBytes(compressed);
  assert.deepEqual(restored, repetitive);
});

test('unfilterPngPredictor reconstructs filtered RGB scanlines accurately', () => {
  // 2x2 RGB image, 3 bytes/px, rowBytes = 6.
  // Row 0 (filter 0 None): [10, 20, 30, 40, 50, 60]
  // Row 1 (filter 1 Sub):  [15, 25, 35, 10, 10, 10] -> [15, 25, 35, 25, 35, 45]
  const filtered = new Uint8Array([
    0, 10, 20, 30, 40, 50, 60,
    1, 15, 25, 35, 10, 10, 10,
  ]);
  const out = unfilterPngPredictor(filtered, 2, 2, 3, 8);
  assert.ok(out);
  assert.deepEqual(
    Array.from(out),
    [10, 20, 30, 40, 50, 60, 15, 25, 35, 25, 35, 45],
  );
});

test('stripPdfMetadata and compressUncompressedPdfStreams reduce real PDF size and classify correctly', async () => {
  const doc = await PDFDocument.create();
  doc.setTitle('Confidential Financial Packet');
  doc.setAuthor('Finance Team');
  doc.setSubject('Quarterly Review');
  doc.setCreator('Custom Generator');
  const font = await doc.embedFont(StandardFonts.Helvetica);

  for (let i = 0; i < 4; i += 1) {
    const page = doc.addPage([595, 842]);
    for (let line = 0; line < 35; line += 1) {
      page.drawText(`Row ${line + 1}: Selectable vector text for page ${i + 1}`, {
        x: 48,
        y: 780 - line * 18,
        size: 11,
        font,
        color: rgb(0.1, 0.1, 0.1),
      });
    }
  }

  // Embed an uncompressed custom large stream to verify real stream deflation
  const rawStream = doc.context.stream('q 1 0 0 1 0 0 cm Q\n'.repeat(250));
  const rawRef = doc.context.register(rawStream);
  doc.catalog.set(PDFName.of('CustomDiagnostic'), rawRef);

  const baselineBytes = await doc.save({ useObjectStreams: false });
  const inspectedBefore = inspectPdfObjects(doc);
  assert.equal(inspectedBefore.hasMetadata, true);
  assert.ok(inspectedBefore.uncompressedStreamBytes > 2000);

  const classification = classifyPdfDocument({
    pageCount: doc.getPageCount(),
    imageCount: inspectedBefore.imageRefs.length,
    totalImageBytes: inspectedBefore.totalImageBytes,
    originalBytes: baselineBytes.length,
    textCharCount: 4000,
  });
  assert.equal(classification.category, 'text-only');

  const metaRemoved = stripPdfMetadata(doc);
  assert.equal(metaRemoved, true);

  const streamStats = await compressUncompressedPdfStreams(doc);
  assert.ok(streamStats.streamsDeflated >= 1);
  assert.ok(streamStats.bytesSaved > 1500);

  const optimizedBytes = await doc.save({ useObjectStreams: true });
  assert.ok(optimizedBytes.length < baselineBytes.length);

  // Verify optimized PDF reloads cleanly and metadata Info is gone (stripPdfMetadata ran after load/create)
  const docWithoutMeta = await PDFDocument.load(baselineBytes, { updateMetadata: false });
  stripPdfMetadata(docWithoutMeta);
  const cleanBytes = await docWithoutMeta.save({ useObjectStreams: true });
  const reloaded = await PDFDocument.load(cleanBytes, { updateMetadata: false });
  assert.equal(reloaded.getPageCount(), 4);
  assert.equal(inspectPdfObjects(reloaded).hasMetadata, false);
});
