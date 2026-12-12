import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const distDir = resolve(import.meta.dirname, '..', 'dist');
const distIndexPath = resolve(distDir, 'index.html');
const distAssetsPath = resolve(distDir, 'assets');
const installCommand =
  'curl -fsSL https://upload.iris.to/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/releases%2Fhashtree/latest/install.sh | sh';
const legacyGithubInstallPattern = 'https://github.com/mmalmi/hashtree/releases/latest/download/';

test('portable hashtree.cc build uses relative asset URLs', () => {
  const html = readFileSync(distIndexPath, 'utf8');

  assert(!html.includes('src="/assets/'), 'expected script asset path to be relative');
  assert(!html.includes('href="/assets/'), 'expected stylesheet asset path to be relative');
  assert(!html.includes('href="/manifest.webmanifest"'), 'expected manifest path to be relative');
  assert(!html.includes('crossorigin'), 'expected crossorigin hints to be stripped for htree delivery');
  assert(!html.includes('modulepreload'), 'expected modulepreload hints to be stripped for htree delivery');
});

test('portable hashtree.cc build ships the canonical install command', () => {
  const bundle = readdirSync(distAssetsPath)
    .filter((entry) => entry.endsWith('.js'))
    .map((entry) => readFileSync(resolve(distAssetsPath, entry), 'utf8'))
    .join('\n');

  assert(bundle.includes(installCommand), 'expected built bundle to contain the install.sh bootstrap command');
  assert(!bundle.includes(legacyGithubInstallPattern), 'expected built bundle to avoid the legacy GitHub release download command');
  assert(bundle.includes('| sh -s -- /usr/local/bin'), 'expected system-wide install note to pass args via sh -s --');
  assert(bundle.includes('htree push &lt;cid|nhash&gt;'), 'expected htree push command to document required <cid|nhash> argument');
  assert(bundle.includes('create, list, view, comment, merge, close, reopen, draft'), 'expected htree pr subcommands to match hashtree-cli');
  assert(bundle.includes('list, view, create, comment, resolve, close, reopen'), 'expected htree issue subcommands to match hashtree-cli');
});

test('portable hashtree.cc build ships a minimal llms.txt pointing to canonical hashtree README', () => {
  const llmsTxt = readFileSync(resolve(distDir, 'llms.txt'), 'utf8');

  assert(!existsSync(resolve(distDir, 'agents.md')), 'expected no duplicated agents.md copy');
  assert(
    llmsTxt.includes('https://raw.githubusercontent.com/mmalmi/hashtree/master/README.md'),
    'expected llms.txt to link the canonical hashtree README',
  );
  assert(
    llmsTxt.includes('https://raw.githubusercontent.com/mmalmi/hashtree/master/plugins/hashtree-git/README.md'),
    'expected llms.txt to link the canonical agent plugin README',
  );
  assert(llmsTxt.includes('https://ngit.dev/install'), 'expected llms.txt to link ngit');
});

test('portable hashtree.cc build includes the Iris: The Freedom Toolkit footer link', () => {
  const bundle = readdirSync(distAssetsPath)
    .filter((entry) => entry.endsWith('.js'))
    .map((entry) => readFileSync(resolve(distAssetsPath, entry), 'utf8'))
    .join('\n');

  assert(bundle.includes('Iris: The Freedom Toolkit'), 'expected built bundle to include Iris: The Freedom Toolkit label');
  assert(bundle.includes('https://iris.to'), 'expected built bundle to include https://iris.to fallback');
  assert(bundle.includes('.iris.localhost'), 'expected built bundle to resolve native htree iris-apps origin');
  assert(bundle.includes('Iris Drive'), 'expected built bundle to reference Iris Drive');
  assert(bundle.includes('https://drive.iris.to'), 'expected built bundle to link to https://drive.iris.to');
  assert(!bundle.includes('Iris Files'), 'expected built bundle to omit retired Iris Files name');
  assert(!bundle.includes('https://files.iris.to'), 'expected built bundle to omit retired files.iris.to URL');
});

test('iris toolkit link resolves web and Hashtree origins', async () => {
  const {
    IRIS_APPS_HTREE_URL,
    IRIS_APPS_OWNER_NPUB,
    IRIS_TOOLKIT_WEB_URL,
    resolveIrisToolkitLink,
  } = await import('../src/lib/irisToolkitLink.ts');

  assert.deepEqual(
    resolveIrisToolkitLink(
      { protocol: 'https:', hostname: 'hashtree.cc', port: '' },
      { openWebInNewTab: true },
    ),
    { href: IRIS_TOOLKIT_WEB_URL, target: '_blank', rel: 'noopener' },
  );
  assert.deepEqual(
    resolveIrisToolkitLink(
      {
        protocol: 'http:',
        hostname: `hashtree-cc-site.${IRIS_APPS_OWNER_NPUB}.iris.localhost`,
        port: '17321',
      },
      { openWebInNewTab: true },
    ),
    { href: `http://sites.${IRIS_APPS_OWNER_NPUB}.iris.localhost:17321/` },
  );
  assert.deepEqual(
    resolveIrisToolkitLink(
      { protocol: 'htree:', hostname: IRIS_APPS_OWNER_NPUB },
      { openWebInNewTab: true },
    ),
    { href: IRIS_APPS_HTREE_URL },
  );
  assert.deepEqual(
    resolveIrisToolkitLink(
      { protocol: 'https:', hostname: 'abc123.hashtree.cc', port: '' },
      { isFramed: true, openWebInNewTab: true },
    ),
    { href: IRIS_TOOLKIT_WEB_URL, target: '_top' },
  );
});
