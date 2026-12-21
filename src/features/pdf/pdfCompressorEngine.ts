import {
  PDFArray,
  PDFBool,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
} from 'pdf-lib';
import {
  type AdaptivePassConfig,
  type PdfAnalysisSummary,
  type PdfCompressionResult,
  type PdfCompressionSettings,
  classifyPdfDocument,
  compressUncompressedPdfStreams,
  computeAdaptivePassPlan,
  getPdfFilterNames,
  inflateBytes,
  inspectPdfObjects,
  percentToTargetBytes,
  stripPdfMetadata,
  unfilterPngPredictor,
} from './pdfCompressorMath.ts';

interface DecodedPdfJsImage {
  width: number;
  height: number;
  kind?: number;
  data?: Uint8ClampedArray | Uint8Array;
  bitmap?: ImageBitmap;
}

interface PdfJsModule {
  getDocument: (params: { data: Uint8Array }) => {
    promise: Promise<PdfJsDocumentProxy>;
  };
  OPS: {
    paintImageXObject: number;
    paintImageXObjectRepeat?: number;
  };
  GlobalWorkerOptions: {
    workerSrc: string;
  };
}

interface PdfJsDocumentProxy {
  numPages: number;
  getPage: (pageNum: number) => Promise<PdfJsPageProxy>;
  destroy: () => Promise<void>;
}

interface PdfJsPageProxy {
  getTextContent: () => Promise<{ items: Array<{ str?: string }> }>;
  getOperatorList: () => Promise<{ fnArray: number[]; argsArray: unknown[][] }>;
  getViewport: (opts: { scale: number }) => { width: number; height: number };
  render: (params: {
    canvasContext: CanvasRenderingContext2D;
    viewport: { width: number; height: number };
    canvas: HTMLCanvasElement;
  }) => { promise: Promise<void> };
  objs: {
    get: (name: string, cb: (obj: unknown) => void) => void;
    has?: (name: string) => boolean;
  };
  cleanup?: () => void;
}

let cachedPdfJs: PdfJsModule | null = null;

async function loadPdfJs(): Promise<PdfJsModule> {
  if (cachedPdfJs) return cachedPdfJs;
  const [pdfjsLib, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
  cachedPdfJs = pdfjsLib as unknown as PdfJsModule;
  return cachedPdfJs;
}

function hasPdfSignature(bytes: Uint8Array): boolean {
  const limit = Math.min(bytes.length, 1024);
  for (let i = 0; i <= limit - 5; i += 1) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

function classifyPdfLoadError(err: unknown): Error {
  const name = err instanceof Error ? err.name : '';
  const msg = err instanceof Error ? err.message : String(err);
  const lower = `${name} ${msg}`.toLowerCase();

  if (lower.includes('password') || lower.includes('encrypted')) {
    return new Error(
      'This PDF is encrypted or password-protected. Please unlock the PDF first before compressing it.',
    );
  }
  if (
    lower.includes('invalidpdf') ||
    lower.includes('header') ||
    lower.includes('corrupt') ||
    lower.includes("'pages'") ||
    lower.includes('catalog') ||
    lower.includes('xref')
  ) {
    return new Error(
      'This file appears to be corrupted or is not a valid PDF document.',
    );
  }
  return new Error(
    'Could not read this PDF document. It may be damaged or use an unsupported PDF structure.',
  );
}

export async function analyzePdfFile(file: File): Promise<PdfAnalysisSummary> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (!hasPdfSignature(bytes)) {
    throw new Error('This file does not contain a valid PDF header and cannot be processed.');
  }

  let pdfDoc: PDFDocument;
  let pageCount = 0;
  let imageRefs: ReturnType<typeof inspectPdfObjects>['imageRefs'];
  let totalImageBytes = 0;
  let uncompressedStreamBytes = 0;
  let hasMetadata = false;

  try {
    pdfDoc = await PDFDocument.load(bytes, { updateMetadata: false });
    pageCount = pdfDoc.getPageCount();
    const inspected = inspectPdfObjects(pdfDoc);
    imageRefs = inspected.imageRefs;
    totalImageBytes = inspected.totalImageBytes;
    uncompressedStreamBytes = inspected.uncompressedStreamBytes;
    hasMetadata = inspected.hasMetadata;
  } catch (err) {
    throw classifyPdfLoadError(err);
  }

  if (pageCount === 0) {
    throw new Error('This PDF contains 0 pages and cannot be compressed.');
  }

  let textCharCount = 0;
  let pdfJsDoc: PdfJsDocumentProxy | null = null;
  try {
    const pdfjsLib = await loadPdfJs();
    pdfJsDoc = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
    const sampleCount = Math.min(pdfJsDoc.numPages, 20);
    for (let i = 1; i <= sampleCount; i += 1) {
      const page = await pdfJsDoc.getPage(i);
      const text = await page.getTextContent();
      for (const item of text.items) {
        if (item.str) textCharCount += item.str.trim().length;
      }
    }
    if (pdfJsDoc.numPages > sampleCount && sampleCount > 0) {
      textCharCount = Math.round((textCharCount / sampleCount) * pdfJsDoc.numPages);
    }
  } catch (err) {
    const mapped = classifyPdfLoadError(err);
    if (mapped.message.includes('encrypted') || mapped.message.includes('corrupted')) {
      throw mapped;
    }
  } finally {
    if (pdfJsDoc && typeof pdfJsDoc.destroy === 'function') {
      await Promise.resolve(pdfJsDoc.destroy()).catch(() => undefined);
    }
  }

  const { category, note } = classifyPdfDocument({
    pageCount,
    imageCount: imageRefs.length,
    totalImageBytes,
    originalBytes: bytes.length,
    textCharCount,
  });

  return {
    filename: file.name,
    originalBytes: bytes.length,
    pageCount,
    imageCount: imageRefs.length,
    totalImageBytes,
    uncompressedStreamBytes,
    textCharCount,
    hasMetadata,
    documentCategory: category,
    compressibleNote: note,
  };
}

function collectSMaskRefs(pdfDoc: PDFDocument): Set<string> {
  const sMaskRefs = new Set<string>();
  for (const [, obj] of pdfDoc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const smask = obj.dict.get(PDFName.of('SMask'));
    if (smask instanceof PDFRef) {
      sMaskRefs.add(smask.toString());
    }
    const mask = obj.dict.get(PDFName.of('Mask'));
    if (mask instanceof PDFRef) {
      sMaskRefs.add(mask.toString());
    }
  }
  return sMaskRefs;
}

function collectImageMaxPageDimensions(
  pdfDoc: PDFDocument,
): Map<string, { widthPt: number; heightPt: number }> {
  const dims = new Map<string, { widthPt: number; heightPt: number }>();

  for (const page of pdfDoc.getPages()) {
    const size = page.getSize();
    const resources = page.node.Resources();
    if (!resources) continue;
    const xObjectEntry = resources.get(PDFName.of('XObject'));
    const xObjectDict =
      xObjectEntry instanceof PDFRef
        ? pdfDoc.context.lookupMaybe(xObjectEntry, PDFDict)
        : xObjectEntry instanceof PDFDict
          ? xObjectEntry
          : undefined;
    if (!xObjectDict) continue;

    for (const [, value] of xObjectDict.entries()) {
      if (!(value instanceof PDFRef)) continue;
      const key = value.toString();
      const prev = dims.get(key);
      if (!prev || size.width * size.height > prev.widthPt * prev.heightPt) {
        dims.set(key, { widthPt: size.width, heightPt: size.height });
      }
    }
  }

  return dims;
}

function resolveColorComponents(pdfDoc: PDFDocument, dict: PDFDict): number | null {
  const cs = dict.get(PDFName.of('ColorSpace'));
  const resolvedCs = cs instanceof PDFRef ? pdfDoc.context.lookup(cs) : cs;

  if (resolvedCs instanceof PDFName) {
    const name = resolvedCs.asString();
    if (name === '/DeviceRGB') return 3;
    if (name === '/DeviceGray') return 1;
    return null;
  }

  if (resolvedCs instanceof PDFArray && resolvedCs.size() >= 2) {
    const first = resolvedCs.get(0);
    if (first instanceof PDFName && first.asString() === '/ICCBased') {
      const profileRef = resolvedCs.get(1);
      const looked =
        profileRef instanceof PDFRef ? pdfDoc.context.lookup(profileRef) : profileRef;
      const profile = looked instanceof PDFRawStream ? looked : undefined;
      const nObj = profile?.dict.get(PDFName.of('N'));
      if (nObj instanceof PDFNumber) {
        const n = nObj.asNumber();
        if (n === 1 || n === 3) return n;
      }
    }
  }

  return null;
}

async function decodeDirectFlateOrRawToCanvas(
  pdfDoc: PDFDocument,
  stream: PDFRawStream,
  filters: string[],
  width: number,
  height: number,
): Promise<HTMLCanvasElement | null> {
  if (filters.length > 1) return null;
  if (filters.length === 1 && filters[0] !== '/FlateDecode') return null;

  const bpcObj = stream.dict.get(PDFName.of('BitsPerComponent'));
  const bpc = bpcObj instanceof PDFNumber ? bpcObj.asNumber() : 8;
  if (bpc !== 8) return null;

  const components = resolveColorComponents(pdfDoc, stream.dict);
  if (components !== 1 && components !== 3) return null;

  const rawBytes =
    filters[0] === '/FlateDecode' ? await inflateBytes(stream.contents) : stream.contents;

  let pixelBytes = rawBytes;
  const dpObj = stream.dict.get(PDFName.of('DecodeParms'));
  const dpDict =
    dpObj instanceof PDFRef
      ? pdfDoc.context.lookupMaybe(dpObj, PDFDict)
      : dpObj instanceof PDFDict
        ? dpObj
        : undefined;

  if (dpDict) {
    const predObj = dpDict.get(PDFName.of('Predictor'));
    const predictor = predObj instanceof PDFNumber ? predObj.asNumber() : 1;
    if (predictor >= 10 && predictor <= 15) {
      const unfiltered = unfilterPngPredictor(rawBytes, width, height, components, bpc);
      if (!unfiltered) return null;
      pixelBytes = unfiltered;
    } else if (predictor > 1) {
      return null;
    }
  }

  const expectedLen = width * height * components;
  if (pixelBytes.length < expectedLen) return null;

  const rgba = new Uint8ClampedArray(width * height * 4);
  if (components === 3) {
    for (let src = 0, dst = 0; dst < rgba.length; src += 3, dst += 4) {
      rgba[dst] = pixelBytes[src];
      rgba[dst + 1] = pixelBytes[src + 1];
      rgba[dst + 2] = pixelBytes[src + 2];
      rgba[dst + 3] = 255;
    }
  } else {
    for (let src = 0, dst = 0; dst < rgba.length; src += 1, dst += 4) {
      const v = pixelBytes[src];
      rgba[dst] = v;
      rgba[dst + 1] = v;
      rgba[dst + 2] = v;
      rgba[dst + 3] = 255;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.putImageData(new ImageData(rgba, width, height), 0, 0);
  return canvas;
}

async function extractPdfJsDecodedImages(
  bytes: Uint8Array,
): Promise<Map<string, DecodedPdfJsImage>> {
  const result = new Map<string, DecodedPdfJsImage>();
  let pdfJsDoc: PdfJsDocumentProxy | null = null;
  try {
    const pdfjsLib = await loadPdfJs();
    pdfJsDoc = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;

    for (let pageNum = 1; pageNum <= pdfJsDoc.numPages; pageNum += 1) {
      const page = await pdfJsDoc.getPage(pageNum);
      const ops = await page.getOperatorList();
      const seenNames = new Set<string>();

      for (let i = 0; i < ops.fnArray.length; i += 1) {
        const fn = ops.fnArray[i];
        if (
          fn === pdfjsLib.OPS.paintImageXObject ||
          (pdfjsLib.OPS.paintImageXObjectRepeat &&
            fn === pdfjsLib.OPS.paintImageXObjectRepeat)
        ) {
          const arg = ops.argsArray[i]?.[0];
          if (typeof arg === 'string' && !seenNames.has(arg)) {
            seenNames.add(arg);
          }
        }
      }

      for (const imgName of seenNames) {
        const decoded = await new Promise<Record<string, unknown> | null>((resolve) => {
          let settled = false;
          const timer = window.setTimeout(() => {
            if (!settled) {
              settled = true;
              resolve(null);
            }
          }, 1500);
          try {
            page.objs.get(imgName, (obj) => {
              if (!settled) {
                settled = true;
                window.clearTimeout(timer);
                resolve((obj as Record<string, unknown>) || null);
              }
            });
          } catch {
            if (!settled) {
              settled = true;
              window.clearTimeout(timer);
              resolve(null);
            }
          }
        });

        if (decoded && typeof decoded.ref === 'string') {
          const width = Number(decoded.width) || 0;
          const height = Number(decoded.height) || 0;
          if (width > 0 && height > 0) {
            result.set(decoded.ref, {
              width,
              height,
              kind: typeof decoded.kind === 'number' ? decoded.kind : undefined,
              data: decoded.data as Uint8ClampedArray | Uint8Array | undefined,
              bitmap: decoded.bitmap as ImageBitmap | undefined,
            });
          }
        }
      }
      page.cleanup?.();
    }
  } catch {
    // Fallback map stays best-effort
  } finally {
    if (pdfJsDoc && typeof pdfJsDoc.destroy === 'function') {
      await Promise.resolve(pdfJsDoc.destroy()).catch(() => undefined);
    }
  }
  return result;
}

function pdfJsDecodedToCanvas(decoded: DecodedPdfJsImage): HTMLCanvasElement | null {
  const { width, height, data, bitmap } = decoded;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  if (bitmap) {
    ctx.drawImage(bitmap, 0, 0, width, height);
    return canvas;
  }

  if (!data) return null;
  const totalPixels = width * height;
  const rgba = new Uint8ClampedArray(totalPixels * 4);

  if (data.length === totalPixels * 4) {
    rgba.set(data);
  } else if (data.length === totalPixels * 3) {
    for (let src = 0, dst = 0; dst < rgba.length; src += 3, dst += 4) {
      rgba[dst] = data[src];
      rgba[dst + 1] = data[src + 1];
      rgba[dst + 2] = data[src + 2];
      rgba[dst + 3] = 255;
    }
  } else if (data.length === totalPixels) {
    for (let src = 0, dst = 0; dst < rgba.length; src += 1, dst += 4) {
      const v = data[src];
      rgba[dst] = v;
      rgba[dst + 1] = v;
      rgba[dst + 2] = v;
      rgba[dst + 3] = 255;
    }
  } else {
    return null;
  }

  ctx.putImageData(new ImageData(rgba, width, height), 0, 0);
  return canvas;
}

async function encodeCanvasToJpeg(
  source: HTMLCanvasElement | ImageBitmap,
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
  targetHeight: number,
  jpegQuality: number,
): Promise<Uint8Array | null> {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, srcWidth, srcHeight, 0, 0, targetWidth, targetHeight);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/jpeg', jpegQuality);
  });
  if (!blob) return null;
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

function computeTargetDimensions(
  srcW: number,
  srcH: number,
  dpiCap: number | null,
  pageDims?: { widthPt: number; heightPt: number },
): { targetW: number; targetH: number } {
  if (dpiCap === null) {
    return { targetW: srcW, targetH: srcH };
  }

  const pageW = pageDims?.widthPt ?? 612;
  const pageH = pageDims?.heightPt ?? 792;
  const maxPxW = Math.max(64, Math.round((pageW / 72) * dpiCap));
  const maxPxH = Math.max(64, Math.round((pageH / 72) * dpiCap));

  const scale = Math.min(1, maxPxW / srcW, maxPxH / srcH);
  if (scale >= 0.96) {
    return { targetW: srcW, targetH: srcH };
  }

  return {
    targetW: Math.max(32, Math.round(srcW * scale)),
    targetH: Math.max(32, Math.round(srcH * scale)),
  };
}

async function runSingleCompressionPass(params: {
  originalBytes: Uint8Array;
  pass: AdaptivePassConfig;
  settings: PdfCompressionSettings;
  pdfJsImageCache: Map<string, DecodedPdfJsImage> | null;
  onProgress?: (message: string, ratio: number) => void;
}): Promise<{
  bytes: Uint8Array;
  imagesRecompressed: number;
  imagesSkippedLarger: number;
  streamsDeflated: number;
  metadataRemoved: boolean;
  textAndVectorsPreserved: boolean;
  pdfJsImageCache: Map<string, DecodedPdfJsImage> | null;
}> {
  const { originalBytes, pass, settings, onProgress } = params;
  let { pdfJsImageCache } = params;

  if (pass.flattenPagesIfAllowed) {
    return runControlledFlattenPass(originalBytes, pass, settings, onProgress);
  }

  const pdfDoc = await PDFDocument.load(originalBytes, { updateMetadata: false });
  const metadataRemoved = settings.removeMetadata ? stripPdfMetadata(pdfDoc) : false;

  const { imageRefs } = inspectPdfObjects(pdfDoc);
  const sMaskRefs = collectSMaskRefs(pdfDoc);
  const imagePageDims = collectImageMaxPageDimensions(pdfDoc);

  let imagesRecompressed = 0;
  let imagesSkippedLarger = 0;

  if (pass.recompressImages && imageRefs.length > 0) {
    for (let idx = 0; idx < imageRefs.length; idx += 1) {
      const { ref, stream } = imageRefs[idx];
      if (sMaskRefs.has(ref.toString())) {
        continue;
      }

      const isImageMask = stream.dict.get(PDFName.of('ImageMask')) === PDFBool.True;
      if (isImageMask) continue;

      const wObj = stream.dict.get(PDFName.of('Width'));
      const hObj = stream.dict.get(PDFName.of('Height'));
      const srcW = wObj instanceof PDFNumber ? wObj.asNumber() : 0;
      const srcH = hObj instanceof PDFNumber ? hObj.asNumber() : 0;
      if (srcW < 16 || srcH < 16) continue;

      onProgress?.(
        `${pass.label} (image ${idx + 1} of ${imageRefs.length})`,
        0.15 + ((idx + 1) / imageRefs.length) * 0.65,
      );

      const hasTransparencyMask =
        stream.dict.has(PDFName.of('SMask')) || stream.dict.has(PDFName.of('Mask'));
      const filters = getPdfFilterNames(stream.dict);
      const { targetW, targetH } = hasTransparencyMask
        ? { targetW: srcW, targetH: srcH }
        : computeTargetDimensions(
            srcW,
            srcH,
            pass.dpiCap,
            imagePageDims.get(ref.toString()),
          );

      let encodedJpeg: Uint8Array | null = null;
      let bitmapToClose: ImageBitmap | null = null;

      try {
        if (filters.length === 1 && filters[0] === '/DCTDecode') {
          const jpegCopy = new Uint8Array(stream.contents.length);
          jpegCopy.set(stream.contents);
          const blob = new Blob([jpegCopy], { type: 'image/jpeg' });
          bitmapToClose = await createImageBitmap(blob);
          encodedJpeg = await encodeCanvasToJpeg(
            bitmapToClose,
            bitmapToClose.width,
            bitmapToClose.height,
            targetW,
            targetH,
            pass.jpegQuality,
          );
        } else {
          const directCanvas = await decodeDirectFlateOrRawToCanvas(
            pdfDoc,
            stream,
            filters,
            srcW,
            srcH,
          );
          if (directCanvas) {
            encodedJpeg = await encodeCanvasToJpeg(
              directCanvas,
              srcW,
              srcH,
              targetW,
              targetH,
              pass.jpegQuality,
            );
          } else {
            if (!pdfJsImageCache) {
              pdfJsImageCache = await extractPdfJsDecodedImages(originalBytes);
            }
            const refKey = `${ref.objectNumber}R`;
            const decoded = pdfJsImageCache.get(refKey);
            if (decoded) {
              const fallbackCanvas = pdfJsDecodedToCanvas(decoded);
              if (fallbackCanvas) {
                encodedJpeg = await encodeCanvasToJpeg(
                  fallbackCanvas,
                  decoded.width,
                  decoded.height,
                  targetW,
                  targetH,
                  pass.jpegQuality,
                );
              }
            }
          }
        }
      } catch {
        encodedJpeg = null;
      } finally {
        bitmapToClose?.close();
      }

      if (!encodedJpeg) continue;

      if (encodedJpeg.length < stream.contents.length) {
        const nextDict = stream.dict.clone(pdfDoc.context);
        nextDict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
        nextDict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
        nextDict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
        nextDict.set(PDFName.of('Width'), PDFNumber.of(targetW));
        nextDict.set(PDFName.of('Height'), PDFNumber.of(targetH));
        nextDict.set(PDFName.of('Length'), PDFNumber.of(encodedJpeg.length));
        nextDict.delete(PDFName.of('DecodeParms'));
        nextDict.delete(PDFName.of('Decode'));

        const replacement = PDFRawStream.of(nextDict, encodedJpeg);
        pdfDoc.context.assign(ref, replacement);
        imagesRecompressed += 1;
      } else {
        imagesSkippedLarger += 1;
      }
    }
  }

  onProgress?.('Optimizing internal PDF streams and object structure...', 0.88);
  const { streamsDeflated } = await compressUncompressedPdfStreams(pdfDoc);
  const savedBytes = await pdfDoc.save({
    useObjectStreams: true,
  });

  return {
    bytes: savedBytes,
    imagesRecompressed,
    imagesSkippedLarger,
    streamsDeflated,
    metadataRemoved,
    textAndVectorsPreserved: true,
    pdfJsImageCache,
  };
}

async function runControlledFlattenPass(
  originalBytes: Uint8Array,
  pass: AdaptivePassConfig,
  settings: PdfCompressionSettings,
  onProgress?: (message: string, ratio: number) => void,
): Promise<{
  bytes: Uint8Array;
  imagesRecompressed: number;
  imagesSkippedLarger: number;
  streamsDeflated: number;
  metadataRemoved: boolean;
  textAndVectorsPreserved: boolean;
  pdfJsImageCache: Map<string, DecodedPdfJsImage> | null;
}> {
  const pdfjsLib = await loadPdfJs();
  const pdfJsDoc = await pdfjsLib.getDocument({ data: originalBytes.slice(0) }).promise;
  try {
    const outDoc = await PDFDocument.create({
      updateMetadata: !settings.removeMetadata,
    });
    const dpi = pass.dpiCap ?? 120;
    const renderScale = dpi / 72;

    for (let p = 1; p <= pdfJsDoc.numPages; p += 1) {
      onProgress?.(
        `Flattening page ${p} of ${pdfJsDoc.numPages} (${dpi} DPI)...`,
        0.2 + (p / pdfJsDoc.numPages) * 0.7,
      );
      const page = await pdfJsDoc.getPage(p);
      const baseViewport = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: renderScale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas rendering context unavailable.');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;

      const jpgBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to encode flattened page.'))),
          'image/jpeg',
          pass.jpegQuality,
        );
      });
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
      const embedded = await outDoc.embedJpg(jpgBytes);

      const pageW = settings.preservePageDimensions ? baseViewport.width : canvas.width;
      const pageH = settings.preservePageDimensions ? baseViewport.height : canvas.height;
      const outPage = outDoc.addPage([pageW, pageH]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: pageW,
        height: pageH,
      });
      page.cleanup?.();
    }

    const bytes = await outDoc.save({
      useObjectStreams: true,
    });

    return {
      bytes,
      imagesRecompressed: pdfJsDoc.numPages,
      imagesSkippedLarger: 0,
      streamsDeflated: 0,
      metadataRemoved: settings.removeMetadata,
      textAndVectorsPreserved: false,
      pdfJsImageCache: null,
    };
  } finally {
    if (typeof pdfJsDoc.destroy === 'function') {
      await Promise.resolve(pdfJsDoc.destroy()).catch(() => undefined);
    }
  }
}

export async function compressPdfFile(
  file: File,
  settings: PdfCompressionSettings,
  analysis: PdfAnalysisSummary,
  onProgress?: (message: string, ratio: number) => void,
): Promise<PdfCompressionResult> {
  const originalBytes = new Uint8Array(await file.arrayBuffer());
  const targetBytes = percentToTargetBytes(originalBytes.length, settings.reductionPercent);
  const passPlan = computeAdaptivePassPlan(settings, analysis);

  let pdfJsImageCache: Map<string, DecodedPdfJsImage> | null = null;
  let bestPass: {
    bytes: Uint8Array;
    imagesRecompressed: number;
    imagesSkippedLarger: number;
    streamsDeflated: number;
    metadataRemoved: boolean;
    textAndVectorsPreserved: boolean;
  } | null = null;
  let passesExecuted = 0;

  for (const pass of passPlan) {
    passesExecuted += 1;
    onProgress?.(pass.label, 0.1);

    const candidate = await runSingleCompressionPass({
      originalBytes,
      pass,
      settings,
      pdfJsImageCache,
      onProgress,
    });
    pdfJsImageCache = candidate.pdfJsImageCache;

    if (!bestPass || candidate.bytes.length < bestPass.bytes.length) {
      bestPass = {
        bytes: candidate.bytes,
        imagesRecompressed: candidate.imagesRecompressed,
        imagesSkippedLarger: candidate.imagesSkippedLarger,
        streamsDeflated: candidate.streamsDeflated,
        metadataRemoved: candidate.metadataRemoved,
        textAndVectorsPreserved: candidate.textAndVectorsPreserved,
      };
    }

    if (bestPass.bytes.length <= targetBytes) {
      break;
    }
  }

  const finalCandidate = bestPass!;
  const noReductionPossible =
    finalCandidate.bytes.length >= originalBytes.length && !finalCandidate.metadataRemoved;

  const outputBytes = noReductionPossible ? originalBytes : finalCandidate.bytes;
  const compressedBytes = outputBytes.length;
  const bytesSaved = originalBytes.length - compressedBytes;
  const actualReductionPercent =
    originalBytes.length > 0 ? (bytesSaved / originalBytes.length) * 100 : 0;

  let status: PdfCompressionResult['status'];
  let explanation: string;

  if (compressedBytes <= targetBytes) {
    status = 'target-met';
    explanation = `Target reached: reduced from ${analysis.pageCount} page${analysis.pageCount === 1 ? '' : 's'} by ${actualReductionPercent.toFixed(1)}% while honoring your ${settings.quality}% quality setting.`;
  } else if (compressedBytes < originalBytes.length) {
    status = 'partial-reduction';
    if (analysis.documentCategory === 'text-only') {
      explanation = `Reduced by ${actualReductionPercent.toFixed(1)}%, which is the furthest safe reduction without embedded photos to recompress while keeping selectable text and vector graphics intact.`;
    } else if (!settings.compressEmbeddedImages) {
      explanation = `Reduced by ${actualReductionPercent.toFixed(1)}%. Embedded image compression is disabled in Advanced Settings, which limits further size reduction.`;
    } else {
      explanation = `Reduced by ${actualReductionPercent.toFixed(1)}%, stopping before target (${settings.reductionPercent}%) so image quality never drops below your ${settings.quality}% setting${settings.preserveTextAndVectors ? ' and selectable text/vectors remain preserved' : ''}.`;
    }
  } else {
    status = 'cannot-reduce-further';
    explanation =
      analysis.imageCount === 0
        ? 'This PDF is already tightly compressed and contains no embedded raster images to recompress without rasterizing text.'
        : 'This PDF is already optimized at or below the size achievable under your chosen quality and preservation settings.';
  }

  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  const outCopy = new Uint8Array(outputBytes.length);
  outCopy.set(outputBytes);
  const blob = new Blob([outCopy], { type: 'application/pdf' });

  onProgress?.('Compression complete.', 1);

  return {
    blob,
    filename: `${baseName}-compressed.pdf`,
    originalBytes: originalBytes.length,
    compressedBytes,
    targetBytes,
    requestedReductionPercent: settings.reductionPercent,
    actualReductionPercent,
    bytesSaved,
    qualityUsed: settings.quality,
    passesExecuted,
    imagesRecompressed: noReductionPossible ? 0 : finalCandidate.imagesRecompressed,
    imagesSkippedLarger: finalCandidate.imagesSkippedLarger,
    streamsDeflated: noReductionPossible ? 0 : finalCandidate.streamsDeflated,
    metadataRemoved: finalCandidate.metadataRemoved,
    textAndVectorsPreserved: finalCandidate.textAndVectorsPreserved,
    status,
    explanation,
  };
}
