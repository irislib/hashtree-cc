import { createHash } from 'node:crypto';
import { test, expect } from './fixtures';

const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

const MINIMAL_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n',
  'utf8',
);

function mockBlossom(
  page: import('@playwright/test').Page,
  expectedHash: string,
  content: Buffer,
) {
  return Promise.all([
    page.route('https://*/upload', async (route) => {
      if (route.request().method() === 'PUT') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ sha256: expectedHash, size: content.length }),
        });
      } else {
        await route.continue();
      }
    }),
    page.route(`https://*/${expectedHash}**`, async (route) => {
      if (route.request().method() === 'HEAD') {
        await route.fulfill({ status: 404 });
      } else if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/octet-stream',
          body: content,
        });
      } else {
        await route.continue();
      }
    }),
  ]);
}

async function uploadAndGetNhash(
  page: import('@playwright/test').Page,
  name: string,
  mimeType: string,
  buffer: Buffer,
): Promise<string> {
  const expectedHash = createHash('sha256').update(buffer).digest('hex');
  await mockBlossom(page, expectedHash, buffer);
  await page.goto('/');
  await page.getByTestId('file-input').setInputFiles({ name, mimeType, buffer });
  await expect(page.getByTestId('file-viewer')).toBeVisible({ timeout: 10000 });
  const nhash = await page.evaluate(() => {
    const match = window.location.hash.match(/^#\/([^/]+)\//);
    return match?.[1] ?? null;
  });
  expect(nhash).toBeTruthy();
  return nhash!;
}

test('service worker hardens active file extensions and untrusted htree_t overrides', async ({ page }) => {
  const htmlBytes = Buffer.from('<!doctype html><script>window.__xss=1</script>', 'utf8');
  const nhash = await uploadAndGetNhash(page, 'payload.html', 'text/html', htmlBytes);
  await expect(page.getByTestId('viewer-text')).toContainText('<script>window.__xss=1</script>');

  const probes = await page.evaluate(async (hash) => {
    const urls = [
      `/htree/${hash}/payload.html`,
      `/htree/${hash}/payload.svg`,
      `/htree/${hash}/payload.js`,
      `/htree/${hash}/safe.png?htree_t=text%2Fhtml`,
      `/htree/${hash}/safe.png?htree_t=image%2Fsvg%2Bxml`,
      `/htree/${hash}/safe.txt?htree_t=application%2Fjavascript`,
    ];
    const results = [];
    for (const url of urls) {
      const response = await fetch(url);
      results.push({
        url,
        status: response.status,
        contentType: response.headers.get('content-type'),
        contentDisposition: response.headers.get('content-disposition'),
        csp: response.headers.get('content-security-policy'),
        nosniff: response.headers.get('x-content-type-options'),
        corp: response.headers.get('cross-origin-resource-policy'),
        acao: response.headers.get('access-control-allow-origin'),
      });
    }
    return results;
  }, nhash);

  for (const probe of probes) {
    expect(probe.status, probe.url).toBe(200);
    expect(probe.contentType, probe.url).toBe('application/octet-stream');
    expect(probe.contentDisposition, probe.url).toMatch(/^attachment; filename="/);
    expect(probe.csp, probe.url).toBe("sandbox; default-src 'none'");
    expect(probe.nosniff, probe.url).toBe('nosniff');
    expect(probe.corp, probe.url).toBe('same-origin');
    expect(probe.acao, probe.url).toBeNull();
  }
});

test('service worker serves safe png and pdf with nosniff, CORP same-origin, and safe CSP', async ({ page }) => {
  const pngNhash = await uploadAndGetNhash(page, 'pixel.png', 'image/png', ONE_PIXEL_PNG);
  await expect(page.getByTestId('viewer-image')).toBeVisible();

  const pdfNhash = await uploadAndGetNhash(page, 'sample.pdf', 'application/pdf', MINIMAL_PDF);
  await expect(page.getByTestId('viewer-pdf')).toBeVisible();

  const [pngHeaders, pdfHeaders] = await page.evaluate(
    async ({ pngHash, pdfHash }) => {
      const readHeaders = async (url: string) => {
        const response = await fetch(url);
        return {
          status: response.status,
          contentType: response.headers.get('content-type'),
          contentDisposition: response.headers.get('content-disposition'),
          csp: response.headers.get('content-security-policy'),
          nosniff: response.headers.get('x-content-type-options'),
          corp: response.headers.get('cross-origin-resource-policy'),
          acao: response.headers.get('access-control-allow-origin'),
        };
      };
      return [
        await readHeaders(`/htree/${pngHash}/pixel.png?htree_t=image%2Fpng`),
        await readHeaders(`/htree/${pdfHash}/sample.pdf?htree_t=application%2Fpdf`),
      ];
    },
    { pngHash: pngNhash, pdfHash: pdfNhash },
  );

  expect(pngHeaders.status).toBe(200);
  expect(pngHeaders.contentType).toBe('image/png');
  expect(pngHeaders.contentDisposition).toBeNull();
  expect(pngHeaders.csp).toBe("script-src 'none'; frame-ancestors 'self'");
  expect(pngHeaders.nosniff).toBe('nosniff');
  expect(pngHeaders.corp).toBe('same-origin');
  expect(pngHeaders.acao).toBeNull();

  expect(pdfHeaders.status).toBe(200);
  expect(pdfHeaders.contentType).toBe('application/pdf');
  expect(pdfHeaders.contentDisposition).toBeNull();
  expect(pdfHeaders.csp).toBe("script-src 'none'; frame-ancestors 'self'");
  expect(pdfHeaders.nosniff).toBe('nosniff');
  expect(pdfHeaders.corp).toBe('same-origin');
  expect(pdfHeaders.acao).toBeNull();
});

test('FileViewer treats .svg files as downloads instead of inline image previews', async ({ page }) => {
  const svgBytes = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" onload="window.__svgXss=1"><circle r="10"/></svg>',
    'utf8',
  );
  await uploadAndGetNhash(page, 'icon.svg', 'image/svg+xml', svgBytes);
  await expect(page.getByTestId('viewer-download')).toBeVisible();
  await expect(page.getByTestId('viewer-image')).toHaveCount(0);
});
