export const HTREE_SANDBOX_CSP = "sandbox; default-src 'none'";
export const HTREE_SAFE_MEDIA_CSP = "script-src 'none'; frame-ancestors 'self'";

const SAFE_INLINE_MIME_TYPES = new Set([
  // Raster images (never image/svg+xml)
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/avif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'image/bmp',
  // Video
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
  // Audio
  'audio/mpeg',
  'audio/wav',
  'audio/flac',
  'audio/mp4',
  'audio/aac',
  'audio/opus',
  'audio/ogg',
  'audio/webm',
  // Safe document & plain data
  'application/pdf',
  'text/plain',
  'application/json',
]);

const SAFE_ARCHIVE_MIME_TYPES = new Set([
  'application/zip',
  'application/gzip',
  'application/x-tar',
  'application/x-7z-compressed',
  'application/x-bzip2',
  'application/x-xz',
]);

const MIME_ALIASES: Record<string, string> = {
  'audio/mp3': 'audio/mpeg',
  'audio/x-wav': 'audio/wav',
  'image/jpg': 'image/jpeg',
  'application/x-gzip': 'application/gzip',
  'application/x-zip-compressed': 'application/zip',
};

const SAFE_EXTENSION_MIME_MAP: Record<string, string> = {
  // Raster images
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  ico: 'image/x-icon',
  bmp: 'image/bmp',
  avif: 'image/avif',
  // Video
  mp4: 'video/mp4',
  webm: 'video/webm',
  ogg: 'video/ogg',
  mov: 'video/quicktime',
  avi: 'video/x-msvideo',
  mkv: 'video/x-matroska',
  // Audio
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  flac: 'audio/flac',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  opus: 'audio/opus',
  oga: 'audio/ogg',
  // Safe document & plain data
  pdf: 'application/pdf',
  txt: 'text/plain',
  json: 'application/json',
  // Archives
  zip: 'application/zip',
  gz: 'application/gzip',
  tar: 'application/x-tar',
  '7z': 'application/x-7z-compressed',
  bz2: 'application/x-bzip2',
  xz: 'application/x-xz',
};

export interface HtreeRequestPolicy {
  mimeType: string;
  forceAttachment: boolean;
  downgradeToBinary: boolean;
}

export interface HardenHtreeHeadersOptions {
  filePath?: string | null;
  forceAttachment?: boolean;
  downgradeToBinary?: boolean;
  status?: number;
}

function getFileExtension(path: string): string {
  const base = path.split(/[\\/]/).pop() ?? '';
  const dotIndex = base.lastIndexOf('.');
  if (dotIndex <= 0 || dotIndex === base.length - 1) {
    return '';
  }
  return base.slice(dotIndex + 1).toLowerCase();
}

function parseBaseMimeType(value: string | null | undefined): string {
  const raw = `${value ?? ''}`;
  if (/[\r\n\0]/.test(raw)) {
    return '';
  }
  const base = raw.split(';')[0]?.trim().toLowerCase() ?? '';
  return MIME_ALIASES[base] ?? base;
}

function encodeRfc5987ValueChars(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function extractFilenameFromPath(filePath?: string | null): string {
  const segments = `${filePath ?? ''}`
    .split(/[\\/]/)
    .map((segment) => segment.trim())
    .filter(Boolean);
  return segments.at(-1) ?? 'file';
}

function extractFilenameFromDisposition(disposition: string): string | null {
  const trimmed = disposition.trim();
  const fullQuotedMatch = /(?:^|;)\s*filename\s*=\s*"([\s\S]*)"\s*$/i.exec(trimmed);
  if (fullQuotedMatch?.[1] !== undefined) {
    return fullQuotedMatch[1];
  }
  const quotedMatch = /(?:^|;)\s*filename\s*=\s*"([^"]*)"/i.exec(trimmed);
  if (quotedMatch?.[1] !== undefined) {
    return quotedMatch[1];
  }
  const bareMatch = /(?:^|;)\s*filename\s*=\s*([^;\r\n]+)/i.exec(trimmed);
  if (bareMatch?.[1] !== undefined) {
    return bareMatch[1].trim();
  }
  return null;
}

export function isSameOriginHtreeRequest(
  requestUrl: string | URL,
  serviceWorkerOrigin: string,
): boolean {
  try {
    const parsed = typeof requestUrl === 'string' ? new URL(requestUrl) : requestUrl;
    return parsed.origin !== 'null' && parsed.origin === serviceWorkerOrigin;
  } catch {
    return false;
  }
}

export function guessMimeType(path: string): string {
  const ext = getFileExtension(path);
  return SAFE_EXTENSION_MIME_MAP[ext] ?? 'application/octet-stream';
}

export function normalizeMimeType(value: string | null | undefined): string | null {
  const base = parseBaseMimeType(value);
  if (!base) {
    return null;
  }
  if (
    SAFE_INLINE_MIME_TYPES.has(base) ||
    SAFE_ARCHIVE_MIME_TYPES.has(base) ||
    base === 'application/octet-stream'
  ) {
    return base;
  }
  return null;
}

export function resolveHtreeRequestPolicy(
  filePath: string,
  requestedMimeType?: string | null,
  explicitDownload = false,
): HtreeRequestPolicy {
  const trimmedRequested = `${requestedMimeType ?? ''}`.trim();
  let mimeType: string;
  let downgradeToBinary = false;

  if (trimmedRequested) {
    const normalized = normalizeMimeType(trimmedRequested);
    if (normalized) {
      mimeType = normalized;
    } else {
      mimeType = 'application/octet-stream';
      downgradeToBinary = true;
    }
  } else {
    mimeType = guessMimeType(filePath);
  }

  const forceAttachment =
    explicitDownload || downgradeToBinary || !SAFE_INLINE_MIME_TYPES.has(mimeType);
  return {
    mimeType,
    forceAttachment,
    downgradeToBinary,
  };
}

export function sanitizeAttachmentFilename(filePath?: string | null): string {
  const rawName = extractFilenameFromPath(filePath);
  const cleaned = rawName.replace(/[\x00-\x1f\x7f"\\/;]/g, '_').trim();
  if (!cleaned || /^\.+$/.test(cleaned)) {
    return 'file';
  }
  return cleaned;
}

export function buildAttachmentContentDisposition(filePath?: string | null): string {
  const safeName = sanitizeAttachmentFilename(filePath);
  const asciiName =
    safeName.replace(/[^\x20-\x7e]/g, '_').replace(/^\.+$/, 'file') || 'file';
  if (asciiName === safeName) {
    return `attachment; filename="${asciiName}"`;
  }
  return `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeRfc5987ValueChars(safeName)}`;
}

export function hardenHtreeResponseHeaders(
  headers: Headers,
  options: HardenHtreeHeadersOptions = {},
): Headers {
  headers.delete('Access-Control-Allow-Origin');
  headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  headers.set('X-Content-Type-Options', 'nosniff');

  const isErrorResponse = typeof options.status === 'number' && options.status >= 400;
  const rawContentType = headers.get('Content-Type');
  const baseMime = parseBaseMimeType(rawContentType);
  const existingDisposition = headers.get('Content-Disposition');

  const allowSafeInline =
    !options.downgradeToBinary && SAFE_INLINE_MIME_TYPES.has(baseMime);
  const allowSafeArchive =
    !options.downgradeToBinary && SAFE_ARCHIVE_MIME_TYPES.has(baseMime);

  if (allowSafeInline) {
    if (
      baseMime === 'text/plain' &&
      /;\s*charset\s*=\s*utf-?8\b/i.test(rawContentType ?? '')
    ) {
      headers.set('Content-Type', 'text/plain; charset=utf-8');
    } else {
      headers.set('Content-Type', baseMime);
    }

    headers.set(
      'Content-Security-Policy',
      isErrorResponse || options.forceAttachment ? HTREE_SANDBOX_CSP : HTREE_SAFE_MEDIA_CSP,
    );

    if ((options.forceAttachment && !isErrorResponse) || existingDisposition) {
      const dispositionName = existingDisposition
        ? extractFilenameFromDisposition(existingDisposition) ?? options.filePath
        : options.filePath;
      headers.set('Content-Disposition', buildAttachmentContentDisposition(dispositionName));
    }
    return headers;
  }

  headers.set('Content-Type', allowSafeArchive ? baseMime : 'application/octet-stream');
  headers.set('Content-Security-Policy', HTREE_SANDBOX_CSP);

  if (!isErrorResponse || existingDisposition) {
    const dispositionName = existingDisposition
      ? extractFilenameFromDisposition(existingDisposition) ?? options.filePath
      : options.filePath;
    headers.set('Content-Disposition', buildAttachmentContentDisposition(dispositionName));
  }

  return headers;
}

export function hardenHtreeResponse(
  response: Response,
  options: Omit<HardenHtreeHeadersOptions, 'status'> = {},
): Response {
  if (response.type === 'opaque' || response.type === 'opaqueredirect') {
    return response;
  }
  const headers = new Headers(response.headers);
  hardenHtreeResponseHeaders(headers, {
    ...options,
    status: response.status,
  });
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function createHardenedErrorResponse(message: string, status: number): Response {
  const headers = new Headers({
    'Content-Type': 'text/plain; charset=utf-8',
  });
  hardenHtreeResponseHeaders(headers, { status });
  return new Response(message, { status, headers });
}
