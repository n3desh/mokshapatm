import { readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const LOCALES = [
  { code: 'en', input: 'descriptions.html',    output: 'src/squareDetails.js' },
  { code: 'mr', input: 'descriptions.mr.html', output: 'src/squareDetails.mr.js' },
];

const regex = /<div class="square row-\d+">\s*<div class="square-head">([\s\S]*?)<\/div>\s*<div class="body">([\s\S]*?)<\/div>\s*<\/div>/g;

async function fileExists(path) {
  try { await access(path); return true; } catch { return false; }
}

for (const loc of LOCALES) {
  const inputPath = resolve(root, loc.input);
  if (!(await fileExists(inputPath))) {
    console.log(`[squareDetails:${loc.code}] skipped — ${loc.input} not found`);
    continue;
  }

  const html = await readFile(inputPath, 'utf8');
  const details = {};
  for (const m of html.matchAll(regex)) {
    const head = m[1];
    const body = m[2].trim();
    const numMatch = head.match(/<span class="num">(\d+)<\/span>/);
    if (!numMatch) continue;
    const num = parseInt(numMatch[1], 10);
    details[num] = body;
  }

  const out =
    `// Auto-generated from ${loc.input} — do not edit by hand.\n` +
    '// Regenerate with: node scripts/build-square-details.mjs\n' +
    `export const squareDetails = ${JSON.stringify(details, null, 2)};\n`;

  await writeFile(resolve(root, loc.output), out);
  console.log(`[squareDetails:${loc.code}] ${Object.keys(details).length} entries → ${loc.output}`);
}
