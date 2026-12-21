import { PDFDocument, degrees } from 'pdf-lib';

export type PdfPageSizeOption = 'a4' | 'letter' | 'fit';
export type PdfOrientationOption = 'portrait' | 'landscape';

export interface ImageInputItem {
  bytes: Uint8Array;
  mimeType: string;
  name: string;
}

export interface ImageToPdfOptions {
  pageSize: PdfPageSizeOption;
  orientation: PdfOrientationOption;
  marginPt: number;
}

const PAGE_DIMENSIONS: Record<'a4' | 'letter', [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

export function parsePageRanges(rangeInput: string, totalPages: number): number[] {
  if (!Number.isInteger(totalPages) || totalPages <= 0) {
    throw new Error('The PDF has no pages.');
  }
  const trimmed = rangeInput.trim();
  if (!trimmed) {
    throw new Error('Enter at least one page number or range (for example: 1-3, 5).');
  }

  const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) {
    throw new Error('Enter at least one valid page number or range.');
  }

  const indices: number[] = [];
  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const pageNum = Number(part);
      if (pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Page ${pageNum} is out of range (document has ${totalPages} pages).`);
      }
      indices.push(pageNum - 1);
    } else if (/^\d+\s*-\s*\d+$/.test(part)) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        throw new Error(
          `Range "${part}" is out of bounds (document has ${totalPages} pages).`,
        );
      }
      if (start > end) {
        throw new Error(`Range "${part}" has a start page greater than its end page.`);
      }
      for (let p = start; p <= end; p += 1) {
        indices.push(p - 1);
      }
    } else {
      throw new Error(`Invalid page specification "${part}". Use numbers or ranges like 1-3, 5.`);
    }
  }

  return indices;
}

export async function getPdfPageCount(pdfBytes: Uint8Array): Promise<number> {
  const doc = await PDFDocument.load(pdfBytes);
  return doc.getPageCount();
}

export async function imageToPdfBytes(
  images: ImageInputItem[],
  options: ImageToPdfOptions,
): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error('Select at least one PNG or JPG image.');
  }

  const pdfDoc = await PDFDocument.create();

  for (const img of images) {
    const isPng = img.mimeType === 'image/png' || img.name.toLowerCase().endsWith('.png');
    const embedded = isPng ? await pdfDoc.embedPng(img.bytes) : await pdfDoc.embedJpg(img.bytes);
    const { width: imgW, height: imgH } = embedded.scale(1);

    if (options.pageSize === 'fit') {
      const margin = Math.max(0, options.marginPt);
      const page = pdfDoc.addPage([imgW + margin * 2, imgH + margin * 2]);
      page.drawImage(embedded, {
        x: margin,
        y: margin,
        width: imgW,
        height: imgH,
      });
      continue;
    }

    const [baseW, baseH] = PAGE_DIMENSIONS[options.pageSize];
    const [pageW, pageH] =
      options.orientation === 'landscape' ? [baseH, baseW] : [baseW, baseH];

    const page = pdfDoc.addPage([pageW, pageH]);
    const margin = Math.min(Math.max(0, options.marginPt), Math.min(pageW, pageH) / 4);
    const availW = pageW - margin * 2;
    const availH = pageH - margin * 2;

    const scale = Math.min(availW / imgW, availH / imgH, 1);
    const drawW = imgW * scale;
    const drawH = imgH * scale;

    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  return pdfDoc.save();
}

export async function mergePdfBytes(pdfInputs: Uint8Array[]): Promise<Uint8Array> {
  if (pdfInputs.length < 2) {
    throw new Error('Select at least two PDF files to merge.');
  }

  const merged = await PDFDocument.create();
  for (const bytes of pdfInputs) {
    const src = await PDFDocument.load(bytes);
    const copied = await merged.copyPages(src, src.getPageIndices());
    for (const page of copied) {
      merged.addPage(page);
    }
  }
  return merged.save();
}

export async function splitPdfByRanges(
  pdfBytes: Uint8Array,
  rangeInput: string,
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(pdfBytes);
  const indices = parsePageRanges(rangeInput, src.getPageCount());
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  for (const page of copied) {
    out.addPage(page);
  }
  return {
    bytes: await out.save(),
    pageCount: indices.length,
  };
}

export async function splitPdfAllPages(
  pdfBytes: Uint8Array,
): Promise<Array<{ pageNumber: number; bytes: Uint8Array }>> {
  const src = await PDFDocument.load(pdfBytes);
  const total = src.getPageCount();
  const results: Array<{ pageNumber: number; bytes: Uint8Array }> = [];

  for (let i = 0; i < total; i += 1) {
    const single = await PDFDocument.create();
    const [copied] = await single.copyPages(src, [i]);
    single.addPage(copied);
    results.push({
      pageNumber: i + 1,
      bytes: await single.save(),
    });
  }

  return results;
}

export async function rotatePdfBytes(
  pdfBytes: Uint8Array,
  angle: 90 | 180 | 270,
  rangeInput?: string,
): Promise<{ bytes: Uint8Array; rotatedCount: number }> {
  const doc = await PDFDocument.load(pdfBytes);
  const total = doc.getPageCount();
  const targetIndices =
    rangeInput && rangeInput.trim().length > 0
      ? Array.from(new Set(parsePageRanges(rangeInput, total)))
      : doc.getPageIndices();

  for (const idx of targetIndices) {
    const page = doc.getPage(idx);
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
  }

  return {
    bytes: await doc.save(),
    rotatedCount: targetIndices.length,
  };
}
