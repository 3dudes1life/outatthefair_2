import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve('.');
const pages = ['index.html', 'history/index.html', 'photos/index.html', 'pennants/index.html', 'dabby/index.html', 'contact/index.html'];
const required = {
  'index.html': ['15 Years of Pride.', 'A Lifetime of Memories.', 'Our final thank-you belongs to you.', '2011–2026'],
  'history/index.html': ['2011', '2026', 'completed its journey'],
  'photos/index.html': ['Historical photo albums', 'imgur.com'],
  'pennants/index.html': ['permanent educational resource', 'Progress'],
  'dabby/index.html': ["Dabby's Happily Ever After", 'dabby-official.png'],
  'contact/index.html': ['retired in 2026', 'OATF@outatinc.com']
};
let failed = false;
for (const page of pages) {
  const file = resolve(root, page);
  if (!existsSync(file)) { console.error('Missing permanent page: ' + page); failed = true; continue; }
  const html = readFileSync(file, 'utf8');
  for (const marker of ['<title>', 'name="description"', 'canonical', 'id="main"']) if (!html.includes(marker)) { console.error(page + ': missing ' + marker); failed = true; }
  for (const text of required[page]) if (!html.includes(text)) { console.error(page + ': missing ' + text); failed = true; }
  if (html.includes('2027') || html.includes('data-email-signup')) { console.error(page + ': contains retired future-event or signup content'); failed = true; }
}
for (const asset of ['assets/images/oatf-hero-1200x950.jpg', 'assets/images/oatf-logo.png', 'assets/images/dabby-official.png', 'assets/legacy.css', 'assets/legacy.js']) {
  if (!existsSync(resolve(root, asset))) { console.error('Missing preserved asset: ' + asset); failed = true; }
}
for (const route of ['/about/', '/californiafairs/', '/faq/', '/giveaways/', '/locations/', '/participate/', '/riversidecountyfair/', '/sdfair/', '/orangecountyfair/', '/tvsfa/']) {
  const file = resolve(root, route.slice(1) + 'index.html');
  const html = readFileSync(file, 'utf8');
  if (!html.includes('http-equiv="refresh"')) { console.error(route + ': no retirement redirect'); failed = true; }
}
const sitemap = readFileSync(resolve(root, 'sitemap.xml'), 'utf8');
for (const path of ['/', '/history/', '/photos/', '/pennants/', '/dabby/', '/contact/']) if (!sitemap.includes('https://outatthefair.com' + path)) { console.error('sitemap: missing ' + path); failed = true; }
if (sitemap.includes('2027') || sitemap.includes('participate') || sitemap.includes('locations')) { console.error('sitemap contains retired routes'); failed = true; }
if (failed) process.exitCode = 1; else console.log('Verified permanent pages, retirement redirects, preservation assets, and sitemap.');
