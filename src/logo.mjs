// Логотип: лента, завязанная узлом (трилистник). Рисуется формулой, чтобы быть ровным.
const N = 360;
const point = (i) => {
  const t = (i / N) * 2 * Math.PI;
  return [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -Math.sin(3 * t)];
};
const path = (from, to) => {
  let d = '';
  for (let i = from; i <= to; i += 3) {
    const [x, y] = point(i);
    d += `${d ? 'L' : 'M'}${(50 + x * 12.5).toFixed(2)} ${(50 + y * 12.5).toFixed(2)}`;
  }
  return d;
};
export function logo({ size = 100, bg = null } = {}) {
  const hex = '50,3 90.7,26.5 90.7,73.5 50,97 9.3,73.5 9.3,26.5';
  // углы, где лента проходит сверху
  const over = [104, 224, 344].map((s) => [path(s - 15, s + 15), path(s - 18, s + 18)]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
<defs><linearGradient id="s" x1="15" y1="85" x2="85" y2="15" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFC300"/><stop offset=".45" stop-color="#FF5A33"/><stop offset="1" stop-color="#D01F86"/></linearGradient></defs>
${bg ? `<rect width="100" height="100" fill="${bg}"/>` : ''}<polygon points="${hex}" fill="#1B1530" stroke="url(#s)" stroke-width="2.5" stroke-linejoin="round"/>
<g fill="none" stroke-linejoin="round" transform="translate(50 50) scale(.86) translate(-50 -48)"><path d="${path(0, N)}Z" stroke="url(#s)" stroke-width="9"/>
${over.map(([gap, top]) => `<path d="${gap}" stroke="#1B1530" stroke-width="14"/><path d="${top}" stroke="url(#s)" stroke-width="9"/>`).join('\n')}</g></svg>`;
}
