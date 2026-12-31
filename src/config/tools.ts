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
  choosingGuide?: string;
  compatibilityNotes?: string;
  faqs?: ToolFAQItem[];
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
    description: 'Free and easy-to-use online PDF tools to merge, split, rotate, compress, and convert PDF files in your browser.',
    longDescription:
      'Work with PDF files in one place—free and easy to use right in your browser. Merge PDF documents, split PDF pages, compress oversized PDFs, rotate sideways scans, or convert JPG to PDF and PDF to JPG in seconds.',
    icon: 'FileText',
    seo: {
      title: 'Online PDF Tools – Merge, Split, Compress & Convert | FileRize',
      description:
        'Free and easy online PDF tools in your browser. Compress PDF files, merge PDFs, split pages, rotate scans, and convert JPG to PDF or PDF to JPG in seconds.',
    },
    choosingGuide:
      'Use PDF Compressor to shrink large PDF attachments, Merge PDF to combine separate documents in sequence, Split PDF to pull specific page ranges or split every page into a ZIP archive, Rotate PDF to fix sideways scans permanently, Image to PDF to build a PDF from JPG or PNG photos, and PDF to PNG / JPG to render pages as standalone images.',
    compatibilityNotes:
      'PDF tools run locally in your browser on valid, unencrypted PDFs (password-protected PDFs must be unlocked before processing). Split, Merge, Rotate, and PDF to PNG / JPG accept files up to 50 MB each (with a 25-page render limit on PDF to PNG / JPG), PDF Compressor accepts files up to 100 MB, and Image to PDF accepts up to 30 JPG or PNG images up to 25 MB per file.',
    faqs: [
      {
        question: 'Can I edit password-protected PDFs with these tools?',
        answer:
          'No. Encrypted or password-protected PDFs cannot be merged, split, rotated, or compressed directly in browser memory until the password protection is removed.',
      },
      {
        question: 'Do any FileRize PDF tools modify my original file on disk?',
        answer:
          'No. Every PDF tool creates a separate processed download so your original document stays untouched until you check the result.',
      },
    ],
  },
  {
    id: 'image',
    slug: 'image-tools',
    name: 'Image Tools',
    shortName: 'Image',
    description: 'Free and easy-to-use online image tools to compress, resize, crop, and convert JPG, PNG, and WebP images.',
    longDescription:
      'Simple browser-based image editing utilities for websites, online forms, and sharing. Compress photos, resize pixel dimensions, crop aspect ratios, and convert between PNG, JPG, and WebP in just a few clicks.',
    icon: 'Image',
    seo: {
      title: 'Online Image Tools – Compress, Resize, Crop & Convert | FileRize',
      description:
        'Compress JPG, PNG, and WebP photos, resize pixel dimensions, crop aspect ratios, and convert image formats free and easy in your browser with FileRize.',
    },
    choosingGuide:
      'Pick Image Compressor when your priority is reducing byte size via quality percentage and max dimension caps, Image Resizer when an exact pixel width or height (up to 8000 × 8000 px) is required, Image Converter when you need PNG, JPG, or WebP output formats (or converting a static GIF frame), and Image Cropper when trimming an image to Freeform, 1:1, 4:3, or 16:9 proportions.',
    compatibilityNotes:
      'All four image tools process one file at a time up to 25 MB locally inside your browser using HTML5 Canvas or browser-image-compression. PNG and WebP exports preserve transparency, while converting transparent images to JPG lets you choose a solid background fill color.',
    faqs: [
      {
        question: 'Which FileRize image tool preserves transparent backgrounds?',
        answer:
          'Exporting as PNG or WebP in Image Compressor, Image Resizer, Image Converter, or Image Cropper preserves alpha transparency. JPG does not support transparency.',
      },
      {
        question: 'Should I resize dimensions or compress quality first?',
        answer:
          'If an image is much wider than needed (such as a 4000 px camera photo for a web card), capping dimensions in Image Compressor or scaling in Image Resizer first reduces file size cleanly before lowering lossy quality.',
      },
    ],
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
      title: 'Online Text Tools – Word & Character Counter | FileRize',
      description:
        'Count words, characters, sentences, paragraphs, and estimated reading time locally in your browser with FileRize.',
    },
    choosingGuide:
      'Open the Word Counter to measure length limits (both with and without spaces), estimate reading time at 200 words per minute, and apply instant case or extra-whitespace cleanup before pasting your draft into another editor.',
    compatibilityNotes:
      'Runs synchronously in browser memory on plain text as you type or paste—no text is saved to FileRize servers.',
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
      title: 'Online Developer Tools – JSON Formatter & QR Generator | FileRize',
      description:
        'Format and validate JSON data or generate downloadable PNG and SVG QR codes locally in your browser with FileRize.',
    },
    choosingGuide:
      'Use JSON Formatter to validate RFC 8259 JSON payloads, locate line/column syntax errors, sort object keys alphabetically, or minify payloads to a .json download. Use QR Code Generator to encode URLs or plain text directly into static PNG or scalable vector SVG QR codes.',
    compatibilityNotes:
      'Both tools operate completely offline-capable inside your browser tab after page load without sending API payloads or QR text to external servers.',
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
      title: 'Online Calculators – Percentage, Discount & Tax | FileRize',
      description:
        'Compute percentages, percentage increases or decreases, discounts, and tax amounts accurately in your browser with FileRize.',
    },
    choosingGuide:
      'Use Percentage & Discount Calculator and switch between its four tabs depending on your math question: X% of Y, X is what % of Y, % Change between two numbers, or Discount & Tax.',
    compatibilityNotes:
      'All calculations run locally in JavaScript with explicit division-by-zero checks and step-by-step intermediate values.',
  },
];

export const TOOLS: ToolDefinition[] = [
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    category: 'pdf',
    description: 'Convert JPG and PNG images to PDF in seconds—free and easy to combine photos into one ordered PDF document.',
    audience: 'Students, office teams, and anyone submitting scanned receipts or assignments.',
    keywords: ['jpg to pdf', 'png to pdf', 'image to pdf', 'photos to pdf', 'convert image pdf', 'scan to pdf'],
    icon: 'FilePlus2',
    inputFormats: ['PNG', 'JPG / JPEG'],
    outputFormats: ['PDF'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'JPG & PNG to PDF Converter – Images to PDF Online | FileRize',
      description:
        'Convert JPG and PNG images to PDF in seconds. Free and easy browser tool to combine photos into ordered PDF documents with A4, Letter, or Fit sizing.',
    },
    howToSteps: [
      'Select or drop up to 30 PNG or JPG / JPEG images (max 25 MB per file) into the uploader.',
      'Check the numbered thumbnail grid and use the Move up and Move down controls to arrange the exact page sequence.',
      'Pick Page Size (A4, US Letter, or Fit to Image Size), Orientation (Portrait or Landscape), and Page Margin (0 pt, 24 pt, or 48 pt).',
      'Click Convert to PDF, inspect the output size and page count, and download filerize-images.pdf.',
    ],
    limitations: [
      'Supports PNG and JPG / JPEG images up to 25 MB per file and up to 30 images per batch.',
      'Orientation selector is automatically locked when Fit to Image Size is active because each PDF page takes the image dimensions.',
      'Very large high-resolution batches consume browser memory during local assembly.',
    ],
    editorialSections: [
      {
        heading: 'Combine Scans and Photos into One Clean PDF',
        body: 'Submitting receipts, signed forms, or class notes as separate image files often triggers portal limits. FileRize embeds each PNG or JPG image cleanly onto its own PDF page inside your browser without altering the original image files on your device.',
      },
      {
        heading: 'Page Size, Orientation, and Margin Trade-Offs',
        body: 'Pick A4 or US Letter when you intend to print pages or match standard document dimensions, and add Small (24 pt) or Standard (48 pt) margins for clean borders. Choose Fit to Image Size when sharing screenshots or mixed-aspect diagrams digitally so no extra whitespace appears.',
      },
    ],
    faqs: [
      {
        question: 'Are my photos uploaded to a server?',
        answer:
          'No. Images are read locally in browser memory and assembled into a PDF on your device using pdf-lib.',
      },
      {
        question: 'Which page size should I pick?',
        answer:
          'Choose A4 or US Letter for printable documents and forms, or Fit to Image Size to keep exact original proportions on every page.',
      },
      {
        question: 'Can I shrink the output PDF file size afterward?',
        answer:
          'Yes. If large camera photos produce a heavy PDF, you can pass the downloaded PDF through the FileRize PDF Compressor or compress the source images first.',
      },
    ],
    relatedTools: ['merge-pdf', 'pdf-compressor', 'pdf-to-image'],
    crossLinks: [
      { label: 'Compress resulting PDF', to: '/tools/pdf-compressor' },
      { label: 'Compress images first', to: '/tools/image-compressor' },
    ],
  },
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    category: 'pdf',
    description: 'Combine PDF files in the order you want with a free, easy browser tool—merge up to 20 PDF documents in seconds.',
    audience: 'Professionals, students, and teams assembling reports or multi-part packets.',
    keywords: ['merge pdf', 'combine pdf files', 'join pdf', 'append pdf', 'merge documents'],
    icon: 'Files',
    inputFormats: ['PDF'],
    outputFormats: ['PDF'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'Merge PDF Files Online – Free PDF Combiner | FileRize',
      description:
        'Merge PDF files in the order you want—free and easy in your browser. Combine 2 to 20 PDF documents into one clean file in seconds without server uploads.',
    },
    howToSteps: [
      'Add two or more unencrypted PDF files (up to 50 MB per file, max 20 files) from your device.',
      'Arrange the document sequence using the Move up and Move down buttons beside each file.',
      'Click Merge PDFs to copy all pages sequentially into one PDF in browser memory.',
      'Review the combined page count and byte size before downloading.',
    ],
    limitations: [
      'Supports 2 to 20 PDF files with a 50 MB limit per file; total combined memory depends on your browser and device RAM.',
      'Encrypted or password-protected PDFs cannot be copied and must be unlocked before merging.',
    ],
    editorialSections: [
      {
        heading: 'Assemble Multi-Part Reports Without Quality Loss',
        body: 'Merge PDF copies page objects directly from each source PDF instead of rasterizing pages into images. Vector text, selectable fonts, and crisp diagrams remain intact across the combined document.',
      },
      {
        heading: 'Prepare Files Before Combining',
        body: 'If one attachment contains sideways pages or extra appendix sheets, use Rotate PDF or Split PDF first so every section lands cleanly in the final combined packet.',
      },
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
          'Yes. Merging runs locally in modern mobile and desktop browsers provided your device has enough available memory for the selected batch.',
      },
      {
        question: 'Why did one of my PDFs fail to load?',
        answer:
          'Verify that the file is not password-protected or corrupted, starts with a valid PDF header, and is 50 MB or smaller.',
      },
    ],
    relatedTools: ['split-pdf', 'rotate-pdf', 'image-to-pdf'],
    crossLinks: [
      { label: 'Extract specific pages first', to: '/tools/split-pdf' },
      { label: 'Compress final PDF', to: '/tools/pdf-compressor' },
    ],
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    category: 'pdf',
    description: 'Separate one page or a whole range into independent PDF files directly in your browser in just a few clicks.',
    audience: 'Anyone who needs to pull a chapter, invoice, or single page from a larger PDF.',
    keywords: ['split pdf', 'extract pdf pages', 'separate pdf', 'cut pdf', 'page range pdf'],
    icon: 'Scissors',
    inputFormats: ['PDF'],
    outputFormats: ['PDF', 'ZIP (multiple PDFs)'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Split PDF Online – Extract PDF Pages Free | FileRize',
      description:
        'Separate one page or a whole set into independent PDF files. Extract custom page ranges or split every page into a ZIP archive free in your browser.',
    },
    howToSteps: [
      'Select or drop a single PDF document (up to 50 MB) to inspect its total page count.',
      'Choose Extract Page Range and enter pages (e.g., 1-3, 5), or select Split All Pages into Individual PDFs.',
      'Click Split PDF to build the extracted document (<name>-extracted.pdf) or ZIP archive (<name>-pages.zip).',
      'Check the extracted page count and download your output.',
    ],
    limitations: [
      'Processes one valid, unencrypted PDF document at a time up to 50 MB.',
      'Password-protected PDFs cannot be read or split without removing encryption first.',
    ],
    editorialSections: [
      {
        heading: 'Extract Only the Pages You Need',
        body: 'Sharing a single signed sheet or selected chapter from a long packet saves upload bandwidth and avoids exposing unrelated sections. Page numbers outside the document range are validated automatically before export.',
      },
      {
        heading: 'Two Output Modes for Different Workflows',
        body: 'Use Extract Page Range to output one clean PDF containing only your chosen pages in the order listed. Switch to Split All Pages when you need each page as its own standalone PDF file delivered together inside a single ZIP archive.',
      },
    ],
    faqs: [
      {
        question: 'How do I format custom page ranges?',
        answer:
          'Enter comma-separated page numbers or ranges such as 1-3, 5, 8-10. Pages appear in the extracted PDF in the order you specify.',
      },
      {
        question: 'What format is used when splitting all pages?',
        answer:
          'When splitting every page into its own PDF, FileRize names each file sequentially and packages them into a single ZIP download.',
      },
      {
        question: 'Does splitting preserve original text and vector sharpness?',
        answer:
          'Yes. Selected pages are copied natively via pdf-lib without re-rendering text or images.',
      },
    ],
    relatedTools: ['merge-pdf', 'rotate-pdf', 'pdf-to-image'],
    crossLinks: [
      { label: 'Combine extracted PDFs', to: '/tools/merge-pdf' },
      { label: 'Convert pages to images', to: '/tools/pdf-to-image' },
    ],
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
      title: 'Rotate PDF Pages Online – Fix PDF Orientation | FileRize',
      description:
        'Rotate PDF pages 90, 180, or 270 degrees in just a few clicks. Fix upside-down or sideways PDF documents permanently in your browser.',
    },
    howToSteps: [
      'Select or drop the PDF document you want to reorient (max 50 MB) to inspect its total page count.',
      'Choose a rotation angle: 90° clockwise, 180°, or 270° (90° counter-clockwise).',
      'Pick All pages or switch to Specific pages and enter numbers or ranges like 2, 4-5.',
      'Click Rotate PDF and download <name>-rotated.pdf.',
    ],
    limitations: [
      'Maximum file size of 50 MB per unencrypted PDF document.',
      'Applies incremental rotation angles cleanly without re-compressing or blurring page content.',
    ],
    editorialSections: [
      {
        heading: 'Permanently Correct Sideways or Upside-Down Scans',
        body: 'Rotating a document inside a viewer only flips the temporary display. Rotate PDF writes updated page rotation attributes directly into the downloaded PDF file so desktop viewers, browsers, and upload portals open every page upright.',
      },
      {
        heading: 'Rotate Mixed-Orientation Packets Selectively',
        body: 'When a multi-page report has only one or two sideways scanned exhibits, select Specific pages instead of All pages to leave upright pages untouched.',
      },
    ],
    faqs: [
      {
        question: 'Is the rotation saved permanently in the PDF?',
        answer:
          'Yes. The downloaded PDF stores updated page rotation angles so any standard PDF viewer opens it correctly.',
      },
      {
        question: 'Can I rotate only one page instead of the whole file?',
        answer:
          'Yes. Choose Specific pages and enter individual page numbers or ranges such as 2, 4-5.',
      },
    ],
    relatedTools: ['split-pdf', 'merge-pdf', 'pdf-to-image'],
    crossLinks: [
      { label: 'Extract rotated pages', to: '/tools/split-pdf' },
      { label: 'Merge reoriented files', to: '/tools/merge-pdf' },
    ],
  },
  {
    slug: 'pdf-to-image',
    name: 'PDF to PNG / JPG',
    category: 'pdf',
    description: 'Convert PDF to JPG or PNG images in seconds with crisp 1x, 1.5x, or 2x resolution directly in your browser.',
    audience: 'Designers, presenters, and students turning document pages into shareable images.',
    keywords: ['pdf to jpg', 'pdf to png', 'render pdf', 'export pdf images'],
    icon: 'FileImage',
    inputFormats: ['PDF'],
    outputFormats: ['PNG', 'JPG', 'ZIP'],
    isAvailable: true,
    isFeatured: true,
    processingMode: 'browser',
    seo: {
      title: 'PDF to JPG & PNG Converter – Export PDF Pages | FileRize',
      description:
        'Convert PDF to JPG or PNG images in seconds. Preview pages at 1x, 1.5x, or 2x scale and download individually or as a ZIP free in your browser.',
    },
    howToSteps: [
      'Select or drop a single PDF document (up to 50 MB) from your device.',
      'Choose Output Format (PNG or JPG) and Render Scale (1x, 1.5x, or 2x).',
      'Click Render Pages to convert pages locally on HTML5 Canvas via PDF.js.',
      'Inspect thumbnails and download individual page images or click Download All ZIP.',
    ],
    limitations: [
      'Accepts unencrypted PDFs up to 50 MB; up to the first 25 pages are exported per run to protect browser memory.',
      'Use Split PDF first if you need to render pages beyond page 25 in a large document.',
    ],
    editorialSections: [
      {
        heading: 'Choosing Between PNG, JPG, and Render Scale',
        body: 'Select PNG when pages contain fine typography, tables, or UI diagrams where sharp edges matter most. Choose JPG for smaller file sizes when pages consist primarily of photographs or scanned artwork. Setting scale to 2x produces sharper text at roughly double pixel dimensions compared to 1x.',
      },
      {
        heading: 'Handling Documents Over 25 Pages',
        body: 'To prevent mobile or desktop tabs from running out of canvas memory, FileRize caps rendering at the first 25 pages per run. If you need later pages, extract that range first with Split PDF before converting.',
      },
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
          'Yes. Rendered thumbnails appear directly in the results grid with per-page download links and a single ZIP archive button.',
      },
      {
        question: 'What if my PDF has more than 25 pages?',
        answer:
          'This tool exports the first 25 pages automatically. Use Split PDF to extract pages 26 onward into a smaller file and render that batch next.',
      },
    ],
    relatedTools: ['image-to-pdf', 'split-pdf', 'image-compressor'],
    crossLinks: [
      { label: 'Extract pages > 25 first', to: '/tools/split-pdf' },
      { label: 'Shrink exported images', to: '/tools/image-compressor' },
    ],
  },
  {
    slug: 'pdf-compressor',
    name: 'PDF Compressor',
    h1: 'Compress PDF Online',
    category: 'pdf',
    description:
      "Reduce the file size of a PDF with FileRize's online PDF compressor. Add your PDF, choose the available compression settings, and review the resulting file size and readability before downloading.",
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
      title: 'Compress PDF Online – Reduce PDF File Size Free | FileRize',
      description:
        'Compress PDF files in your browser to reduce file size while balancing quality. Pick a preset or target KB/MB size and inspect readability before saving.',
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
          'No. FileRize processes PDF documents locally inside your browser tab using pdfjs-dist, pdf-lib, CompressionStream, and Canvas APIs without uploading files.',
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
      "Make image files smaller with FileRize's online image compressor. Add a PNG, JPG, or WebP image, adjust quality, max dimensions, or output format, and review the compressed result before downloading.",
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
      title: 'Compress Images Online – Reduce JPG, PNG & WebP Size | FileRize',
      description:
        'Compress JPG, PNG, and WebP images online in your browser. Adjust quality, cap max dimensions, and reduce photo file size before downloading.',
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
          'No. FileRize compresses images locally inside your browser tab using browser-image-compression and HTML5 Canvas APIs.',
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
      title: 'Image Resizer – Change Image Dimensions Online | FileRize',
      description:
        'Resize PNG, JPG, and WebP images to exact pixel dimensions (up to 8000 × 8000 px) or quick presets locally in your browser with FileRize.',
    },
    howToSteps: [
      'Drop or choose a PNG, JPG, or WebP image (up to 25 MB) to inspect its original pixel dimensions.',
      'Enter custom Width (px) and Height (px) values, or tap a quick preset (50%, 1280px wide, 1080px wide, or 800px wide).',
      'Keep Lock Aspect Ratio checked to scale proportionally without stretching.',
      'Click Resize Image, inspect the output dimensions and preview, and download.',
    ],
    limitations: [
      'Supports one PNG, JPG / JPEG, or WebP image at a time up to 25 MB.',
      'Output width and height are bounded between 1 px and 8000 px within HTML5 Canvas limits.',
      'Upscaling a small image above its original width and height cannot create missing pixel detail.',
    ],
    editorialSections: [
      {
        heading: 'Scale Photos Cleanly to Required Pixel Dimensions',
        body: 'Forms, CMS hero slots, and social headers often reject images that exceed an exact pixel width or height. Image Resizer reads your photo on HTML5 Canvas, preserves PNG, JPG, or WebP formatting, and outputs the exact dimensions shown in the preview banner.',
      },
      {
        heading: 'Prevent Distortion When Changing Image Sizes',
        body: 'Leave Lock Aspect Ratio enabled whenever possible so adjusting Width updates Height proportionally. If you need to change proportions without squashing subjects, crop the image to your target aspect ratio first using Image Cropper.',
      },
    ],
    faqs: [
      {
        question: 'What does Lock Aspect Ratio do?',
        answer:
          'When checked, updating Width calculates the matching Height automatically (and vice versa) so your image is never stretched or squashed.',
      },
      {
        question: 'What format does Image Resizer export?',
        answer:
          'Image Resizer exports in the same format as your source file (PNG, JPG, or WebP). To switch formats as well, use Image Converter.',
      },
    ],
    relatedTools: ['image-cropper', 'image-compressor', 'image-converter'],
    crossLinks: [
      { label: 'Crop to a preset aspect ratio', to: '/tools/image-cropper' },
      { label: 'Compress file size further', to: '/tools/image-compressor' },
    ],
  },
  {
    slug: 'image-converter',
    name: 'Image Converter',
    h1: 'Convert Images Online',
    category: 'image',
    description:
      "Change an image to a different supported file format with FileRize's online image converter. Select a PNG, JPG, WebP, or static GIF image, choose an output format, and review the converted result before downloading.",
    audience: 'Anyone needing a specific image format for websites, apps, or forms.',
    keywords: ['png to jpg', 'jpg to png', 'webp converter', 'change image format'],
    icon: 'RefreshCw',
    inputFormats: ['PNG', 'JPG / JPEG', 'WebP', 'GIF'],
    outputFormats: ['PNG', 'JPG', 'WebP'],
    isAvailable: true,
    isFeatured: false,
    processingMode: 'browser',
    seo: {
      title: 'Image Converter Online – PNG, JPG & WebP | FileRize',
      description:
        'Convert PNG, JPG, WebP, and static GIF images in just a few clicks. Switch formats, adjust quality, and pick JPG background fills in your browser.',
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
        body: 'Different websites, documents, and forms expect specific image file extensions. FileRize converts between PNG, JPG, and WebP locally in your browser so you can match format requirements quickly.',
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
          'Both PNG and WebP preserve alpha transparency. JPG does not support transparency, so FileRize lets you pick a background fill color.',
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
      title: 'Image Cropper – Crop Photos Online by Aspect Ratio | FileRize',
      description:
        'Visually crop PNG, JPG, and WebP images using Freeform or locked 1:1, 4:3, and 16:9 aspect ratios locally in your browser with FileRize.',
    },
    howToSteps: [
      'Select or drop a PNG, JPG, or WebP image (up to 25 MB) onto the crop canvas.',
      'Choose an aspect preset (Freeform, 1:1, 4:3, or 16:9) and fine-tune Left Offset, Top Offset, Width, and Height sliders.',
      'Check the live Output pixel dimension readout and click Crop Image.',
      'Inspect the cropped result preview and download <name>-cropped-<W>x<H>.',
    ],
    limitations: [
      'Supports single PNG, JPG / JPEG, or WebP images up to 25 MB.',
      'Moving the Width or Height sliders directly switches the aspect preset back to Freeform.',
    ],
    editorialSections: [
      {
        heading: 'Frame Square Avatars, Thumbnails, and Widescreen Banners',
        body: 'Quickly center a portrait in a 1:1 square, trim product shots to 4:3, or prepare a 16:9 video cover without opening desktop image software. FileRize calculates output width and height in source pixels as you adjust the overlay box.',
      },
      {
        heading: 'Check Transparency and Resolution Before Saving',
        body: 'FileRize keeps your original image format (PNG, JPG, or WebP) and samples directly from the full-resolution source file rather than the scaled preview thumbnail.',
      },
    ],
    faqs: [
      {
        question: 'Does cropping reduce the resolution of the kept area?',
        answer:
          'No. FileRize draws the cropped output directly from the full-resolution source image pixels inside your selected region.',
      },
      {
        question: 'Can I lock a 1:1 or 16:9 aspect ratio?',
        answer:
          'Yes. Click the 1:1, 4:3, or 16:9 preset buttons above the preview to size the crop frame proportionally, then shift Left Offset or Top Offset to position it.',
      },
    ],
    relatedTools: ['image-resizer', 'image-compressor', 'image-converter'],
    crossLinks: [
      { label: 'Resize cropped pixels', to: '/tools/image-resizer' },
      { label: 'Compress cropped image', to: '/tools/image-compressor' },
    ],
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
      title: 'Word & Character Counter – Online Text Analyzer | FileRize',
      description:
        'Count words, characters with and without spaces, sentences, paragraphs, and estimated reading time locally in your browser with FileRize.',
    },
    howToSteps: [
      'Type or paste your essay, article, meta description, or draft into the text editor.',
      'Check live counters for Words, Characters, Without Spaces, Sentences, Paragraphs, and estimated reading time.',
      'Optionally click UPPERCASE, lowercase, Title Case, or Clean Extra Spaces to normalize your text.',
      'Click Copy to copy your updated draft or Clear to reset.',
    ],
    limitations: [
      'Reading time is an estimate assuming an average reading speed of 200 words per minute.',
      'Counts operate on plain text inside your browser session and are not saved automatically.',
    ],
    editorialSections: [
      {
        heading: 'Check Exact Character and Word Limits Before Publishing',
        body: 'Forms, ad platforms, and academic prompts frequently enforce strict word or character boundaries. Seeing total characters alongside characters without spaces makes it straightforward to stay under both limits.',
      },
      {
        heading: 'Quick Formatting Cleanups Included',
        body: 'Pasted drafts often carry double spaces or inconsistent heading capitalization. Use Clean Extra Spaces or Title Case directly inside the workspace before copying your text out.',
      },
    ],
    faqs: [
      {
        question: 'Does this count characters with and without spaces?',
        answer:
          'Yes. Characters (including spaces and line breaks) and Without Spaces are shown side by side in real time.',
      },
      {
        question: 'How is estimated reading time calculated?',
        answer:
          'Reading time divides total words by an average pace of 200 words per minute.',
      },
    ],
    relatedTools: ['json-formatter', 'qr-code-generator', 'percentage-calculator'],
    crossLinks: [
      { label: 'Format structured JSON', to: '/tools/json-formatter' },
      { label: 'Encode text into a QR code', to: '/tools/qr-code-generator' },
    ],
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
      title: 'JSON Formatter & Validator – Pretty Print & Minify | FileRize',
      description:
        'Format, validate, sort object keys alphabetically, and minify JSON payloads locally in your browser with line-level syntax errors on FileRize.',
    },
    howToSteps: [
      'Paste raw or minified JSON into Input JSON (or click Load sample JSON to test).',
      'Select indentation (2 spaces, 4 spaces, or Tabs) and optionally check Sort keys alphabetically.',
      'Click Format JSON to pretty-print or Minify JSON to strip unnecessary whitespace.',
      'Review key count and byte size, or click Copy / Save .json to export formatted.json.',
    ],
    limitations: [
      'Enforces strict RFC 8259 JSON syntax (trailing commas, single-quoted strings, and JavaScript comments are reported as syntax errors).',
      'Runs completely in browser memory; massive multi-tens-of-megabytes logs may slow down textarea rendering.',
    ],
    editorialSections: [
      {
        heading: 'Validate and Debug Payloads With Exact Error Locations',
        body: 'Compact API responses and hand-edited configuration files can break cleanly on a missing quote or stray trailing comma. FileRize parses your input in browser memory and flags line and column positions when syntax fails.',
      },
      {
        heading: 'Compare Diffs Easier With Alphabetical Key Sorting',
        body: 'Checking Sort keys alphabetically normalizes nested object keys recursively without modifying array ordering, making side-by-side payload comparisons and config audits faster.',
      },
    ],
    faqs: [
      {
        question: 'Is my API payload safe to paste here?',
        answer:
          'Yes. Parsing, sorting, formatting, and minifying happen locally inside your browser tab via standard JavaScript.',
      },
      {
        question: 'Why does valid JavaScript fail JSON validation?',
        answer:
          'Standard JSON (RFC 8259) requires double-quoted keys and strings and forbids trailing commas or comments.',
      },
    ],
    relatedTools: ['word-counter', 'qr-code-generator', 'percentage-calculator'],
    crossLinks: [
      { label: 'Analyze plain text length', to: '/tools/word-counter' },
      { label: 'Generate QR codes', to: '/tools/qr-code-generator' },
    ],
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
      title: 'QR Code Generator – PNG & SVG QR Maker | FileRize',
      description:
        'Create static PNG and SVG QR codes for URLs or text with custom size, colors, and L/M/Q/H error correction locally in your browser with FileRize.',
    },
    howToSteps: [
      'Type or paste a website URL or plain text message into URL or Text Content.',
      'Select Output Size (256, 320, 512, or 1024 px), Error Correction (L 7%, M 15%, Q 25%, or H 30%), and Foreground/Background colors.',
      'Inspect the live QR preview on the right to check contrast and density.',
      'Click Download PNG (filerize-qr.png) or Download SVG (filerize-qr.svg) for print or screen use.',
    ],
    limitations: [
      'Longer text payloads produce denser QR matrices that require larger printed dimensions to scan reliably.',
      'Low foreground-to-background contrast (such as light ink on a light background) can prevent phone cameras from decoding.',
    ],
    editorialSections: [
      {
        heading: 'Download Print-Ready SVG Vectors or Sized PNGs',
        body: 'Choose PNG at 256 px to 1024 px when embedding QR codes directly into slides, emails, or web pages. Choose SVG for posters, packaging, and flyers so the matrix scales to any print size without pixelation.',
      },
      {
        heading: 'Understanding Error Correction Levels (L, M, Q, H)',
        body: 'Higher error correction (Q at 25% or H at 30%) builds more redundancy into the QR pattern so scanners can still read slightly scuffed or curved prints, while Lower levels (L at 7% or M at 15%) keep the grid simpler for long URLs.',
      },
    ],
    faqs: [
      {
        question: 'Do generated QR codes expire?',
        answer:
          'No. FileRize encodes your URL or text directly into a static QR code with no intermediary tracking links or expiration dates.',
      },
      {
        question: 'When should I download SVG instead of PNG?',
        answer:
          'Download SVG whenever you plan to scale the QR code for print layouts, banners, or vector design tools because SVG stays crisp at every size.',
      },
    ],
    relatedTools: ['json-formatter', 'image-converter', 'word-counter'],
    crossLinks: [
      { label: 'Convert PNG to WebP/JPG', to: '/tools/image-converter' },
      { label: 'Calculate print discount/tax', to: '/tools/percentage-calculator' },
    ],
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
      title: 'Percentage & Discount Calculator – Online Math Tool | FileRize',
      description:
        'Compute X% of Y, percentage share, percentage change, and final discounted plus taxed prices accurately in your browser with FileRize.',
    },
    howToSteps: [
      'Switch between the four calculation tabs: X% of Y, X is what % of Y, % Change, or Discount & Tax.',
      'Enter your starting numbers into the labeled numeric inputs.',
      'Review the final answer and step-by-step intermediate values (such as savings, discounted subtotal, and tax added) immediately.',
    ],
    limitations: [
      'Dividing by zero (such as computing percentage share of 0 or percentage change from 0) displays a clear guard note rather than an undefined result.',
      'Negative price inputs in Discount & Tax or extreme floating-point values should be double-checked for invoicing use.',
    ],
    editorialSections: [
      {
        heading: 'Four Common Percentage Workflows in One View',
        body: 'Quickly solve everyday proportions without remembering different spreadsheet formulas: find X% of any base amount, express part X as a percentage of total Y, measure relative increase or decrease with % Change, or stack a retail discount before sales/GST tax.',
      },
      {
        heading: 'Transparent Intermediate Figures for Discounts and Tax',
        body: 'In Discount & Tax mode, FileRize applies the discount percentage first, shows the amount saved and discounted subtotal, and then computes tax on that discounted price so every step is auditable.',
      },
    ],
    faqs: [
      {
        question: 'How is percentage change calculated?',
        answer:
          'Percentage change equals ((New Value − Original Value) / |Original Value|) × 100.',
      },
      {
        question: 'In Discount & Tax mode, is tax applied before or after the discount?',
        answer:
          'Discount is subtracted from the original price first, and then the tax percentage is calculated on the discounted subtotal.',
      },
    ],
    relatedTools: ['word-counter', 'json-formatter', 'qr-code-generator'],
    crossLinks: [
      { label: 'Format numeric JSON data', to: '/tools/json-formatter' },
      { label: 'Count essay or copy length', to: '/tools/word-counter' },
    ],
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
