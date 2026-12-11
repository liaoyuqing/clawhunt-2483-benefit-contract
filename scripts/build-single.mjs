import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distIndex = path.join(root, 'dist', 'index.html');
const outDir = path.join(root, 'prototype');
const outFile = path.join(outDir, 'member-360-benefits.html');

if (!fs.existsSync(distIndex)) {
  console.error('[single] dist/index.html is missing, run vite build first');
  process.exit(1);
}

let html = fs.readFileSync(distIndex, 'utf8');

const scriptMatch = html.match(/<script[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/);
const linkMatch = html.match(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);

if (!scriptMatch) {
  console.error('[single] no module script tag found in dist/index.html');
  process.exit(1);
}

function readAsset(url) {
  const rel = decodeURIComponent(url.replace(/^\.\//, ''));
  return fs.readFileSync(path.join(root, 'dist', rel), 'utf8');
}

const js = readAsset(scriptMatch[1]).replace(/<\/script/gi, '<\\/script');
// Replacer functions keep '$&' style sequences inside the bundle from being
// interpreted as replacement patterns.
html = html.replace(scriptMatch[0], () => '<script type="module">\n' + js + '\n</script>');

if (linkMatch) {
  const css = readAsset(linkMatch[1]);
  html = html.replace(linkMatch[0], () => '<style>\n' + css + '\n</style>');
}

if (/<script[^>]+src=|<link[^>]+href="\.\/assets/.test(html)) {
  console.error('[single] external asset reference is still present');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');
const bytes = fs.statSync(outFile).size;
console.log('[single] wrote prototype/member-360-benefits.html');
console.log('[single] bytes=' + bytes);
console.log('[single] external assets=0');
process.exit(0);
