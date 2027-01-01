// Inlines everything into dist/index.html and pins the script and style by hash in the CSP.
import { readFileSync as read, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const file = (p) => read(new URL(p, import.meta.url), 'utf8');
const hash = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
const STYLE = file('src/style.css');
const SCRIPT = ['vendor/qrcode-generator-1.4.4.js', 'src/totp.js', 'src/app.js'].map(file).join('\n');
if (/<\/script|<!--/i.test(SCRIPT)) throw new Error('script would break out of its inline tag');
const parts = { STYLE, SCRIPT, STYLE_HASH: hash(STYLE), SCRIPT_HASH: hash(SCRIPT) };
const html = file('src/index.html').replace(/\{\{(\w+)\}\}/g, (_, k) => parts[k]);
mkdirSync(new URL('dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('dist/index.html', import.meta.url), html);
console.log('dist/index.html sha256', createHash('sha256').update(html).digest('hex'));
