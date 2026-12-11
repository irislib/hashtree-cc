import assert from 'node:assert/strict';
import test from 'node:test';

import {
  HTREE_SAFE_MEDIA_CSP,
  HTREE_SANDBOX_CSP,
  buildAttachmentContentDisposition,
  createHardenedErrorResponse,
  guessMimeType,
  hardenHtreeResponse,
  hardenHtreeResponseHeaders,
  isSameOriginHtreeRequest,
  normalizeMimeType,
  resolveHtreeRequestPolicy,
  sanitizeAttachmentFilename,
} from '../src/lib/swHtreeSecurity.ts';

function simulateSwResponse(
  filePath,
  { htreeT = null, download = false, workerHeaders = {} } = {},
) {
  const policy = resolveHtreeRequestPolicy(filePath, htreeT, download);
  const raw = new Response('payload', {
    status: 200,
    headers: {
      'Content-Type': policy.mimeType,
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Resource-Policy': 'cross-origin',
      ...workerHeaders,
    },
  });
  return hardenHtreeResponse(raw, {
    filePath,
    forceAttachment: policy.forceAttachment,
    downgradeToBinary: policy.downgradeToBinary,
  });
}

test('isSameOriginHtreeRequest allows only matching non-opaque origin', () => {
  assert.equal(
    isSameOriginHtreeRequest('https://hashtree.cc/htree/nhash1abc/file.png', 'https://hashtree.cc'),
    true,
  );
  assert.equal(
    isSameOriginHtreeRequest('https://evil.example/htree/nhash1abc/file.png', 'https://hashtree.cc'),
    false,
  );
  assert.equal(
    isSameOriginHtreeRequest('http://hashtree.cc/htree/nhash1abc/file.png', 'https://hashtree.cc'),
    false,
  );
  assert.equal(
    isSameOriginHtreeRequest('https://hashtree.cc:8443/htree/nhash1abc/file.png', 'https://hashtree.cc'),
    false,
  );
  assert.equal(isSameOriginHtreeRequest('data:text/html,hi', 'null'), false);
});

test('guessMimeType allows safe non-active types and downgrades active/unknown extensions', () => {
  assert.equal(guessMimeType('photo.png'), 'image/png');
  assert.equal(guessMimeType('dir/PHOTO.JPG'), 'image/jpeg');
  assert.equal(guessMimeType('anim.webp'), 'image/webp');
  assert.equal(guessMimeType('anim.avif'), 'image/avif');
  assert.equal(guessMimeType('clip.mp4'), 'video/mp4');
  assert.equal(guessMimeType('track.mp3'), 'audio/mpeg');
  assert.equal(guessMimeType('doc.pdf'), 'application/pdf');
  assert.equal(guessMimeType('notes.txt'), 'text/plain');
  assert.equal(guessMimeType('data.json'), 'application/json');
  assert.equal(guessMimeType('bundle.zip'), 'application/zip');
  assert.equal(guessMimeType('bundle.tar.gz'), 'application/gzip');

  for (const activeOrUnknown of [
    'index.html',
    'page.htm',
    'page.xhtml',
    'vector.svg',
    'vector.svgz',
    'app.js',
    'app.mjs',
    'style.css',
    'feed.xml',
    'sheet.xsl',
    'png',
    '.png',
    'file.unknown',
  ]) {
    assert.equal(
      guessMimeType(activeOrUnknown),
      'application/octet-stream',
      `expected ${activeOrUnknown} to resolve to application/octet-stream`,
    );
  }
});

test('normalizeMimeType enforces strict safe allowlist and rejects active MIME types', () => {
  assert.equal(normalizeMimeType('image/png'), 'image/png');
  assert.equal(normalizeMimeType('IMAGE/JPEG; charset=binary'), 'image/jpeg');
  assert.equal(normalizeMimeType('application/pdf'), 'application/pdf');
  assert.equal(normalizeMimeType('audio/mp3'), 'audio/mpeg');
  assert.equal(normalizeMimeType('audio/x-wav'), 'audio/wav');
  assert.equal(normalizeMimeType('text/plain'), 'text/plain');
  assert.equal(normalizeMimeType('application/json'), 'application/json');
  assert.equal(normalizeMimeType('application/zip'), 'application/zip');
  assert.equal(normalizeMimeType('application/octet-stream'), 'application/octet-stream');

  for (const disallowed of [
    '',
    '   ',
    null,
    undefined,
    'text/html',
    'text/html; charset=utf-8',
    'application/xhtml+xml',
    'image/svg+xml',
    'image/svg+xml; charset=utf-8',
    'application/xml',
    'text/xml',
    'text/xsl',
    'application/xslt+xml',
    'application/atom+xml',
    'text/custom+html',
    'application/javascript',
    'text/javascript',
    'application/x-javascript',
    'text/ecmascript',
    'application/ecmascript',
    'text/css',
    'text/markdown',
    'image/png\r\nX-Injected: 1',
    'application/x-unknown',
  ]) {
    assert.equal(
      normalizeMimeType(disallowed),
      null,
      `expected normalizeMimeType(${JSON.stringify(disallowed)}) to be rejected`,
    );
  }
});

test('untrusted ?htree_t= overrides for active types are downgraded to binary attachments with sandbox CSP', () => {
  for (const { filePath, htreeT, expectedName } of [
    { filePath: 'photo.png', htreeT: 'text/html', expectedName: 'photo.png' },
    { filePath: 'notes.txt', htreeT: 'text/html; charset=utf-8', expectedName: 'notes.txt' },
    { filePath: 'photo.png', htreeT: 'image/svg+xml', expectedName: 'photo.png' },
    { filePath: 'doc.pdf', htreeT: 'application/xhtml+xml', expectedName: 'doc.pdf' },
    { filePath: 'data.json', htreeT: 'application/javascript', expectedName: 'data.json' },
    { filePath: 'file.bin', htreeT: 'text/xsl', expectedName: 'file.bin' },
    { filePath: 'file.bin', htreeT: 'application/rdf+xml', expectedName: 'file.bin' },
    { filePath: 'file.bin', htreeT: 'text/vendor+html', expectedName: 'file.bin' },
  ]) {
    const response = simulateSwResponse(filePath, { htreeT });
    assert.equal(response.headers.get('content-type'), 'application/octet-stream');
    assert.equal(
      response.headers.get('content-disposition'),
      `attachment; filename="${expectedName}"`,
    );
    assert.equal(response.headers.get('content-security-policy'), HTREE_SANDBOX_CSP);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(response.headers.get('access-control-allow-origin'), null);
  }
});

test('active file extensions (.html, .svg, .js, .xml, .xsl) are downgraded and sandboxed', () => {
  for (const fileName of ['evil.html', 'icon.svg', 'script.js', 'feed.xml', 'style.xsl']) {
    const response = simulateSwResponse(fileName);
    assert.equal(response.headers.get('content-type'), 'application/octet-stream');
    assert.equal(
      response.headers.get('content-disposition'),
      `attachment; filename="${fileName}"`,
    );
    assert.equal(response.headers.get('content-security-policy'), HTREE_SANDBOX_CSP);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(response.headers.get('access-control-allow-origin'), null);
  }
});

test('hardenHtreeResponseHeaders downgrades active worker Content-Type headers directly', () => {
  for (const activeType of [
    'text/html',
    'text/html; charset=utf-8',
    'image/svg+xml',
    'application/xhtml+xml',
    'application/xml',
    'text/xml',
    'text/xsl',
    'application/mathml+xml',
    'text/foo+html',
    'application/javascript',
    'text/javascript',
    'application/ecmascript',
    'text/ecmascript',
  ]) {
    const headers = new Headers({
      'Content-Type': activeType,
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Resource-Policy': 'cross-origin',
      'Content-Disposition': 'inline; filename="payload.html"',
    });
    hardenHtreeResponseHeaders(headers, { filePath: 'payload.html' });
    assert.equal(headers.get('content-type'), 'application/octet-stream');
    assert.equal(headers.get('content-disposition'), 'attachment; filename="payload.html"');
    assert.equal(headers.get('content-security-policy'), HTREE_SANDBOX_CSP);
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.equal(headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(headers.get('access-control-allow-origin'), null);
  }
});

test('application/pdf, image/png, video/mp4 work inline with nosniff, CORP same-origin, and safe CSP', () => {
  for (const { filePath, htreeT, expectedMime } of [
    { filePath: 'document.pdf', htreeT: 'application/pdf', expectedMime: 'application/pdf' },
    { filePath: 'document.pdf', htreeT: null, expectedMime: 'application/pdf' },
    { filePath: 'photo.png', htreeT: 'image/png', expectedMime: 'image/png' },
    { filePath: 'photo.png', htreeT: null, expectedMime: 'image/png' },
    { filePath: 'demo.mp4', htreeT: 'video/mp4', expectedMime: 'video/mp4' },
    { filePath: 'notes.txt', htreeT: null, expectedMime: 'text/plain' },
    { filePath: 'data.json', htreeT: null, expectedMime: 'application/json' },
  ]) {
    const response = simulateSwResponse(filePath, { htreeT });
    assert.equal(response.headers.get('content-type'), expectedMime);
    assert.equal(response.headers.get('content-disposition'), null);
    assert.equal(response.headers.get('content-security-policy'), HTREE_SAFE_MEDIA_CSP);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(response.headers.get('access-control-allow-origin'), null);
  }
});

test('explicit download=1 on safe media sets sanitized attachment disposition and sandbox CSP', () => {
  const response = simulateSwResponse('photo.png', { htreeT: 'image/png', download: true });
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(response.headers.get('content-disposition'), 'attachment; filename="photo.png"');
  assert.equal(response.headers.get('content-security-policy'), HTREE_SANDBOX_CSP);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('cross-origin-resource-policy'), 'same-origin');
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});

test('attachment filename sanitization strips control chars, quotes, path traversal, and supports Unicode', () => {
  assert.equal(sanitizeAttachmentFilename('../../dir/evil"name\r\n;x.html'), 'evil_name___x.html');
  assert.equal(sanitizeAttachmentFilename('..'), 'file');
  assert.equal(sanitizeAttachmentFilename(''), 'file');

  const unicodeDisposition = buildAttachmentContentDisposition('notes—日本語.html');
  assert.match(unicodeDisposition, /^attachment; filename="notes____\.html"; filename\*=UTF-8''/);
  const headers = new Headers();
  headers.set('Content-Disposition', unicodeDisposition);
  assert.equal(headers.get('content-disposition'), unicodeDisposition);
});

test('error responses are hardened with nosniff, CORP same-origin, sandbox CSP, and no ACAO', () => {
  for (const status of [500, 501, 503]) {
    const response = createHardenedErrorResponse('Worker unavailable', status);
    assert.equal(response.status, status);
    assert.equal(response.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.equal(response.headers.get('content-security-policy'), HTREE_SANDBOX_CSP);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(response.headers.get('access-control-allow-origin'), null);
  }
});
