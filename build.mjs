// Собирает сайт из apps.json и папок apps/<id>/ в docs/. Запуск: node build.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { logo } from './src/logo.mjs';

const DOMAIN = 'knotraw.com';
const EMAIL = 'hello@expatlas.app';
const OUT = 'docs';
// Английский лежит в корне сайта, остальные в папках /ru/, /es/, /zh/.
const LANGS = ['en', 'ru', 'es', 'zh'];
const NAMES = { en: 'English', ru: 'Русский', es: 'Español', zh: '中文', de: 'Deutsch', fr: 'Français', it: 'Italiano', pt: 'Português', id: 'Bahasa Indonesia', fil: 'Filipino', vi: 'Tiếng Việt', th: 'ไทย', hi: 'हिन्दी', ht: 'Kreyòl ayisyen' };
const TAG = { zh: 'zh-Hans' };
const tag = (l) => TAG[l] ?? l;
const dirOf = (l) => (l === 'en' ? '' : `${l}/`);
const T = {
  en: {
    h1: 'Apps,', h1b: 'knot raw', lead: 'For moving, learning and fun. Pick a cell.',
    title: 'Knotraw: apps for moving, learning and fun', desc: 'All Knotraw apps in one place:',
    soon: 'Coming soon', soonIn: (s) => `Coming soon to the ${s.join(' and ')}`, next: 'More to come',
    appStore: 'Download on the App Store', googlePlay: 'Get it on Google Play', site: (n) => `Open the ${n} website`,
    all: 'All apps', shots: 'Screenshots', shot: (n, i) => `${n}, screenshot ${i}`, help: 'Help', support: 'Support', privacy: 'Privacy', others: 'Other apps',
    langLabel: 'Language', lost: 'This page does not exist', home: 'Go to all apps', notYet: 'The app is not in English yet. Its languages:',
  },
  ru: {
    h1: 'Приложения,', h1b: 'доведённые до ума', lead: 'Для переезда, учёбы и отдыха. Выберите соту.',
    title: 'Knotraw: приложения для переезда, учёбы и отдыха', desc: 'Все приложения Knotraw в одном месте:',
    soon: 'Скоро', soonIn: (s) => `Скоро в ${s.join(' и ')}`, next: 'Скоро новое',
    appStore: 'Скачать в App Store', googlePlay: 'Скачать в Google Play', site: (n) => `Открыть сайт ${n}`,
    all: 'Все приложения', shots: 'Снимки экрана', shot: (n, i) => `${n}, снимок экрана ${i}`, help: 'Помощь', support: 'Поддержка', privacy: 'Конфиденциальность', others: 'Другие приложения',
    langLabel: 'Язык', lost: 'Такой страницы нет', home: 'Ко всем приложениям', notYet: 'В самом приложении русского пока нет. Его языки:',
  },
  es: {
    h1: 'Apps', h1b: 'hechas con esmero', lead: 'Para mudarse, aprender y divertirse. Elija una celda.',
    title: 'Knotraw: apps para mudarse, aprender y divertirse', desc: 'Todas las apps de Knotraw en un solo lugar:',
    soon: 'Próximamente', soonIn: (s) => `Próximamente en ${s.join(' y ')}`, next: 'Habrá más',
    appStore: 'Descargar en App Store', googlePlay: 'Descargar en Google Play', site: (n) => `Abrir el sitio de ${n}`,
    all: 'Todas las apps', shots: 'Capturas de pantalla', shot: (n, i) => `${n}, captura de pantalla ${i}`, help: 'Ayuda', support: 'Soporte', privacy: 'Privacidad', others: 'Otras apps',
    langLabel: 'Idioma', lost: 'Esta página no existe', home: 'Ver todas las apps', notYet: 'La app todavía no está en español. Sus idiomas:',
  },
  zh: {
    h1: '应用，', h1b: '精心打磨', lead: '移居、学习、休闲，任选一个应用。',
    title: 'Knotraw：移居、学习和休闲应用', desc: 'Knotraw 的全部应用：',
    soon: '即将推出', soonIn: (s) => `即将登陆 ${s.join(' 和 ')}`, next: '敬请期待',
    appStore: '前往 App Store 下载', googlePlay: '前往 Google Play 下载', site: (n) => `打开 ${n} 网站`,
    all: '全部应用', shots: '屏幕截图', shot: (n, i) => `${n}，屏幕截图 ${i}`, help: '帮助', support: '支持', privacy: '隐私', others: '其他应用',
    langLabel: '语言', lost: '此页面不存在', home: '查看全部应用', notYet: '应用内暂无中文，支持的语言：',
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const write = (file, text) => { mkdirSync(`${OUT}/${file}`.replace(/\/[^/]*$/, ''), { recursive: true }); writeFileSync(`${OUT}/${file}`, text); };
const shotsOf = (id, lang) => (existsSync(`apps/${id}/${lang}`) ? readdirSync(`apps/${id}/${lang}`).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : []);

const apps = JSON.parse(readFileSync('apps.json', 'utf8'));
for (const l of LANGS) if (!existsSync(`src/flags/${l}.svg`)) throw new Error(`нет флага src/flags/${l}.svg`);
const seen = new Set();
for (const a of apps) {
  const bad = (m) => { throw new Error(`apps.json, ${a.id ?? '?'}: ${m}`); };
  if (!/^[a-z0-9-]+$/.test(a.id ?? '') || LANGS.includes(a.id) || a.id === 'assets') bad('id должен быть из латинских букв, цифр и дефиса');
  if (seen.has(a.id)) bad('такой id уже есть');
  seen.add(a.id);
  if (!a.name || a.colors?.length !== 2) bad('нужны name и два цвета в colors');
  for (const key of ['tagline', 'text', 'features', ...(a.note ? ['note'] : [])]) for (const l of LANGS) if (!a[key]?.[l]?.length) bad(`нет ${key}.${l}`);
  for (const key of ['support', 'privacy', ...(a.site ? ['site'] : [])]) if (!a[key]?.en) bad(`нет ${key}.en`);
  if (a.direct && !a.site) bad('для direct нужен адрес в site');
  if (!a.langs?.length || a.langs.some((l) => !NAMES[l])) bad('в langs нужны языки самого приложения из списка NAMES в build.mjs');
  if (!existsSync(`apps/${a.id}/icon.png`)) bad(`нет картинки apps/${a.id}/icon.png`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/assets`, { recursive: true });
cpSync('src/fonts', `${OUT}/assets/fonts`, { recursive: true });
cpSync('src/flags', `${OUT}/assets/flags`, { recursive: true });
cpSync('src/style.css', `${OUT}/assets/style.css`);
cpSync('apps', `${OUT}/assets/apps`, { recursive: true, filter: (f) => !f.endsWith('.DS_Store') });
write('assets/logo.svg', logo());
// Меняется вместе со стилями, чтобы браузер не брал старые из своей памяти.
const cssVersion = createHash('sha256').update(readFileSync('src/style.css')).digest('hex').slice(0, 8);
if (existsSync('src/logo.png')) cpSync('src/logo.png', `${OUT}/assets/logo.png`);

const size = (file) => {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  return [...out.matchAll(/pixel\w+: (\d+)/g)].map((m) => m[1]);
};
const style = (a) => `style="--a:${esc(a.colors[0])};--b:${esc(a.colors[1])}"`;
const state = (a, t) => [a.appStore && 'App Store', a.googlePlay && 'Google Play'].filter(Boolean).join(', ') || t.soon;

// Ссылка на нужном языке, а если такой страницы нет, то на английском.
const link = (o, lang) => o[lang] ?? o.en;

// slug: '' для главной, 'useus/' для продукта.
function page({ lang, slug, title, desc, body, lost }) {
  const t = T[lang];
  const depth = (slug ? 1 : 0) + (lang === 'en' ? 0 : 1);
  const root = lost ? '/' : '../'.repeat(depth) || './';
  const url = (l) => `${root}${dirOf(l)}${slug}`;
  const abs = (l) => `https://${DOMAIN}/${dirOf(l)}${slug}`;
  const redirect = lang === 'en' && !lost
    ? `<script>try{var l=localStorage.lang||(navigator.language||'').toLowerCase().split('-')[0];if(${JSON.stringify(LANGS.slice(1))}.indexOf(l)>=0)location.replace(${JSON.stringify(root)}+l+${JSON.stringify(`/${slug}`)})}catch(e){}</script>\n` : '';
  return `<!doctype html>
<html lang="${tag(lang)}">
<head>
<meta charset="utf-8">
${redirect}<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0D0B18">
${lost ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(lang)}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${tag(l)}" href="${abs(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${abs('en')}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(lang)}">
<meta property="og:image" content="https://${DOMAIN}/assets/logo.png">`}
<link rel="icon" href="${root}assets/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}assets/logo.png">
<link rel="stylesheet" href="${root}assets/style.css?v=${cssVersion}">
</head>
<body>
<header><div class="wrap">
<a class="brand" href="${root}${dirOf(lang)}"><img src="${root}assets/logo.svg" alt="" width="38" height="38"><span>Knotraw</span></a>
<nav class="lang" aria-label="${t.langLabel}">${LANGS.map((l) => `<a href="${url(l)}" lang="${tag(l)}" hreflang="${tag(l)}" title="${NAMES[l]}" aria-label="${NAMES[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.lang='${l}'}catch(e){}"><img src="${root}assets/flags/${l}.svg" alt="" width="87" height="100"></a>`).join('')}</nav>
</div></header>
<main class="wrap">
${body(root, t)}
</main>
<footer><div class="wrap"><span>© ${new Date().getFullYear()} Knotraw</span><a href="mailto:${EMAIL}">${EMAIL}</a></div></footer>
</body>
</html>
`;
}
// Место соты: ряды одинаковой длины, каждый второй сдвинут на полсоты.
const PHONE = 2;
const WIDE = apps.length + 1 > 6 ? 4 : 3;
const start = (i, n) => 1 + 2 * (i % n) + (Math.floor(i / n) % 2);
const place = (i) => ` style="--p:${start(i, PHONE)};--d:${start(i, WIDE)}"`;
// Высота всех рядов, если ширина соты равна 1.
const tall = (n) => (1.1547 * (0.75 * (Math.ceil((apps.length + 1) / n) - 1) + 1)).toFixed(3);
const cell = (a, lang, root, t, i) => `<li${i === undefined ? '' : place(i)}><a class="cell" ${style(a)} href="${a.direct ? esc(link(a.site, lang)) : `${root}${dirOf(lang)}${a.id}/`}"><img src="${root}assets/apps/${a.id}/icon.png" alt="" width="128" height="128"><b>${esc(a.name)}</b><span class="tag">${esc(a.tagline[lang])}</span><span class="state">${esc(state(a, t))}</span></a></li>`;

for (const lang of LANGS) {
  const dir = dirOf(lang);
  write(`${dir}index.html`, page({ lang, slug: '', title: T[lang].title, desc: `${T[lang].desc} ${apps.map((a) => a.name).join(', ')}.`, body: (root, t) => `<div class="intro"><h1>${t.h1}${lang === 'zh' ? '' : ' '}<span class="sunset">${t.h1b}</span></h1><p>${t.lead}</p></div>
<ul class="comb" style="--pn:${PHONE};--k:${tall(PHONE)};--wn:${WIDE};--wk:${tall(WIDE)}">
${apps.map((a, i) => cell(a, lang, root, t, i)).join('\n')}
<li${place(apps.length)}><div class="cell next"><span class="plus" aria-hidden="true">+</span><span>${t.next}</span></div></li>
</ul>` }));

  for (const a of apps) {
    // Нет снимков на этом языке: берём английские, затем любые другие.
    const from = [lang, ...LANGS].find((l) => shotsOf(a.id, l).length);
    const shots = [from, from ? shotsOf(a.id, from) : []];
    write(`${dir}${a.id}/index.html`, page({ lang, slug: `${a.id}/`, title: `${a.name}: ${a.tagline[lang]}`, desc: a.text[lang], body: (root, t) => `<a class="back" href="${root}${dir}">← ${t.all}</a>
<div class="hero" ${style(a)}>
<div class="id"><img src="${root}assets/apps/${a.id}/icon.png" alt="" width="76" height="76"><h1>${esc(a.name)}</h1></div>
<p class="tagline">${esc(a.tagline[lang])}</p>
<p class="text">${esc(a.text[lang])}</p>
<div class="cta">${[
      a.appStore && `<a class="btn" href="${esc(a.appStore)}">${t.appStore}</a>`,
      a.googlePlay && `<a class="btn" href="${esc(a.googlePlay)}">${t.googlePlay}</a>`,
      a.soon?.length && `<span class="soon">${esc(t.soonIn(a.soon))}</span>`,
      a.site && `<a class="btn" href="${esc(link(a.site, lang))}">${esc(t.site(a.name))}</a>`,
    ].filter(Boolean).join('')}</div>
${a.langs.includes(lang) ? '' : `<p class="notyet">${t.notYet} ${a.langs.map((l) => `<span lang="${tag(l)}">${NAMES[l]}</span>`).join(', ')}.</p>`}
</div>
<ul class="features">${a.features[lang].map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
${shots[1].length ? `<section><h2>${t.shots}</h2><div class="shots" tabindex="0" role="group" aria-label="${t.shots}">${shots[1].map((f, i) => {
      const [w, h] = size(`apps/${a.id}/${shots[0]}/${f}`);
      return `<img src="${root}assets/apps/${a.id}/${shots[0]}/${encodeURIComponent(f)}" alt="${esc(t.shot(a.name, i + 1))}" width="${w}" height="${h}"${i > 1 ? ' loading="lazy"' : ''}>`;
    }).join('')}</div></section>` : ''}
<section><h2>${t.help}</h2><div class="help"><a href="${esc(link(a.support, lang))}">${t.support}</a><a href="${esc(link(a.privacy, lang))}">${t.privacy}</a></div>${a.note ? `<p class="note">${esc(a.note[lang])}</p>` : ''}</section>
${apps.length > 1 ? `<section><h2>${t.others}</h2><ul class="others">${apps.filter((b) => b !== a).map((b) => cell(b, lang, root, t)).join('')}</ul></section>` : ''}` }));
  }
}
write('404.html', page({ lang: 'en', slug: '', lost: true, title: 'Knotraw: 404', desc: T.en.lost, body: () => `<div class="lost"><h1>404</h1><p>${LANGS.map((l) => `<span lang="${tag(l)}">${T[l].lost}</span>`).join('<br>')}</p><a class="btn" href="/">${T.en.home}</a></div>` }));
const all = ['', ...apps.map((a) => `${a.id}/`)].flatMap((s) => LANGS.map((l) => `${dirOf(l)}${s}`));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((u) => `<url><loc>https://${DOMAIN}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: https://${DOMAIN}/sitemap.xml\n`);
// Google AdMob сверяет издателя рекламы в играх по этому файлу.
write('app-ads.txt', 'google.com, pub-9489229143799152, DIRECT, f08c47fec0942fa0\n');
write('CNAME', `${DOMAIN}\n`);
write('.nojekyll', '');
console.log(`Готово: ${apps.length} продуктов, ${all.length} страниц в ${OUT}/`);
