export type ProcessingState =
  | 'idle'
  | 'selected'
  | 'validating'
  | 'ready'
  | 'processing'
  | 'completed'
  | 'error'
  | 'resetting';

export interface FileValidationRule {
  allowedExtensions: string[];
  allowedMimeTypes: string[];
  maxSizeBytes: number;
  maxFiles: number;
  verifyMagicBytes?: boolean;
}

export interface FileValidationResult {
  validFiles: File[];
  errors: string[];
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, exp);
  return `${val >= 10 || exp === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[exp]}`;
}

export function sanitizeFilename(name: string): string {
  const cleaned = name
    .replace(/[/\\?%*:|"<>]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
  return cleaned || 'file';
}

export function deduplicateFilename(desiredName: string, existingNames: Set<string>): string {
  if (!existingNames.has(desiredName)) {
    existingNames.add(desiredName);
    return desiredName;
  }
  const dotIndex = desiredName.lastIndexOf('.');
  const base = dotIndex > 0 ? desiredName.slice(0, dotIndex) : desiredName;
  const ext = dotIndex > 0 ? desiredName.slice(dotIndex) : '';
  let counter = 2;
  while (existingNames.has(`${base}-${counter}${ext}`)) {
    counter += 1;
  }
  const unique = `${base}-${counter}${ext}`;
  existingNames.add(unique);
  return unique;
}

export function getExtension(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot >= 0 ? filename.slice(dot + 1).toLowerCase() : '';
}

export function matchesSignature(bytes: Uint8Array, kind: 'pdf' | 'png' | 'jpg' | 'webp' | 'gif'): boolean {
  if (bytes.length < 4) return false;
  switch (kind) {
    case 'pdf':
      // %PDF
      return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
    case 'png':
      // 89 50 4E 47
      return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    case 'jpg':
      // FF D8 FF
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'gif':
      // GIF8
      return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
    case 'webp':
      // RIFF....WEBP
      if (bytes.length < 12) return false;
      return (
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
  }
}

function expectedKindFromExtOrMime(ext: string, mime: string): 'pdf' | 'png' | 'jpg' | 'webp' | 'gif' | null {
  if (ext === 'pdf' || mime === 'application/pdf') return 'pdf';
  if (ext === 'png' || mime === 'image/png') return 'png';
  if (ext === 'jpg' || ext === 'jpeg' || mime === 'image/jpeg') return 'jpg';
  if (ext === 'webp' || mime === 'image/webp') return 'webp';
  if (ext === 'gif' || mime === 'image/gif') return 'gif';
  return null;
}

export async function validateFiles(
  incoming: File[],
  rule: FileValidationRule,
  existingCount = 0,
): Promise<FileValidationResult> {
  const validFiles: File[] = [];
  const errors: string[] = [];

  if (incoming.length === 0) {
    return { validFiles, errors };
  }

  for (const file of incoming) {
    if (existingCount + validFiles.length >= rule.maxFiles) {
      errors.push(`Maximum ${rule.maxFiles} file${rule.maxFiles === 1 ? '' : 's'} allowed.`);
      break;
    }

    if (file.size === 0) {
      errors.push(`"${file.name}" is empty (0 bytes) and cannot be processed.`);
      continue;
    }

    if (file.size > rule.maxSizeBytes) {
      errors.push(
        `"${file.name}" (${formatBytes(file.size)}) exceeds the ${formatBytes(rule.maxSizeBytes)} limit.`,
      );
      continue;
    }

    const ext = getExtension(file.name);
    const mime = (file.type || '').toLowerCase();
    const extOk = rule.allowedExtensions.includes(ext);
    const mimeOk = mime === '' ? extOk : rule.allowedMimeTypes.includes(mime);

    if (!extOk || !mimeOk) {
      errors.push(
        `"${file.name}" is not a supported format. Allowed: ${rule.allowedExtensions
          .map((e) => e.toUpperCase())
          .join(', ')}.`,
      );
      continue;
    }

    if (rule.verifyMagicBytes !== false) {
      const kind = expectedKindFromExtOrMime(ext, mime);
      if (kind) {
        const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
        if (!matchesSignature(header, kind)) {
          errors.push(
            `"${file.name}" does not match a valid ${kind.toUpperCase()} file signature and may be corrupted or renamed.`,
          );
          continue;
        }
      }
    }

    validFiles.push(file);
  }

  return { validFiles, errors };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = sanitizeFilename(filename);
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
