// Проверяет все ссылки и картинки готового сайта. Запуск: node check.mjs
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
const files = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]));
const bad = []; const out = new Set(); let local = 0;
for (const f of files('docs').filter((x) => x.endsWith('.html'))) {
  const html = readFileSync(f, 'utf8');
  for (const [, u] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (u.startsWith('mailto:') || u.startsWith('https://knotraw.com')) continue;
    if (u.startsWith('http')) { out.add(u.split('#')[0]); continue; }
    local++;
    const path = decodeURIComponent(u.split(/[?#]/)[0]);
    let p = path.startsWith('/') ? join('docs', path) : join(dirname(f), path);
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) bad.push(`${f}: ${u}`);
  }
}
if (!existsSync('docs/app-ads.txt') || !/^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0\n$/.test(readFileSync('docs/app-ads.txt', 'utf8'))) bad.push('app-ads.txt: файла нет или строка неверна');
await Promise.all([...out].map(async (u) => {
  try { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) bad.push(`${r.status} ${u}`); } catch (e) { bad.push(`${e.message} ${u}`); }
}));
console.log(bad.length ? `Сломано:\n${bad.join('\n')}` : `Всё работает: ${local} внутренних и ${out.size} внешних ссылок`);
process.exit(bad.length ? 1 : 0);
