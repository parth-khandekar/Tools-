export const CATEGORY_SLUGS = [
  'pdf-tools',
  'image-tools',
  'text-tools',
  'developer-tools',
  'calculators',
] as const;

export const TOOL_SLUGS = [
  'image-to-pdf',
  'merge-pdf',
  'split-pdf',
  'rotate-pdf',
  'pdf-to-image',
  'pdf-compressor',
  'image-compressor',
  'image-resizer',
  'image-converter',
  'image-cropper',
  'word-counter',
  'json-formatter',
  'qr-code-generator',
  'percentage-calculator',
] as const;

export type ToolSlug = (typeof TOOL_SLUGS)[number];
