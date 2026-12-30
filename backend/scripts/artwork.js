/** Arte original (SVG) das capas e fotos de divulgacao dos artistas ficticios. */
function random(seed) {
  let state = [...seed].reduce((hash, char) => (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0, 7);
  return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
}

const range = (count) => Array.from({ length: count }, (_, index) => index);

// Cada motivo desenha em uma area de 400x400.
const MOTIFS = {
  wave: (h) =>
    range(11).map((i) => {
      const y = 130 + i * 24;
      return `<path d="M-20 ${y} C 60 ${y - 70 + i * 5}, 120 ${y + 60 - i * 4}, 200 ${y} S 340 ${y - 60 + i * 4}, 420 ${y}" fill="none" stroke="hsl(${h + i * 4} 75% ${30 + i * 4}%)" stroke-width="${2 + i * 0.7}"/>`;
    }).join('') + `<circle cx="290" cy="92" r="38" fill="hsl(${h} 80% 82%)"/>`,
  lighthouse: (h) =>
    `<path d="M196 104 -20 30V150Z" fill="hsl(${h + 40} 95% 72%)" opacity=".55"/><path d="M204 104 420 60V170Z" fill="hsl(${h + 40} 95% 72%)" opacity=".3"/>` +
    `<path d="M172 128h56l22 200H150Z" fill="#ece7e1"/><path d="M168 166h64l5 44h-74ZM158 250h84l5 44h-94Z" fill="hsl(${h} 70% 46%)"/>` +
    `<rect x="164" y="118" width="72" height="12" rx="3" fill="#22252b"/><rect x="180" y="88" width="40" height="30" fill="hsl(${h + 40} 95% 78%)"/><path d="M172 88 200 62 228 88Z" fill="hsl(${h} 70% 38%)"/>` +
    range(3).map((i) => `<path d="M-10 ${312 + i * 14}q35 -14 70 0t70 0 70 0 70 0 70 0 70 0" fill="none" stroke="hsl(${h - 140} 55% ${55 - i * 12}%)" stroke-width="6"/>`).join(''),
  windows: (h) =>
    range(4).flatMap((row) => range(5).map((column) => {
      const lit = (row * 5 + column * 3) % 7 < 3;
      return `<rect x="${62 + column * 58}" y="${34 + row * 68}" width="42" height="52" rx="3" fill="hsl(${lit ? h + 20 : h - 190} ${lit ? 92 : 30}% ${lit ? 64 : 21}%)"/><path d="M${83 + column * 58} ${34 + row * 68}v52" stroke="hsl(${h - 190} 40% 9%)" stroke-width="3"/>`;
    })).join(''),
  grid: (h) =>
    `<circle cx="200" cy="180" r="92" fill="hsl(${h} 85% 66%)"/>` +
    range(6).map((i) => `<rect x="100" y="${186 + i * 15}" width="200" height="${3 + i * 1.5}" fill="hsl(${h} 45% 13%)"/>`).join('') +
    range(13).map((i) => `<path d="M200 270 ${-300 + i * 83} 400" stroke="hsl(${h - 40} 80% 60%)" stroke-width="1.5"/>`).join('') +
    [278, 292, 314, 346, 386].map((y) => `<path d="M0 ${y}H400" stroke="hsl(${h - 40} 80% 60%)" stroke-width="1.5"/>`).join(''),
  sun: (h) =>
    range(24).map((i) => `<path d="M200 200 192 ${i % 2 ? 20 : 50} 208 ${i % 2 ? 20 : 50}Z" fill="hsl(${h + (i % 4) * 8} 80% 55%)" transform="rotate(${i * 15} 200 200)"/>`).join('') +
    `<circle cx="200" cy="200" r="74" fill="hsl(${h} 90% 68%)"/><circle cx="200" cy="200" r="56" fill="hsl(${h - 18} 80% 48%)"/>`,
  leaf: (h) =>
    `<path d="M200 360V110" stroke="hsl(${h} 40% 60%)" stroke-width="5"/>` +
    range(6).map((i) => {
      const y = 330 - i * 40;
      const size = 120 - i * 13;
      return `<path d="M200 ${y}q${size * 0.4} -${size * 0.75} ${size} -${size * 0.55}q-${size * 0.2} ${size * 0.6} -${size} ${size * 0.55}Z" fill="hsl(${h + i * 9} 48% ${32 + i * 6}%)"/>` +
        `<path d="M200 ${y}q-${size * 0.4} -${size * 0.75} -${size} -${size * 0.55}q${size * 0.2} ${size * 0.6} ${size} ${size * 0.55}Z" fill="hsl(${h + i * 9} 48% ${27 + i * 6}%)"/>`;
    }).join(''),
  bolt: (h) =>
    `<circle cx="200" cy="200" r="128" fill="none" stroke="hsl(${h} 70% 38%)" stroke-width="14" stroke-dasharray="34 14"/>` +
    `<path d="M232 60 118 224h70l-26 118 122-172h-74Z" fill="hsl(${h + 30} 95% 58%)" stroke="hsl(${h} 85% 45%)" stroke-width="6" stroke-linejoin="round"/>`,
  rings: (h) =>
    range(9).map((i) => `<circle cx="200" cy="200" r="${168 - i * 18}" fill="hsl(${h + i * 9} 70% ${i % 2 ? 58 : 16}%)"/>`).join('') +
    `<circle cx="200" cy="200" r="9" fill="#101114"/>`,
  moon: (h) =>
    `<circle cx="200" cy="170" r="96" fill="hsl(${h} 70% 84%)"/><circle cx="240" cy="146" r="84" fill="hsl(${h} 45% 13%)"/>` +
    range(4).map((i) => `<path d="M${40 + i * 14} ${300 + i * 22}q80 -${40 - i * 6} 160 0t160 0" fill="none" stroke="hsl(${h} 60% ${64 - i * 11}%)" stroke-width="6" stroke-linecap="round"/>`).join(''),
  road: (h) =>
    `<circle cx="200" cy="196" r="78" fill="hsl(${h} 90% 62%)"/>` +
    `<path d="M0 214 70 160 130 200 210 140 290 206 340 170 400 214V400H0Z" fill="hsl(${h - 14} 45% 22%)"/>` +
    `<path d="M186 214h28l110 186H76Z" fill="#17181c"/>` +
    range(4).map((i) => `<path d="M${199 - i} ${226 + i * i * 13}h${2 + i * 2}l1 ${10 + i * 9}h-${4 + i * 2}Z" fill="hsl(${h} 90% 70%)"/>`).join(''),
  strings: (h) =>
    `<rect x="110" y="-10" width="180" height="420" fill="hsl(${h} 25% 14%)"/>` +
    [60, 140, 212, 277, 335].map((y) => `<path d="M110 ${y}H290" stroke="hsl(${h} 12% 55%)" stroke-width="5"/>`).join('') +
    range(4).map((i) => `<path d="M${137 + i * 42} -10V410" stroke="hsl(${h} 15% 82%)" stroke-width="${7 - i * 1.4}"/>`).join('') +
    [[137, 100], [179, 176], [221, 245], [263, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="hsl(${h} 78% 41%)"/>`).join('')
};

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FONT = 'font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900"';

function grain(next, count, width, height) {
  return range(count)
    .map(() => `<circle cx="${(next() * width).toFixed()}" cy="${(next() * height).toFixed()}" r="${(0.4 + next()).toFixed(1)}" fill="#fff" opacity="${(0.08 + next() * 0.25).toFixed(2)}"/>`)
    .join('');
}

const background = (h) =>
  `<defs><radialGradient id="b" cx=".5" cy=".4" r=".8"><stop stop-color="hsl(${h} 45% 20%)"/><stop offset="1" stop-color="hsl(${h} 45% 6%)"/></radialGradient>
  <linearGradient id="l" x2="0" y2="1"><stop stop-color="hsl(${h} 90% 70%)" stop-opacity=".5"/><stop offset="1" stop-color="hsl(${h} 90% 60%)" stop-opacity="0"/></linearGradient></defs>`;

export function coverArt({ title, artist, motif, hue }) {
  const size = Math.min(40, 352 / (title.length * 0.8)); // cabe na largura da capa
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">${background(hue)}<rect width="400" height="400" fill="url(#b)"/>${grain(random(title), 60, 400, 400)}${MOTIFS[motif](hue)}<rect y="316" width="400" height="84" fill="#0b0c0e" opacity=".78"/><text x="24" y="358" ${FONT} font-size="${size.toFixed(1)}" fill="#f2f2f2">${escape(title.toUpperCase())}</text><text x="24" y="382" ${FONT} font-size="14" letter-spacing="2" fill="hsl(${hue} 80% 72%)">${escape(artist.toUpperCase())}</text></svg>`;
}

/** Palco com refletores, plateia e o simbolo da banda. */
export function artistArt({ name, motif, hue }) {
  const next = random(name);
  const beams = range(6).map((i) => {
    const x = 100 + i * 200;
    const lean = Math.round((next() - 0.5) * 420);
    return `<path d="M${x - 8} 0h16l${lean + 90} 560h-196Z" fill="url(#l)" opacity="${(0.25 + next() * 0.4).toFixed(2)}"/>`;
  }).join('');
  const crowd = range(34).map((i) => {
    const x = i * 37 - 10 + next() * 12;
    const y = 520 + next() * 34;
    const arm = next() > 0.6 ? `<path d="M${(x + 14).toFixed()} ${(y + 34).toFixed()}l${(8 + next() * 10).toFixed()} -${(60 + next() * 34).toFixed()}" stroke="#08090b" stroke-width="10" stroke-linecap="round"/>` : '';
    return `<circle cx="${x.toFixed()}" cy="${y.toFixed()}" r="17" fill="#08090b"/><rect x="${(x - 24).toFixed()}" y="${(y + 14).toFixed()}" width="48" height="90" rx="20" fill="#08090b"/>${arm}`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" width="1200" height="600">${background(hue)}<rect width="1200" height="600" fill="url(#b)"/>${beams}${grain(next, 90, 1200, 600)}<svg x="385" y="60" width="430" height="430" viewBox="0 0 400 400"><defs><clipPath id="c"><circle cx="200" cy="200" r="190"/></clipPath></defs><circle cx="200" cy="200" r="190" fill="hsl(${hue} 45% 9%)"/><g clip-path="url(#c)">${MOTIFS[motif](hue)}</g><circle cx="200" cy="200" r="190" fill="none" stroke="hsl(${hue} 70% 62%)" stroke-width="5"/></svg>${crowd}</svg>`;
}
