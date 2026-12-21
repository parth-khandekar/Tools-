import type { ToolSlug } from './toolSlugs.ts';

export type ToolCategory = 'pdf' | 'image' | 'text' | 'developer' | 'calculator';

export interface CategoryDefinition {
  id: ToolCategory;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  longDescription: string;
  icon: string;
  seo: {
    title: string;
    description: string;
  };
}

export interface ToolFAQItem {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: ToolSlug;
  name: string;
  category: ToolCategory;
  description: string;
  audience: string;
  keywords: string[];
  icon: string;
  inputFormats: string[];
  outputFormats: string[];
  isAvailable: boolean;
  isFeatured?: boolean;
  processingMode: 'browser';
  seo: {
    title: string;
    description: string;
  };
  howToSteps: string[];
  limitations: string[];
  faqs: ToolFAQItem[];
  relatedTools: ToolSlug[];
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'pdf',
    slug: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF',
    description: 'Create, merge, split, rotate, and render PDF pages directly in your browser.',
    longDescription:
      'Handle everyday document tasks without uploading private files. Combine reports, extract specific page ranges, fix scanned page orientation, or render PDF pages as crisp PNG and JPG images locally.',
    icon: 'FileText',
    seo: {
      title: 'Free Online PDF Tools — Merge, Split, Rotate & Convert | ToolSpace',
      description:
        'Convert images to PDF, merge or split documents, rotate pages, and export PDFs to PNG or JPG locally in your browser.',
    },
  },
  {
    id: 'image',
    slug: 'image-tools',
    name: 'Image Tools',
    shortName: 'Image',
    description: 'Compress, resize, convert, and crop photos with real-time browser previews.',
    longDescription:
      'Optimize photos for web uploads, school portals, and social media. Reduce file sizes, resize exact pixel dimensions, crop to clean aspect ratios, and convert between PNG, JPG, and WebP.',
    icon: 'Image',
    seo: {
      title: 'Free Online Image Tools — Compress, Resize, Crop & Convert | ToolSpace',
      description:
        'Compress photos, resize dimensions, crop aspect ratios, and convert PNG, JPG, and WebP images right in your browser.',
    },
  },
  {
    id: 'text',
    slug: 'text-tools',
    name: 'Text Tools',
    shortName: 'Text',
    description: 'Count words, characters, reading time, and inspect text structure instantly.',
    longDescription:
      'Analyze essays, articles, and copy blocks with instant statistics for word count, character limits, sentences, paragraphs, reading time, and top repeated keywords.',
    icon: 'AlignLeft',
    seo: {
      title: 'Free Online Text Tools — Word & Character Counter | ToolSpace',
      description:
        'Count words, characters, sentences, paragraphs, and estimated reading time in real time without sending your text anywhere.',
    },
  },
  {
    id: 'developer',
    slug: 'developer-tools',
    name: 'Developer Tools',
    shortName: 'Developer',
    description: 'Format and validate JSON payloads and generate customizable QR codes.',
    longDescription:
      'Fast, zero-tracking utilities for developers and makers. Pretty-print or minify JSON with clear syntax error locations, and generate crisp PNG or SVG QR codes with custom error correction.',
    icon: 'Code2',
    seo: {
      title: 'Free Online Developer Tools — JSON Formatter & QR Generator | ToolSpace',
      description:
        'Format and validate JSON data or generate downloadable PNG and SVG QR codes locally in your browser.',
    },
  },
  {
    id: 'calculator',
    slug: 'calculators',
    name: 'Calculators',
    shortName: 'Calculators',
    description: 'Calculate percentages, percentage change, discounts, and tax amounts cleanly.',
    longDescription:
      'Solve everyday math in seconds with transparent formulas for percentage shares, growth or reduction rates, final sale prices after discounts, and tax additions.',
    icon: 'Calculator',
    seo: {
      title: 'Free Online Calculators — Percentage, Discount & Tax | ToolSpace',
      description:
        'Compute percentages, percentage increases or decreases, discounts, and tax amounts accurately in your browser.',
    },
  },
];

export const TOOLS: ToolDefinition[] = [
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    category: 'pdf',
    description: 'Combine JPG and PNG photos into a single cleanly formatted PDF document.',
    audience: 'Students, office teams, and anyone submitting scanned receipts or assignments.',
    keywords: ['jpg to pdf', 'png to pdf', 'photos to pdf', 'convert image pdf', 'scan to pdf'],
    icon: 'FilePlus2',
    inputFormats: ['PNG', 'JPG / JPEG'],
    outputFormats: ['PDF'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'Image to PDF Converter — Free Browser Tool | ToolSpace',
      description:
        'Convert JPG and PNG images into a PDF document locally in your browser. Reorder pages, pick A4 or Letter sizing, and download immediately.',
    },
    howToSteps: [
      'Select or drop one or more PNG or JPG images into the uploader.',
      'Reorder pages with the up and down controls to set your final document sequence.',
      'Choose a page size (A4, US Letter, or Fit to Image), orientation, and margin.',
      'Click Convert to PDF and download your finished document.',
    ],
    limitations: [
      'Supports PNG and JPG/JPEG images up to 25 MB per file and 30 images per batch.',
      'Very large high-resolution batches may take extra memory on older mobile devices.',
    ],
    faqs: [
      {
        question: 'Are my photos uploaded to a server?',
        answer:
          'No. Your images are read in browser memory and assembled into a PDF locally using pdf-lib.',
      },
      {
        question: 'Which page size should I pick?',
        answer:
          'Choose A4 or US Letter for printable documents and assignments, or Fit to Image to preserve exact pixel proportions.',
      },
    ],
    relatedTools: ['merge-pdf', 'image-compressor', 'pdf-to-image'],
  },
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    category: 'pdf',
    description: 'Combine multiple PDF files into one ordered document in seconds.',
    audience: 'Professionals, students, and teams assembling reports or multi-part packets.',
    keywords: ['combine pdf', 'join pdf', 'append pdf', 'merge documents'],
    icon: 'Files',
    inputFormats: ['PDF'],
    outputFormats: ['PDF'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'Merge PDF Files Online — Free & Private | ToolSpace',
      description:
        'Combine multiple PDF files into a single ordered PDF directly in your browser without uploading documents.',
    },
    howToSteps: [
      'Add two or more PDF files from your device.',
      'Arrange the file order using the move up and move down buttons.',
      'Click Merge PDFs to copy all pages sequentially into one document.',
      'Download the merged PDF file.',
    ],
    limitations: [
      'Encrypted or password-protected PDFs must be unlocked before merging.',
      'Recommended maximum total batch size is 50 MB across up to 20 PDF files.',
    ],
    faqs: [
      {
        question: 'Does merging reduce PDF quality?',
        answer:
          'No. Pages are copied directly from each source PDF without re-rasterizing text or vector graphics.',
      },
      {
        question: 'Can I merge PDFs on a phone?',
        answer:
          'Yes. Merging runs locally in modern mobile and desktop browsers as long as the device has enough memory for the batch.',
      },
    ],
    relatedTools: ['split-pdf', 'rotate-pdf', 'image-to-pdf'],
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    category: 'pdf',
    description: 'Extract specific page ranges or split every page into separate PDF files.',
    audience: 'Anyone who needs to pull a chapter, invoice, or single page from a larger PDF.',
    keywords: ['extract pdf pages', 'separate pdf', 'cut pdf', 'page range pdf'],
    icon: 'Scissors',
    inputFormats: ['PDF'],
    outputFormats: ['PDF', 'ZIP (multiple PDFs)'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Split PDF Online — Extract Pages & Ranges | ToolSpace',
      description:
        'Extract custom page ranges into a new PDF or split every page into individual PDFs packaged in a ZIP archive.',
    },
    howToSteps: [
      'Select a PDF document to inspect its total page count.',
      'Choose Extract Page Range (e.g., 1-3, 5) or Split All Pages into Individual PDFs.',
      'Click Split PDF to generate the extracted PDF or ZIP archive.',
      'Download your output immediately.',
    ],
    limitations: [
      'Processes one PDF document at a time up to 50 MB.',
      'Password-protected PDFs cannot be split without removing encryption first.',
    ],
    faqs: [
      {
        question: 'How do I format custom page ranges?',
        answer:
          'Enter comma-separated page numbers or ranges such as 1-3, 5, 8-10. Pages are included in the order you specify.',
      },
      {
        question: 'What format is used when splitting all pages?',
        answer:
          'When splitting every page into its own PDF, ToolSpace packages all individual files into a single convenient ZIP download.',
      },
    ],
    relatedTools: ['merge-pdf', 'rotate-pdf', 'pdf-to-image'],
  },
  {
    slug: 'rotate-pdf',
    name: 'Rotate PDF',
    category: 'pdf',
    description: 'Fix upside-down or sideways PDF pages permanently by 90, 180, or 270 degrees.',
    audience: 'Anyone dealing with sideways scans or landscape pages in portrait documents.',
    keywords: ['turn pdf', 'orientation pdf', 'fix sideways pdf', 'rotate pages'],
    icon: 'RotateCw',
    inputFormats: ['PDF'],
    outputFormats: ['PDF'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Rotate PDF Pages Online — Free Browser Tool | ToolSpace',
      description:
        'Rotate all pages or selected page ranges in a PDF by 90, 180, or 270 degrees directly in your browser.',
    },
    howToSteps: [
      'Upload the PDF document you want to reorient.',
      'Select a rotation angle (90° clockwise, 180°, or 270° / 90° counter-clockwise).',
      'Choose whether to rotate all pages or only specific page numbers.',
      'Click Rotate PDF and save the updated file.',
    ],
    limitations: [
      'Maximum file size of 50 MB per document.',
      'Rotation adjusts page orientation metadata cleanly without altering text quality.',
    ],
    faqs: [
      {
        question: 'Is the rotation saved permanently in the PDF?',
        answer:
          'Yes. The downloaded PDF stores the updated page rotation angle so any PDF viewer opens it in the right orientation.',
      },
      {
        question: 'Can I rotate only one page instead of the whole file?',
        answer:
          'Yes. Switch to Specific Pages and enter page numbers or ranges like 2, 4-5.',
      },
    ],
    relatedTools: ['split-pdf', 'merge-pdf', 'pdf-to-image'],
  },
  {
    slug: 'pdf-to-image',
    name: 'PDF to PNG / JPG',
    category: 'pdf',
    description: 'Render PDF pages into crisp PNG or JPG images with adjustable resolution.',
    audience: 'Designers, presenters, and students turning document pages into shareable images.',
    keywords: ['pdf to png', 'pdf to jpg', 'render pdf', 'export pdf images'],
    icon: 'FileImage',
    inputFormats: ['PDF'],
    outputFormats: ['PNG', 'JPG', 'ZIP'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'PDF to PNG & JPG Converter — Free Online Tool | ToolSpace',
      description:
        'Convert PDF pages to high-resolution PNG or JPG images locally in your browser. Preview every page and download individually or as a ZIP.',
    },
    howToSteps: [
      'Select a PDF file from your device.',
      'Choose output format (PNG or JPG) and render scale (1x, 1.5x, or 2x).',
      'Click Render Pages to convert each page locally.',
      'Download individual page images or grab all pages in one ZIP archive.',
    ],
    limitations: [
      'For smooth browser memory usage, documents are capped at 25 pages per export.',
      '2x scale creates sharper images with larger memory and file size.',
    ],
    faqs: [
      {
        question: 'Should I choose PNG or JPG?',
        answer:
          'Choose PNG for crisp text and diagrams, or JPG for smaller file sizes when pages contain photos.',
      },
      {
        question: 'Can I preview pages before downloading?',
        answer:
          'Yes. Rendered thumbnails appear directly in the results panel with individual download buttons plus a Download All ZIP option.',
      },
    ],
    relatedTools: ['image-to-pdf', 'image-compressor', 'split-pdf'],
  },
  {
    slug: 'pdf-compressor',
    name: 'PDF Compressor',
    category: 'pdf',
    description:
      'Reduce PDF file size in your browser with independent target-size reduction and image quality controls.',
    audience:
      'Students, legal/finance teams, and anyone submitting PDFs under strict portal or email size limits.',
    keywords: [
      'compress pdf',
      'reduce pdf size',
      'shrink pdf',
      'pdf size reducer',
      'optimize pdf',
      'target pdf size',
    ],
    icon: 'Minimize2',
    inputFormats: ['PDF'],
    outputFormats: ['PDF'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'PDF Compressor — Reduce PDF File Size & Control Quality | ToolSpace',
      description:
        'Compress PDF files locally in your browser. Control exact percentage reduction or target KB/MB size independently from image quality while preserving selectable text.',
    },
    howToSteps: [
      'Drop or browse a PDF document to inspect its page count, size, and embedded images.',
      'Choose a preset or set your desired reduction percentage / target KB or MB output size.',
      'Set your acceptable quality compromise level (10 to 100) and expand Advanced Settings if needed.',
      'Click Compress PDF, compare before-and-after byte savings, and download your file.',
    ],
    limitations: [
      'Processes PDFs up to 100 MB directly in browser memory without uploading documents.',
      'Text-only and vector-only PDFs shrink primarily via stream deflation and metadata cleanup; without embedded raster photos, extreme target cuts may not be reachable while preserving selectable text.',
      'Password-protected or encrypted PDFs must be unlocked before compression.',
    ],
    faqs: [
      {
        question: 'Will compressing my PDF erase selectable text or hyperlinks?',
        answer:
          'No. By default, ToolSpace recompresses embedded raster images and internal streams in place while preserving selectable text, fonts, links, and vector graphics.',
      },
      {
        question: 'How do target file size and quality work together?',
        answer:
          'You control both independently. Target size guides multi-pass DPI and stream optimization, while the quality slider sets the minimum visual quality floor so images are never degraded beyond your limit.',
      },
      {
        question: 'Are my PDFs uploaded to a server?',
        answer:
          'No. Document analysis and compression run locally in your browser using pdfjs-dist, pdf-lib, CompressionStream, and the HTML5 Canvas API.',
      },
    ],
    relatedTools: ['merge-pdf', 'split-pdf', 'image-compressor'],
  },
  {
    slug: 'image-compressor',
    name: 'Image Compressor',
    category: 'image',
    description: 'Reduce photo file size while keeping crisp visual quality and clear savings.',
    audience: 'Creators, developers, and students meeting upload size limits.',
    keywords: [
      'reduce photo size',
      'compress jpg',
      'compress png',
      'shrink image',
      'optimize photo',
      'smaller file size',
    ],
    icon: 'Minimize2',
    inputFormats: ['PNG', 'JPG / JPEG', 'WebP'],
    outputFormats: ['JPG', 'PNG', 'WebP'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'Image Compressor — Reduce Photo File Size Online | ToolSpace',
      description:
        'Compress JPG, PNG, and WebP images right in your browser. Compare original and compressed file sizes before downloading.',
    },
    howToSteps: [
      'Drop or choose an image (PNG, JPG, or WebP).',
      'Adjust quality level and optional maximum width/height.',
      'Click Compress Image to process locally and view exact byte savings.',
      'Download the optimized image.',
    ],
    limitations: [
      'Supports images up to 25 MB.',
      'Lossless PNG files with many colors compress much further when output as WebP or JPG.',
    ],
    faqs: [
      {
        question: 'How much smaller will my image get?',
        answer:
          'Typical photographs shrink by 40% to 80% at 75%–85% quality with minimal visible difference.',
      },
      {
        question: 'Does compression strip my image off my device?',
        answer:
          'No. Compression runs inside your browser using browser-image-compression and the HTML5 Canvas API.',
      },
    ],
    relatedTools: ['image-resizer', 'image-converter', 'image-to-pdf'],
  },
  {
    slug: 'image-resizer',
    name: 'Image Resizer',
    category: 'image',
    description: 'Scale images to exact pixel widths and heights with optional aspect ratio lock.',
    audience: 'Social media managers, students, and web builders matching required dimensions.',
    keywords: ['resize photo', 'change image dimensions', 'scale image', 'pixels'],
    icon: 'Maximize2',
    inputFormats: ['PNG', 'JPG / JPEG', 'WebP'],
    outputFormats: ['PNG', 'JPG', 'WebP'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Image Resizer — Change Image Dimensions Online | ToolSpace',
      description:
        'Resize PNG, JPG, and WebP images to exact pixel dimensions or presets with automatic aspect ratio locking.',
    },
    howToSteps: [
      'Upload an image to inspect its original pixel dimensions.',
      'Enter your target width and height, or pick a quick preset.',
      'Keep Lock Aspect Ratio enabled to avoid stretching.',
      'Click Resize Image and download the resized file.',
    ],
    limitations: [
      'Maximum output dimension is 8000 × 8000 pixels to stay within browser canvas limits.',
      'Enlarging a small image substantially cannot add lost detail.',
    ],
    faqs: [
      {
        question: 'What does Lock Aspect Ratio do?',
        answer:
          'When enabled, changing the width automatically calculates the matching height (and vice versa) so your image is never distorted.',
      },
    ],
    relatedTools: ['image-cropper', 'image-compressor', 'image-converter'],
  },
  {
    slug: 'image-converter',
    name: 'Image Converter',
    category: 'image',
    description: 'Convert images cleanly between PNG, JPG, and WebP formats in your browser.',
    audience: 'Anyone needing a specific image format for websites, apps, or forms.',
    keywords: ['png to jpg', 'jpg to png', 'webp converter', 'change image format'],
    icon: 'RefreshCw',
    inputFormats: ['PNG', 'JPG / JPEG', 'WebP', 'GIF'],
    outputFormats: ['PNG', 'JPG', 'WebP'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Image Format Converter — PNG, JPG & WebP | ToolSpace',
      description:
        'Convert images between PNG, JPG, and WebP formats locally in your browser with quality control.',
    },
    howToSteps: [
      'Select the source image file from your device.',
      'Pick your desired output format: PNG, JPG, or WebP.',
      'Adjust quality if converting to JPG or WebP, then click Convert Image.',
      'Download the converted image.',
    ],
    limitations: [
      'Animated GIFs export as a single static frame.',
      'Converting transparent PNGs to JPG fills transparent areas with a solid background color.',
    ],
    faqs: [
      {
        question: 'Which format keeps transparency?',
        answer:
          'Both PNG and WebP preserve alpha transparency. JPG does not support transparency, so ToolSpace lets you pick a background fill color.',
      },
    ],
    relatedTools: ['image-compressor', 'image-resizer', 'image-to-pdf'],
  },
  {
    slug: 'image-cropper',
    name: 'Image Cropper',
    category: 'image',
    description: 'Crop photos visually with freeform bounds or preset aspect ratios like 1:1 and 16:9.',
    audience: 'Creators preparing profile avatars, thumbnails, and clean product shots.',
    keywords: ['crop photo', 'trim image', 'aspect ratio crop', 'square crop'],
    icon: 'Crop',
    inputFormats: ['PNG', 'JPG / JPEG', 'WebP'],
    outputFormats: ['PNG', 'JPG', 'WebP'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Image Cropper — Crop Photos Online by Aspect Ratio | ToolSpace',
      description:
        'Visually crop PNG, JPG, and WebP images using freeform or locked 1:1, 4:3, and 16:9 aspect ratios directly in your browser.',
    },
    howToSteps: [
      'Upload an image to load it onto the crop canvas.',
      'Pick an aspect ratio preset (Free, 1:1, 4:3, 16:9) and adjust the crop sliders or box.',
      'Click Crop Image to export the selected region at full source resolution.',
      'Download your cropped photo.',
    ],
    limitations: [
      'Maximum source size is 25 MB.',
      'Works on single images at a time.',
    ],
    faqs: [
      {
        question: 'Does cropping reduce the resolution of the kept area?',
        answer:
          'No. The cropped output is rendered directly from the full-resolution source image pixels inside your crop region.',
      },
    ],
    relatedTools: ['image-resizer', 'image-compressor', 'image-converter'],
  },
  {
    slug: 'word-counter',
    name: 'Word Counter',
    category: 'text',
    description: 'Count words, characters, sentences, paragraphs, and reading time as you type.',
    audience: 'Writers, students, editors, and marketers checking length guidelines.',
    keywords: [
      'character counter',
      'letter count',
      'reading time',
      'essay word count',
      'text analyzer',
    ],
    icon: 'AlignLeft',
    inputFormats: ['Plain Text'],
    outputFormats: ['Live Metrics & Transformed Text'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'Word & Character Counter — Free Online Text Analyzer | ToolSpace',
      description:
        'Count words, characters with and without spaces, sentences, paragraphs, and reading time instantly in your browser.',
    },
    howToSteps: [
      'Type or paste your text into the editor area.',
      'Review live counts for words, characters, sentences, paragraphs, and reading time.',
      'Optionally clean extra whitespace or convert text casing with one click.',
      'Copy the updated text or reset to start fresh.',
    ],
    limitations: [
      'Reading time assumes an average pace of 200 words per minute.',
      'No text is saved or transmitted outside your browser.',
    ],
    faqs: [
      {
        question: 'Does this count characters with and without spaces?',
        answer:
          'Yes. Both total characters and characters excluding whitespace are displayed side by side.',
      },
    ],
    relatedTools: ['json-formatter', 'qr-code-generator', 'percentage-calculator'],
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    category: 'developer',
    description: 'Format, validate, sort keys, and minify JSON payloads with clear error locations.',
    audience: 'Software engineers, analysts, and students debugging API responses and configs.',
    keywords: [
      'json validator',
      'pretty print json',
      'json beautifier',
      'minify json',
      'lint json',
    ],
    icon: 'Braces',
    inputFormats: ['JSON'],
    outputFormats: ['Formatted JSON', 'Minified JSON'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'JSON Formatter & Validator — Pretty Print & Minify | ToolSpace',
      description:
        'Format, validate, sort keys, and minify JSON strings locally in your browser with line-level syntax error feedback.',
    },
    howToSteps: [
      'Paste raw or minified JSON into the input editor.',
      'Select indentation (2 spaces, 4 spaces, or tabs) and optional alphabetical key sorting.',
      'Click Format JSON to pretty-print or Minify JSON to compact it.',
      'Copy the result or download it as a .json file.',
    ],
    limitations: [
      'Strict RFC 8259 JSON syntax only (comments and trailing commas are flagged as syntax errors).',
    ],
    faqs: [
      {
        question: 'Is my API payload safe to paste here?',
        answer:
          'Yes. JSON parsing and formatting happen strictly in your browser with standard JavaScript.',
      },
    ],
    relatedTools: ['word-counter', 'qr-code-generator', 'percentage-calculator'],
  },
  {
    slug: 'qr-code-generator',
    name: 'QR Code Generator',
    category: 'developer',
    description: 'Generate crisp, scannable QR codes for URLs, text, or contact notes in PNG or SVG.',
    audience: 'Businesses, event organizers, educators, and developers sharing quick links.',
    keywords: ['make qr code', 'qr maker', 'url to qr', 'svg qr code'],
    icon: 'QrCode',
    inputFormats: ['URL', 'Plain Text'],
    outputFormats: ['PNG', 'SVG'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'QR Code Generator — Free PNG & SVG QR Maker | ToolSpace',
      description:
        'Create custom QR codes with adjustable size, colors, and error correction levels. Download as PNG or vector SVG in your browser.',
    },
    howToSteps: [
      'Enter the URL or text you want encoded in the QR code.',
      'Adjust resolution size, error correction level, and foreground/background colors.',
      'Click Generate QR Code (or update live) to preview.',
      'Download as a crisp PNG image or scalable SVG vector.',
    ],
    limitations: [
      'Very long text inputs require higher density QR matrices and larger print sizes to scan reliably.',
      'Maintain strong contrast between foreground and background colors for reliable camera scanning.',
    ],
    faqs: [
      {
        question: 'Do generated QR codes expire?',
        answer:
          'No. ToolSpace encodes your text or URL directly into a static QR code with no tracking redirect links.',
      },
    ],
    relatedTools: ['json-formatter', 'image-converter', 'word-counter'],
  },
  {
    slug: 'percentage-calculator',
    name: 'Percentage & Discount Calculator',
    category: 'calculator',
    description: 'Calculate percentage values, percent change, discounts, and tax additions cleanly.',
    audience: 'Shoppers, students, analysts, and small business owners.',
    keywords: [
      'percent calculator',
      'discount calculator',
      'gst calculator',
      'tax calculator',
      'percentage change',
    ],
    icon: 'Percent',
    inputFormats: ['Numeric Values'],
    outputFormats: ['Calculated Breakdown'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Percentage & Discount Calculator — Instant Math Tool | ToolSpace',
      description:
        'Compute X% of Y, percentage share, percentage increase or decrease, and final discounted or taxed prices instantly.',
    },
    howToSteps: [
      'Select the calculation mode you need (Percent of Value, Share %, Change %, or Discount & Tax).',
      'Enter your starting numbers into the labeled fields.',
      'Review the exact breakdown and copy the calculated value if needed.',
    ],
    limitations: [
      'Division by zero when computing percentage share or change from 0 is safely prevented with a clear note.',
    ],
    faqs: [
      {
        question: 'How is percentage change calculated?',
        answer:
          'Percentage change equals ((New Value − Original Value) / |Original Value|) × 100.',
      },
    ],
    relatedTools: ['word-counter', 'json-formatter', 'qr-code-generator'],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.slug === slug && tool.isAvailable);
}

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((cat) => cat.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === category && tool.isAvailable);
}

export function getFeaturedTools(): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.isAvailable && tool.isFeatured);
}

export function getRelatedTools(slugs: ToolSlug[]): ToolDefinition[] {
  return slugs
    .map((slug) => TOOLS.find((t) => t.slug === slug && t.isAvailable))
    .filter((t): t is ToolDefinition => Boolean(t));
}

export function searchTools(query: string, category?: ToolCategory | 'all'): ToolDefinition[] {
  const normalized = query.trim().toLowerCase();
  const base = TOOLS.filter(
    (t) => t.isAvailable && (!category || category === 'all' || t.category === category),
  );

  if (!normalized) return base;

  const terms = normalized.split(/\s+/).filter(Boolean);
  return base.filter((tool) => {
    const catName = CATEGORIES.find((c) => c.id === tool.category)?.name.toLowerCase() ?? '';
    const haystack = [
      tool.name.toLowerCase(),
      tool.description.toLowerCase(),
      catName,
      ...tool.keywords.map((k) => k.toLowerCase()),
      ...tool.inputFormats.map((f) => f.toLowerCase()),
      ...tool.outputFormats.map((f) => f.toLowerCase()),
    ].join(' ');

    return terms.every((term) => haystack.includes(term));
  });
}
