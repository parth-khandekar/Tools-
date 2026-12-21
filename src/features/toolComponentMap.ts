import React, { lazy } from 'react';
import type { ToolSlug } from '../config/toolSlugs.ts';

export const TOOL_COMPONENTS: Record<ToolSlug, React.LazyExoticComponent<React.ComponentType>> = {
  'image-to-pdf': lazy(() => import('./pdf/ImageToPdfTool.tsx')),
  'merge-pdf': lazy(() => import('./pdf/MergePdfTool.tsx')),
  'split-pdf': lazy(() => import('./pdf/SplitPdfTool.tsx')),
  'rotate-pdf': lazy(() => import('./pdf/RotatePdfTool.tsx')),
  'pdf-to-image': lazy(() => import('./pdf/PdfToImageTool.tsx')),
  'pdf-compressor': lazy(() => import('./pdf/PdfCompressorTool.tsx')),
  'image-compressor': lazy(() => import('./image/ImageCompressorTool.tsx')),
  'image-resizer': lazy(() => import('./image/ImageResizerTool.tsx')),
  'image-converter': lazy(() => import('./image/ImageConverterTool.tsx')),
  'image-cropper': lazy(() => import('./image/ImageCropperTool.tsx')),
  'word-counter': lazy(() => import('./text/WordCounterTool.tsx')),
  'json-formatter': lazy(() => import('./developer/JsonFormatterTool.tsx')),
  'qr-code-generator': lazy(() => import('./developer/QrCodeGeneratorTool.tsx')),
  'percentage-calculator': lazy(() => import('./calculators/PercentageCalculatorTool.tsx')),
};
