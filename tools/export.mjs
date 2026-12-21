// Baseline export: there is no build step yet, so this reports the size of the single offline file against the budget.
import fs from 'node:fs';
const BUDGET = 16 * 1024 * 1024;
const f = process.argv[2] || 'index.html';
const s = fs.readFileSync(f, 'utf8');
const sz = fs.statSync(f).size;
const packs = [...s.matchAll(/<script type="application\/x-potara-pack" id="pk-([^"]+)"[^>]*>([^<]*)<\/script>/g)].map(m => [m[1], m[2].length]);
const packTotal = packs.reduce((a, p) => a + p[1], 0);
console.log(`${f}: ${(sz / 1048576).toFixed(2)} MB (budget 16.00 MB) ${sz > BUDGET ? 'OVER' : 'ok'}`);
console.log(`packed sub-pages: ${(packTotal / 1048576).toFixed(2)} MB across ${packs.length} packs`);
packs.sort((a, b) => b[1] - a[1]).forEach(p => console.log('  ' + p[0].padEnd(10) + (p[1] / 1048576).toFixed(2) + ' MB'));
const big = (s.match(/[A-Za-z0-9+\/=]{20000,}/g) || []).length;
console.log(`inline base64 blobs over 20 KB (outside or inside packs): ${big}`);
process.exit(sz > BUDGET ? 1 : 0);
