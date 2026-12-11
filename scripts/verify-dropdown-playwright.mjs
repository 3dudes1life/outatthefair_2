import { createServer } from 'node:http';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { resolve, extname, dirname, join } from 'node:path';
import { chromium } from 'playwright';

const root = resolve('.');
const port = 4190;
const base = 'http://127.0.0.1:' + port;
const output = process.env.LEGACY_SCREENSHOT_DIR || '';
const pages = [
  ['home', '/'],
  ['story', '/history/'],
  ['memories', '/photos/'],
  ['pennants', '/pennants/'],
  ['dabby', '/dabby/'],
  ['contact', '/contact/']
];
const redirects = ['/about/', '/californiafairs/', '/faq/', '/giveaways/', '/locations/', '/participate/', '/riversidecountyfair/', '/sdfair/', '/orangecountyfair/', '/tvsfa/'];
const types = { '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, base).pathname);
  let file = resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
  if (!file.startsWith(root)) { response.writeHead(403).end(); return; }
  try { if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html'); response.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); response.end(await readFile(file)); }
  catch { response.writeHead(404).end('Not found'); }
});
const start = () => new Promise(done => server.listen(port, '127.0.0.1', done));
const stop = () => new Promise(done => server.close(done));
try {
  if (output) await mkdir(output, { recursive: true });
  await start();
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    for (const [name, route] of pages) {
      await page.goto(base + route, { waitUntil: 'networkidle' });
      if (await page.locator('body').evaluate(element => document.documentElement.scrollWidth > window.innerWidth)) throw new Error(name + ' has horizontal overflow at ' + width + 'px.');
      if (await page.locator('img').count()) {
        const broken = await page.locator('img').evaluateAll(images => images.filter(image => !image.complete || image.naturalWidth === 0).length);
        if (broken) throw new Error(name + ' has broken local image references.');
      }
      if (output) await page.screenshot({ path: join(output, name + '-' + width + '.png'), fullPage: true });
    }
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    if (width === 390) { await page.locator('[data-legacy-toggle]').click(); if (!await page.locator('[data-legacy-links]').evaluate(element => element.classList.contains('open'))) throw new Error('Mobile menu did not open.'); }
    await page.close();
  }
  for (const route of redirects) {
    const page = await browser.newPage();
    await page.goto(base + route, { waitUntil: 'networkidle' });
    if (new URL(page.url()).pathname === route) throw new Error('Retirement redirect did not leave ' + route + '.');
    await page.close();
  }
  await browser.close();
  if (errors.length) throw new Error('Browser errors: ' + errors.join(' | '));
  console.log('Verified six permanent pages, mobile navigation, local assets, redirect behavior, and desktop/mobile screenshots.');
} finally { await stop(); }
