import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(resolve(root, 'assets/legacy.css'), 'utf8');
const nav = readFileSync(resolve(root, 'assets/legacy.js'), 'utf8');
const required = [
  ['horizontal overflow protection', 'overflow-x:hidden'],
  ['keyboard skip link', '.skip-link:focus'],
  ['keyboard focus ring', ':focus-visible'],
  ['mobile navigation breakpoint', '@media(max-width:760px)'],
  ['responsive milestone layout', '.milestones,.legacy-grid,.legacy-grid.three,.dabby-layout,.legacy-footer-grid{grid-template-columns:1fr}'],
  ['responsive layout container', '--legacy-wrap:min(100% - 28px,1160px)']
];

let failed = false;
for (const [label, marker] of required) {
  if (!css.includes(marker)) {
    console.error(`Missing legacy UI safeguard: ${label}`);
    failed = true;
  }
}
for (const marker of ["querySelector('[data-legacy-toggle]')", "querySelector('[data-legacy-links]')", "classList.toggle('open')"]) {
  if (!nav.includes(marker)) {
    console.error(`Missing mobile navigation behavior: ${marker}`);
    failed = true;
  }
}

if (failed) process.exitCode = 1;
else console.log('Verified permanent-site responsive layout, keyboard access, overflow protection, and mobile navigation safeguards.');
