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

export interface ToolEditorialSection {
  heading: string;
  body: string;
  subsections?: Array<{
    heading: string;
    body: string;
  }>;
}

export interface ToolCrossLink {
  label: string;
  to: string;
}

export interface ToolDefinition {
  slug: ToolSlug;
  name: string;
  h1?: string;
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
  editorialSections?: ToolEditorialSection[];
  faqs: ToolFAQItem[];
  relatedTools: ToolSlug[];
  crossLinks?: ToolCrossLink[];
  cta?: {
    heading: string;
    body: string;
  };
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'pdf',
    slug: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF',
    description: 'Create, merge, split, rotate, compress, and export PDF pages directly in your browser.',
    longDescription:
      'Handle everyday PDF workflows locally in your web browser. Compress oversized PDFs, combine documents, extract page ranges, rotate sideways scans, or convert between PDFs and images.',
    icon: 'FileText',
    seo: {
      title: 'Online PDF Tools – Compress, Merge, Split & Export | Bitify',
      description:
        'Compress PDF files, combine images into PDF, merge or split documents, rotate pages, and export PDFs to PNG or JPG in your browser with Bitify.',
    },
  },
  {
    id: 'image',
    slug: 'image-tools',
    name: 'Image Tools',
    shortName: 'Image',
    description: 'Compress, resize, convert, and crop supported images with browser previews.',
    longDescription:
      'Prepare images for websites, online forms, and sharing. Reduce image file sizes, resize pixel dimensions, crop to aspect ratios, and convert between PNG, JPG, and WebP in your browser.',
    icon: 'Image',
    seo: {
      title: 'Online Image Tools – Compress, Resize, Crop & Convert | Bitify',
      description:
        'Compress photos, resize dimensions, crop aspect ratios, and convert PNG, JPG, and WebP images locally in your browser with Bitify.',
    },
  },
  {
    id: 'text',
    slug: 'text-tools',
    name: 'Text Tools',
    shortName: 'Text',
    description: 'Count words, characters, reading time, and inspect text structure in real time.',
    longDescription:
      'Analyze essays, articles, and copy blocks with instant statistics for word count, character counts, sentences, paragraphs, estimated reading time, and formatting cleanups.',
    icon: 'AlignLeft',
    seo: {
      title: 'Online Text Tools – Word & Character Counter | Bitify',
      description:
        'Count words, characters, sentences, paragraphs, and estimated reading time locally in your browser with Bitify.',
    },
  },
  {
    id: 'developer',
    slug: 'developer-tools',
    name: 'Developer Tools',
    shortName: 'Developer',
    description: 'Format and validate JSON payloads and generate customizable QR codes.',
    longDescription:
      'Browser-based utilities for developers and makers. Pretty-print or minify JSON with clear syntax error locations, and generate PNG or SVG QR codes with custom error correction.',
    icon: 'Code2',
    seo: {
      title: 'Online Developer Tools – JSON Formatter & QR Generator | Bitify',
      description:
        'Format and validate JSON data or generate downloadable PNG and SVG QR codes locally in your browser with Bitify.',
    },
  },
  {
    id: 'calculator',
    slug: 'calculators',
    name: 'Calculators',
    shortName: 'Calculators',
    description: 'Calculate percentages, percentage change, discounts, and tax amounts clearly.',
    longDescription:
      'Solve everyday percentage math with transparent formulas for percentage shares, increase or decrease rates, sale prices after discounts, and tax additions.',
    icon: 'Calculator',
    seo: {
      title: 'Online Calculators – Percentage, Discount & Tax | Bitify',
      description:
        'Compute percentages, percentage increases or decreases, discounts, and tax amounts accurately in your browser with Bitify.',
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
      title: 'Image to PDF Converter – Free Browser Tool | Bitify',
      description:
        'Convert JPG and PNG images into a PDF document locally in your browser with Bitify. Reorder pages, pick A4 or Letter sizing, and download immediately.',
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
      title: 'Merge PDF Files Online – Combine Documents | Bitify',
      description:
        'Combine multiple PDF files into a single ordered PDF directly in your browser with Bitify.',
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
      title: 'Split PDF Online – Extract Pages & Ranges | Bitify',
      description:
        'Extract custom page ranges into a new PDF or split every page into individual PDFs packaged in a ZIP archive with Bitify.',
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
          'When splitting every page into its own PDF, Bitify packages all individual files into a single convenient ZIP download.',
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
      title: 'Rotate PDF Pages Online – Fix Orientation | Bitify',
      description:
        'Rotate all pages or selected page ranges in a PDF by 90, 180, or 270 degrees directly in your browser with Bitify.',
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
      title: 'PDF to PNG & JPG Converter – Export Pages | Bitify',
      description:
        'Convert PDF pages to high-resolution PNG or JPG images locally in your browser with Bitify. Preview every page and download individually or as a ZIP.',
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
    h1: 'Compress PDF Online',
    category: 'pdf',
    description:
      "Reduce the file size of a PDF with Bitify's online PDF compressor. Add your PDF, choose the available compression settings, and review the resulting file size and readability before downloading.",
    audience:
      'Students, office teams, and anyone submitting PDF documents under file-size limits.',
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
      title: 'Compress PDF Online – Reduce PDF File Size | Bitify',
      description:
        'Compress a PDF online with Bitify. Choose available compression settings, reduce file size and review the output before downloading your optimized PDF.',
    },
    howToSteps: [
      'Open the PDF compressor and choose or drop a PDF from your device (up to 100 MB).',
      'Select a compression preset (High Quality, Balanced, or Maximum Compression), set a percentage reduction, or enter a target size in KB or MB.',
      'Set your minimum image quality level (10 to 100) and expand Advanced Settings if you want to adjust DPI cap or metadata removal.',
      'Click Compress PDF and wait for browser processing to finish.',
      'Review the resulting file size and inspect the document for readability before downloading.',
    ],
    limitations: [
      'Accepts valid PDF files up to 100 MB directly in browser memory without uploading documents to external servers.',
      'A target file size or percentage cut is treated as a goal rather than a guarantee; actual savings depend on embedded images, fonts, and existing compression.',
      'Text-only and vector-only PDFs compress primarily through stream deflation and optional metadata cleanup, so large size cuts may not be reachable while preserving selectable text.',
      'Password-protected or encrypted PDFs must be unlocked before compression.',
    ],
    editorialSections: [
      {
        heading: 'Reduce PDF File Size for Easier Sharing',
        body: "Large PDF files can be difficult to attach to emails, upload to online forms, or share with other people. PDF compression reduces the amount of data stored in a document so the file can be easier to transfer and manage. The amount of reduction depends on the PDF's contents, including its images, fonts, and existing compression.",
      },
      {
        heading: 'Choose the Compression Setting That Fits Your Document',
        body: 'The best compression setting depends on how you plan to use the PDF. A document containing mostly text responds differently from a scanned document made up of images. Stronger compression and lower quality floors can reduce image detail, so review the output before replacing or sharing your original file.',
        subsections: [
          {
            heading: 'For documents with mostly text',
            body: 'Keep selectable text and vector graphics preservation enabled and start with High Quality or Balanced, checking that text, tables, and small characters remain clear.',
          },
          {
            heading: 'For scanned documents and image-heavy PDFs',
            body: 'Compare the compressed output carefully. Recompressing embedded images or lowering the DPI cap reduces resolution or JPEG quality, which can make photographs, diagrams, or fine print less sharp.',
          },
          {
            heading: 'When a specific upload limit applies',
            body: 'Check the maximum file size accepted by the website or form. Entering a target KB or MB value helps guide multi-pass DPI optimization toward that limit, though the final output size depends on the original PDF and your quality floor.',
          },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I compress a PDF online?',
        answer:
          'Choose a PDF, pick a compression preset or adjust the percentage reduction, target size, and quality controls, run compression, and download the result after checking the output size.',
      },
      {
        question: 'Can I choose how much to compress my PDF?',
        answer:
          'Yes. You can pick High Quality, Balanced, or Maximum Compression presets, set a custom reduction percentage (1%–99%) or target size in KB/MB, and independently set a minimum image quality score from 10 to 100.',
      },
      {
        question: 'Will compressing a PDF reduce its quality?',
        answer:
          'It can. When embedded images are recompressed or downscaled by DPI cap, image sharpness and photographic detail can be reduced. Selectable text and vector graphics remain preserved unless you disable preservation and enable page rasterization.',
      },
      {
        question: 'Can every PDF be reduced to a specific target size?',
        answer:
          'No. The achievable file size depends on the original PDF, how many embedded images it contains, and your chosen quality floor. A target size guides compression rather than guaranteeing an exact byte count.',
      },
      {
        question: 'Does the compressed PDF replace my original file?',
        answer:
          'No. Downloading creates a separate compressed PDF file so you can keep your original until you confirm the result meets your needs.',
      },
      {
        question: 'Which PDF files are supported?',
        answer:
          'The tool accepts valid, unencrypted PDF files up to 100 MB directly in the upload area.',
      },
      {
        question: 'Are my PDF files stored on a server?',
        answer:
          'No. Bitify processes PDF documents locally inside your browser tab using pdfjs-dist, pdf-lib, CompressionStream, and Canvas APIs without uploading files.',
      },
    ],
    relatedTools: ['merge-pdf', 'split-pdf', 'image-compressor'],
    crossLinks: [
      { label: 'Image compressor', to: '/tools/image-compressor' },
      { label: 'Merge PDF', to: '/tools/merge-pdf' },
      { label: 'Read frequently asked questions', to: '/faq' },
    ],
    cta: {
      heading: 'Make Your PDF Easier to Share',
      body: 'Choose a PDF above, select the compression preset or settings that suit your document, and review the compressed result.',
    },
  },
  {
    slug: 'image-compressor',
    name: 'Image Compressor',
    h1: 'Compress Images Online',
    category: 'image',
    description:
      "Make image files smaller with Bitify's online image compressor. Add a PNG, JPG, or WebP image, adjust quality, max dimensions, or output format, and review the compressed result before downloading.",
    audience: 'Creators, developers, and students preparing smaller images for websites, forms, and sharing.',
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
      title: 'Compress Images Online – Reduce Image Size | Bitify',
      description:
        'Compress images online with Bitify. Reduce supported image file sizes, adjust available quality settings and review the result before downloading.',
    },
    howToSteps: [
      'Open the image compressor and choose or drop a PNG, JPG, or WebP image (up to 25 MB).',
      'Adjust the Quality slider (20%–95%), Max Width / Height limit, and Output Format (Same as input, WebP, JPG, or PNG).',
      'Click Compress Image and wait for browser processing to finish.',
      'Compare the output file size savings and inspect the compressed preview.',
      'Download the compressed image when you are satisfied with the result.',
    ],
    limitations: [
      'Accepts PNG, JPG / JPEG, and WebP files up to 25 MB.',
      'Lossy compression (JPG and WebP) reduces file size by discarding some visual detail; inspecting text and edges is recommended.',
      'Exact target byte sizes are not guaranteed; final output size depends on the source image, pixel dimensions, quality setting, and format.',
    ],
    editorialSections: [
      {
        heading: 'Reduce Image File Size for Websites and Sharing',
        body: 'Large image files can take longer to upload and add unnecessary weight to webpages or form attachments. Image compression reduces file size by optimizing image data and optionally capping pixel dimensions. The final result depends on the original image, file format, dimensions, and selected quality setting.',
      },
      {
        heading: 'Choose the Right Image Quality',
        body: 'A smaller file is not always the best result. Lower quality settings can reduce file size substantially, but lossy compression may introduce visible artifacts around text, edges, and fine textures. Compare the preview with your original before replacing it.',
        subsections: [
          {
            heading: 'For website images',
            body: 'Choose a Max Width / Height cap (such as 1920 px, 1280 px, or 800 px) suited to where the image appears instead of keeping oversized camera dimensions.',
          },
          {
            heading: 'For photographs',
            body: 'Inspect faces, textures, and gradients in the preview. A quality setting around 75%–85% with WebP or JPG often reduces file size while keeping natural visual detail.',
          },
          {
            heading: 'For graphics and screenshots',
            body: 'Inspect thin lines, icons, and text closely. Keeping PNG or using high-quality WebP helps preserve sharp edges and transparency when needed.',
          },
        ],
      },
    ],
    faqs: [
      {
        question: 'How can I compress an image online?',
        answer:
          'Choose a PNG, JPG, or WebP file, set your preferred quality level, maximum width/height, and output format, click Compress Image, and download the result after checking the preview.',
      },
      {
        question: 'Will image compression reduce quality?',
        answer:
          'Lossy compression (used for JPG and WebP at lower quality percentages) can soften fine detail to make files smaller. Always check the compressed preview before replacing your original image.',
      },
      {
        question: 'Can I choose the image quality and output size limits?',
        answer:
          'Yes. You can adjust Quality from 20% to 95%, optionally cap Max Width / Height (Original, 1920 px, 1280 px, or 800 px), and switch output format between Same as input, WebP, JPG, and PNG.',
      },
      {
        question: 'Which image formats are supported?',
        answer:
          'The uploader accepts PNG, JPG / JPEG, and WebP images up to 25 MB.',
      },
      {
        question: 'Should I keep the original image?',
        answer:
          'Yes. Download the compressed output as a separate file and keep your original until you confirm the visual quality and dimensions meet your needs.',
      },
      {
        question: 'Are uploaded images stored on a server?',
        answer:
          'No. Bitify compresses images locally inside your browser tab using browser-image-compression and HTML5 Canvas APIs.',
      },
    ],
    relatedTools: ['image-resizer', 'image-converter', 'pdf-compressor'],
    crossLinks: [
      { label: 'PDF compressor', to: '/tools/pdf-compressor' },
      { label: 'Convert image formats', to: '/tools/image-converter' },
      { label: 'Read frequently asked questions', to: '/faq' },
    ],
    cta: {
      heading: 'Optimize an Image for Your Next Task',
      body: 'Choose your image above, adjust the quality and dimension settings, and review the compressed preview before saving.',
    },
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
      title: 'Image Resizer – Change Image Dimensions Online | Bitify',
      description:
        'Resize PNG, JPG, and WebP images to exact pixel dimensions or presets locally in your browser with automatic aspect ratio locking on Bitify.',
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
    h1: 'Convert Images Online',
    category: 'image',
    description:
      "Change an image to a different supported file format with Bitify's online image converter. Select a PNG, JPG, WebP, or static GIF image, choose an output format, and review the converted result before downloading.",
    audience: 'Anyone needing a specific image format for websites, apps, or forms.',
    keywords: ['png to jpg', 'jpg to png', 'webp converter', 'change image format'],
    icon: 'RefreshCw',
    inputFormats: ['PNG', 'JPG / JPEG', 'WebP', 'GIF'],
    outputFormats: ['PNG', 'JPG', 'WebP'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Image Converter Online – Convert Image Formats | Bitify',
      description:
        'Convert images between the formats supported by Bitify. Choose an image, select an output format and download the converted file.',
    },
    howToSteps: [
      'Select a PNG, JPG, WebP, or GIF image (up to 25 MB) from your device.',
      'Pick your target output format: WebP, PNG (Lossless), or JPG / JPEG.',
      'Adjust quality (for JPG or WebP) and background fill color (when converting transparent images to JPG).',
      'Click Convert Image, inspect the converted preview, and download your file.',
    ],
    limitations: [
      'Animated GIFs export as a single static frame.',
      'Converting transparent PNG or WebP images to JPG fills transparent areas with your chosen solid background color.',
    ],
    editorialSections: [
      {
        heading: 'Convert Between Supported Image Formats',
        body: 'Different websites, documents, and forms expect specific image file extensions. Bitify converts between PNG, JPG, and WebP locally in your browser so you can match format requirements quickly.',
      },
      {
        heading: 'Choose the Right Output Format',
        body: 'Select WebP for compact web graphics with transparency, PNG for lossless graphics, icons, and screenshots, or JPG / JPEG for widely compatible photographs with adjustable lossy quality.',
      },
      {
        heading: 'Check the Converted Image',
        body: 'Converting formats can change file size and image sharpness or fill transparent backgrounds when exporting to JPG. Inspect the output preview before using or replacing your original file.',
      },
    ],
    faqs: [
      {
        question: 'Which formats are supported?',
        answer:
          'You can upload PNG, JPG / JPEG, WebP, and GIF images (static frame) up to 25 MB, and export to WebP, PNG (Lossless), or JPG / JPEG.',
      },
      {
        question: 'Will converting an image change its quality?',
        answer:
          'It can, depending on the input format, output format, and quality setting. PNG exports losslessly, while JPG and WebP use adjustable quality (30%–100%). Inspect the preview, especially for fine details or transparency.',
      },
      {
        question: 'Which format keeps transparency?',
        answer:
          'Both PNG and WebP preserve alpha transparency. JPG does not support transparency, so Bitify lets you pick a background fill color.',
      },
    ],
    relatedTools: ['image-compressor', 'image-resizer', 'image-to-pdf'],
    crossLinks: [
      { label: 'Image compressor', to: '/tools/image-compressor' },
      { label: 'Image to PDF', to: '/tools/image-to-pdf' },
      { label: 'Read frequently asked questions', to: '/faq' },
    ],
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
      title: 'Image Cropper – Crop Photos Online by Aspect Ratio | Bitify',
      description:
        'Visually crop PNG, JPG, and WebP images using freeform or locked 1:1, 4:3, and 16:9 aspect ratios directly in your browser with Bitify.',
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
      title: 'Word & Character Counter – Online Text Analyzer | Bitify',
      description:
        'Count words, characters with and without spaces, sentences, paragraphs, and reading time in your browser with Bitify.',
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
      title: 'JSON Formatter & Validator – Pretty Print & Minify | Bitify',
      description:
        'Format, validate, sort keys, and minify JSON strings locally in your browser with Bitify and line-level syntax error feedback.',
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
      title: 'QR Code Generator – PNG & SVG QR Maker | Bitify',
      description:
        'Create custom QR codes with adjustable size, colors, and error correction levels. Download as PNG or vector SVG in your browser with Bitify.',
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
          'No. Bitify encodes your text or URL directly into a static QR code with no tracking redirect links.',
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
      title: 'Percentage & Discount Calculator – Online Math Tool | Bitify',
      description:
        'Compute X% of Y, percentage share, percentage increase or decrease, and final discounted or taxed prices in your browser with Bitify.',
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
