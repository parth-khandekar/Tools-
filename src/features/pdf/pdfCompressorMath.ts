import { PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef } from 'pdf-lib';

export type ReductionUnit = 'KB' | 'MB';
export type CompressionPresetId = 'high-quality' | 'balanced' | 'maximum-compression' | 'custom';
export type TargetDpiOption = 'original' | 200 | 150 | 120 | 96 | 72;
export type PdfDocumentCategory = 'text-only' | 'scanned' | 'image-heavy' | 'mixed';
export type CompressionOutcomeStatus =
  | 'target-met'
  | 'partial-reduction'
  | 'cannot-reduce-further';

export interface QualityLevelDescriptor {
  level: number;
  label: string;
  guidance: string;
}

export const QUALITY_LEVELS: readonly QualityLevelDescriptor[] = [
  { level: 100, label: 'Preserve maximum quality', guidance: 'Minimal visual change; largest output among quality settings.' },
  { level: 90, label: 'Excellent quality', guidance: 'Nearly indistinguishable from original photos and crisp graphics.' },
  { level: 80, label: 'High quality', guidance: 'Sharp text edges and clean photos with solid size savings.' },
  { level: 70, label: 'Good balanced quality', guidance: 'Balanced visual clarity and noticeable file-size reduction.' },
  { level: 60, label: 'Medium quality', guidance: 'Minor compression artifacts may appear on detailed textures.' },
  { level: 50, label: 'Noticeable quality compromise', guidance: 'Visible softening around fine details and photo gradients.' },
  { level: 40, label: 'Strong compression', guidance: 'Significant detail reduction for substantially smaller image payloads.' },
  { level: 30, label: 'Very strong compression', guidance: 'Blocky artifacts likely on photos and scanned handwriting.' },
  { level: 20, label: 'Very low quality', guidance: 'Heavy loss of sharpness; suitable only for rough reference copies.' },
  { level: 10, label: 'Maximum quality compromise', guidance: 'Extreme degradation of image clarity and readability.' },
] as const;

export const REDUCTION_PERCENT_OPTIONS = [10, 20, 30, 40, 50, 60, 70, 80, 90] as const;
export const DPI_OPTIONS: readonly TargetDpiOption[] = ['original', 200, 150, 120, 96, 72] as const;

export interface PdfCompressionSettings {
  reductionPercent: number;
  targetUnit: ReductionUnit;
  quality: number;
  compressEmbeddedImages: boolean;
  targetDpi: TargetDpiOption;
  removeMetadata: boolean;
  optimizeEmbeddedImages: boolean;
  preservePageDimensions: boolean;
  preserveTextAndVectors: boolean;
  allowRasterizeFallback: boolean;
}

export interface PdfPresetDefinition {
  id: Exclude<CompressionPresetId, 'custom'>;
  name: string;
  summary: string;
  settings: Pick<
    PdfCompressionSettings,
    | 'reductionPercent'
    | 'quality'
    | 'targetDpi'
    | 'compressEmbeddedImages'
    | 'optimizeEmbeddedImages'
    | 'removeMetadata'
    | 'preservePageDimensions'
    | 'preserveTextAndVectors'
    | 'allowRasterizeFallback'
  >;
}

export const COMPRESSION_PRESETS: readonly PdfPresetDefinition[] = [
  {
    id: 'high-quality',
    name: 'High Quality',
    summary: 'Prioritize visual sharpness with moderate file-size reduction.',
    settings: {
      reductionPercent: 25,
      quality: 90,
      targetDpi: 200,
      compressEmbeddedImages: true,
      optimizeEmbeddedImages: true,
      removeMetadata: false,
      preservePageDimensions: true,
      preserveTextAndVectors: true,
      allowRasterizeFallback: false,
    },
  },
  {
    id: 'balanced',
    name: 'Balanced',
    summary: 'Balance clear readability with strong, everyday size savings.',
    settings: {
      reductionPercent: 50,
      quality: 75,
      targetDpi: 150,
      compressEmbeddedImages: true,
      optimizeEmbeddedImages: true,
      removeMetadata: true,
      preservePageDimensions: true,
      preserveTextAndVectors: true,
      allowRasterizeFallback: false,
    },
  },
  {
    id: 'maximum-compression',
    name: 'Maximum Compression',
    summary: 'Prioritize the smallest PDF size and accept greater image compromise.',
    settings: {
      reductionPercent: 75,
      quality: 45,
      targetDpi: 96,
      compressEmbeddedImages: true,
      optimizeEmbeddedImages: true,
      removeMetadata: true,
      preservePageDimensions: true,
      preserveTextAndVectors: true,
      allowRasterizeFallback: false,
    },
  },
] as const;

export const DEFAULT_COMPRESSION_SETTINGS: PdfCompressionSettings = {
  ...COMPRESSION_PRESETS[1].settings,
  targetUnit: 'MB',
};

export interface PdfAnalysisSummary {
  filename: string;
  originalBytes: number;
  pageCount: number;
  imageCount: number;
  totalImageBytes: number;
  uncompressedStreamBytes: number;
  textCharCount: number;
  hasMetadata: boolean;
  documentCategory: PdfDocumentCategory;
  compressibleNote: string;
}

export interface AdaptivePassConfig {
  passNumber: number;
  label: string;
  dpiCap: number | null;
  jpegQuality: number;
  recompressImages: boolean;
  flattenPagesIfAllowed: boolean;
}

export interface PdfCompressionResult {
  blob: Blob;
  filename: string;
  originalBytes: number;
  compressedBytes: number;
  targetBytes: number;
  requestedReductionPercent: number;
  actualReductionPercent: number;
  bytesSaved: number;
  qualityUsed: number;
  passesExecuted: number;
  imagesRecompressed: number;
  imagesSkippedLarger: number;
  streamsDeflated: number;
  metadataRemoved: boolean;
  textAndVectorsPreserved: boolean;
  status: CompressionOutcomeStatus;
  explanation: string;
}

export function clampQuality(value: number): number {
  if (!Number.isFinite(value)) return 70;
  return Math.min(100, Math.max(10, Math.round(value)));
}

export function clampReductionPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.min(99, Math.max(1, Math.round(value * 10) / 10));
}

export function getQualityDescriptor(quality: number): QualityLevelDescriptor {
  const clamped = clampQuality(quality);
  const roundedTier = Math.min(100, Math.max(10, Math.round(clamped / 10) * 10));
  return (
    QUALITY_LEVELS.find((q) => q.level === roundedTier) ??
    QUALITY_LEVELS[QUALITY_LEVELS.length - 1]
  );
}

export function unitToBytes(unit: ReductionUnit): number {
  return unit === 'MB' ? 1024 * 1024 : 1024;
}

export function defaultUnitForBytes(bytes: number): ReductionUnit {
  return bytes >= 1024 * 1024 ? 'MB' : 'KB';
}

export function percentToTargetBytes(originalBytes: number, reductionPercent: number): number {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 0;
  const pct = clampReductionPercent(reductionPercent);
  return Math.max(1, Math.round(originalBytes * (1 - pct / 100)));
}

export function targetBytesToPercent(originalBytes: number, targetBytes: number): number {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 50;
  if (!Number.isFinite(targetBytes) || targetBytes <= 0) return 99;
  const clampedTarget = Math.min(originalBytes * 0.99, Math.max(originalBytes * 0.01, targetBytes));
  const rawPct = ((originalBytes - clampedTarget) / originalBytes) * 100;
  return clampReductionPercent(rawPct);
}

export function formatBytesInUnit(bytes: number, unit: ReductionUnit): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0';
  const val = bytes / unitToBytes(unit);
  if (val >= 100) return String(Math.round(val));
  if (val >= 10) return Number(val.toFixed(1)).toString();
  return Number(val.toFixed(2)).toString();
}

export function parseUnitValueToBytes(value: number, unit: ReductionUnit): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * unitToBytes(unit));
}

export function detectMatchingPreset(
  settings: PdfCompressionSettings,
): CompressionPresetId {
  for (const preset of COMPRESSION_PRESETS) {
    const p = preset.settings;
    if (
      Math.abs(settings.reductionPercent - p.reductionPercent) < 0.01 &&
      settings.quality === p.quality &&
      settings.targetDpi === p.targetDpi &&
      settings.compressEmbeddedImages === p.compressEmbeddedImages &&
      settings.optimizeEmbeddedImages === p.optimizeEmbeddedImages &&
      settings.removeMetadata === p.removeMetadata &&
      settings.preservePageDimensions === p.preservePageDimensions &&
      settings.preserveTextAndVectors === p.preserveTextAndVectors &&
      settings.allowRasterizeFallback === p.allowRasterizeFallback
    ) {
      return preset.id;
    }
  }
  return 'custom';
}

export function classifyPdfDocument(params: {
  pageCount: number;
  imageCount: number;
  totalImageBytes: number;
  originalBytes: number;
  textCharCount: number;
}): { category: PdfDocumentCategory; note: string } {
  const { pageCount, imageCount, totalImageBytes, originalBytes, textCharCount } = params;
  const safePages = Math.max(1, pageCount);
  const charsPerPage = textCharCount / safePages;
  const imageRatio = originalBytes > 0 ? totalImageBytes / originalBytes : 0;

  if (imageCount === 0) {
    return {
      category: 'text-only',
      note: 'Text and vector document with no embedded raster images. Size reduction relies on stream deflation, object compression, and metadata cleanup, so large size cuts may be limited.',
    };
  }

  if (charsPerPage < 35 && imageCount >= safePages * 0.7) {
    return {
      category: 'scanned',
      note: 'Scanned or image-per-page PDF detected. Recompressing embedded page scans and adjusting DPI will yield substantial size reductions.',
    };
  }

  if (imageRatio >= 0.45 || imageCount >= safePages * 2) {
    return {
      category: 'image-heavy',
      note: 'Image-heavy PDF detected. Selectable text and vector graphics can be preserved while embedded photos are recompressed.',
    };
  }

  return {
    category: 'mixed',
    note: 'Mixed text and embedded graphics detected. Embedded images can be recompressed while keeping selectable text and links intact.',
  };
}

export function computeAdaptivePassPlan(
  settings: PdfCompressionSettings,
  analysis: Pick<PdfAnalysisSummary, 'documentCategory' | 'imageCount' | 'originalBytes'>,
): AdaptivePassConfig[] {
  const userQuality = clampQuality(settings.quality) / 100;
  const initialDpi = settings.targetDpi === 'original' ? null : settings.targetDpi;
  const hasImages = analysis.imageCount > 0 && settings.compressEmbeddedImages;

  const passes: AdaptivePassConfig[] = [
    {
      passNumber: 1,
      label: hasImages
        ? 'Pass 1: Recompressing embedded images and optimizing PDF streams...'
        : 'Pass 1: Deflating uncompressed streams and optimizing PDF structure...',
      dpiCap: initialDpi,
      jpegQuality: userQuality,
      recompressImages: hasImages,
      flattenPagesIfAllowed: false,
    },
  ];

  // Never lower JPEG quality below the user's explicit slider selection.
  // When target reduction is ambitious and adaptive image optimization is enabled,
  // secondary passes may progressively refine image DPI caps instead.
  if (hasImages && settings.optimizeEmbeddedImages && settings.reductionPercent >= 35) {
    const pass2Dpi = initialDpi === null ? 150 : Math.min(initialDpi, 120);
    if (initialDpi === null || pass2Dpi < initialDpi) {
      passes.push({
        passNumber: 2,
        label: `Pass 2: Refining image resolution (${pass2Dpi} DPI cap) at ${settings.quality}% quality...`,
        dpiCap: pass2Dpi,
        jpegQuality: userQuality,
        recompressImages: true,
        flattenPagesIfAllowed: false,
      });
    }

    if (settings.reductionPercent >= 65) {
      const pass3Dpi = initialDpi === null ? 96 : Math.min(pass2Dpi, 72);
      if (pass3Dpi < pass2Dpi) {
        passes.push({
          passNumber: passes.length + 1,
          label: `Pass ${passes.length + 1}: Applying compact ${pass3Dpi} DPI image cap to approach target...`,
          dpiCap: pass3Dpi,
          jpegQuality: userQuality,
          recompressImages: true,
          flattenPagesIfAllowed: false,
        });
      }
    }
  }

  // Only consider controlled page flattening if the user explicitly turned OFF
  // preserveTextAndVectors AND opted into allowRasterizeFallback.
  if (
    !settings.preserveTextAndVectors &&
    settings.allowRasterizeFallback &&
    analysis.documentCategory !== 'scanned'
  ) {
    const fallbackDpi = initialDpi !== null ? Math.min(initialDpi, 120) : 120;
    passes.push({
      passNumber: passes.length + 1,
      label: `Optional flattening pass (${fallbackDpi} DPI) because text/vector preservation was turned off...`,
      dpiCap: fallbackDpi,
      jpegQuality: userQuality,
      recompressImages: true,
      flattenPagesIfAllowed: true,
    });
  }

  return passes;
}

export async function deflateBytes(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === 'undefined') {
    throw new Error('Browser CompressionStream API is unavailable.');
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const stream = new Blob([copy]).stream().pipeThrough(new CompressionStream('deflate'));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

export async function inflateBytes(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser DecompressionStream API is unavailable.');
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate'));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function unfilterPngPredictor(
  filtered: Uint8Array,
  width: number,
  height: number,
  components: number,
  bitsPerComponent: number,
): Uint8Array | null {
  if (bitsPerComponent !== 8 || width <= 0 || height <= 0 || components <= 0) {
    return null;
  }
  const bytesPerPixel = components;
  const rowBytes = width * bytesPerPixel;
  const expectedMinLen = height * (rowBytes + 1);
  if (filtered.length < expectedMinLen) {
    return null;
  }

  const out = new Uint8Array(height * rowBytes);
  for (let row = 0; row < height; row += 1) {
    const srcRowStart = row * (rowBytes + 1);
    const dstRowStart = row * rowBytes;
    const filterType = filtered[srcRowStart];

    for (let col = 0; col < rowBytes; col += 1) {
      const rawByte = filtered[srcRowStart + 1 + col];
      const left = col >= bytesPerPixel ? out[dstRowStart + col - bytesPerPixel] : 0;
      const up = row > 0 ? out[dstRowStart - rowBytes + col] : 0;
      const upLeft =
        row > 0 && col >= bytesPerPixel
          ? out[dstRowStart - rowBytes + col - bytesPerPixel]
          : 0;

      let recon = rawByte;
      switch (filterType) {
        case 0:
          recon = rawByte;
          break;
        case 1:
          recon = (rawByte + left) & 0xff;
          break;
        case 2:
          recon = (rawByte + up) & 0xff;
          break;
        case 3:
          recon = (rawByte + Math.floor((left + up) / 2)) & 0xff;
          break;
        case 4:
          recon = (rawByte + paethPredictor(left, up, upLeft)) & 0xff;
          break;
        default:
          return null;
      }
      out[dstRowStart + col] = recon;
    }
  }

  return out;
}

export function getPdfFilterNames(dict: PDFDict): string[] {
  const filter = dict.get(PDFName.of('Filter'));
  if (!filter) return [];
  if (filter instanceof PDFName) {
    return [filter.asString()];
  }
  const asArray = dict.lookupMaybe(PDFName.of('Filter'), PDFName)
    ? null
    : filter;
  if (asArray && 'asArray' in asArray && typeof asArray.asArray === 'function') {
    return (asArray.asArray() as unknown[])
      .filter((item): item is PDFName => item instanceof PDFName)
      .map((item) => item.asString());
  }
  return [];
}

export function inspectPdfObjects(pdfDoc: PDFDocument): {
  imageRefs: Array<{ ref: PDFRef; stream: PDFRawStream }>;
  totalImageBytes: number;
  uncompressedStreamBytes: number;
  hasMetadata: boolean;
} {
  const imageRefs: Array<{ ref: PDFRef; stream: PDFRawStream }> = [];
  let totalImageBytes = 0;
  let uncompressedStreamBytes = 0;

  for (const [ref, obj] of pdfDoc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const subtype = obj.dict.get(PDFName.of('Subtype'));
    const isImage = subtype instanceof PDFName && subtype.asString() === '/Image';
    const rawLen = obj.contents.length;

    if (isImage) {
      imageRefs.push({ ref, stream: obj });
      totalImageBytes += rawLen;
    } else if (!obj.dict.has(PDFName.of('Filter')) && rawLen > 64) {
      uncompressedStreamBytes += rawLen;
    }
  }

  const trailerInfo = pdfDoc.context.trailerInfo.Info;
  const catalog = pdfDoc.catalog;
  const hasMetadata = Boolean(trailerInfo) || catalog.has(PDFName.of('Metadata'));

  return {
    imageRefs,
    totalImageBytes,
    uncompressedStreamBytes,
    hasMetadata,
  };
}

export function stripPdfMetadata(pdfDoc: PDFDocument): boolean {
  let removed = false;

  const infoRef = pdfDoc.context.trailerInfo.Info;
  if (infoRef) {
    if (infoRef instanceof PDFRef) {
      pdfDoc.context.delete(infoRef);
    }
    delete pdfDoc.context.trailerInfo.Info;
    removed = true;
  }

  const metadataVal = pdfDoc.catalog.get(PDFName.of('Metadata'));
  if (metadataVal) {
    if (metadataVal instanceof PDFRef) {
      pdfDoc.context.delete(metadataVal);
    }
    pdfDoc.catalog.delete(PDFName.of('Metadata'));
    removed = true;
  }

  return removed;
}

export async function compressUncompressedPdfStreams(
  pdfDoc: PDFDocument,
): Promise<{ streamsDeflated: number; bytesSaved: number }> {
  let streamsDeflated = 0;
  let bytesSaved = 0;

  for (const [ref, obj] of pdfDoc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    if (obj.dict.has(PDFName.of('Filter'))) continue;

    const subtype = obj.dict.get(PDFName.of('Subtype'));
    const type = obj.dict.get(PDFName.of('Type'));
    const isImage = subtype instanceof PDFName && subtype.asString() === '/Image';
    const isXRef = type instanceof PDFName && type.asString() === '/XRef';
    if (isImage || isXRef) continue;

    const raw = obj.contents;
    if (raw.length < 96) continue;

    try {
      const deflated = await deflateBytes(raw);
      // Include small dict overhead (~30 bytes) when checking real net savings
      if (deflated.length + 32 < raw.length) {
        const nextDict = obj.dict.clone(pdfDoc.context);
        nextDict.set(PDFName.of('Filter'), PDFName.of('FlateDecode'));
        nextDict.set(PDFName.of('Length'), PDFNumber.of(deflated.length));
        nextDict.delete(PDFName.of('DecodeParms'));
        const nextStream = PDFRawStream.of(nextDict, deflated);
        pdfDoc.context.assign(ref, nextStream);
        streamsDeflated += 1;
        bytesSaved += raw.length - deflated.length;
      }
    } catch {
      // Leave original stream untouched if deflation fails
    }
  }

  return { streamsDeflated, bytesSaved };
}
