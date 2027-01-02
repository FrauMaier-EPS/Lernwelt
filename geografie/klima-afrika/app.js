{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('afk_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('afk_' + k, JSON.stringify(v)); } catch (e) {} }
};
let LV = store.get('lv', 'basis');
let DONE = store.get('done', {});
const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/ß/g, 'ss').replace(/[.,;:!?„“"()]/g, '').replace(/\s+/g, ' ').trim();
const STAR = on => `<svg class="star ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18.3 5.5 22l1.7-7.4-5.7-5 7.5-.7z"/></svg>`;
const WARM = '#e0473c', COLD = '#2f7fd8';
function mix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" class="lb" text-anchor="${o.a || 'middle'}" font-size="${o.fs || 20}" ${o.fill ? `fill="${o.fill}"` : ''} ${o.w ? `font-weight="${o.w}"` : ''}>${s}</text>`;
const LBSTYLE = `<style>.lb{font-family:Nunito,sans-serif;font-weight:800;fill:#2a2118;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}</style>`;
const MARK = (x, y, n) => `<g><circle cx="${x}" cy="${y}" r="17" fill="#2a2118" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Nunito">${n}</text></g>`;

/* Animationen: eine Schleife für alle Bilder */
let ANIMS = [];
let last = performance.now();
function loop(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; ANIMS.forEach(f => { try { f(dt); } catch (e) {} }); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

/* ================= Afrika-Karte ================= */
const AF = [[-5.8,35.8],[-0.6,35.7],[3,36.8],[7.8,36.9],[11,37.1],[10.8,34.7],[10.1,33.9],[11,33.7],[13.2,32.9],[15.1,32.4],[16.6,31.2],[19,30.3],[20,32.1],[22.6,32.8],[24,32.1],[27.2,31.4],[29.9,31.2],[32.3,31.3],[32.5,29.9],[33.8,27.2],[35.5,23.9],[37.2,19.6],[39.4,15.6],[42.7,13],[43.1,11.6],[45,10.4],[49.2,11.3],[51.3,11.8],[51.3,10.4],[49.8,8],[48.5,5.4],[45.3,2],[42.5,-0.4],[40.9,-2.3],[39.7,-4],[39.3,-6.8],[39.7,-10],[40.5,-13],[39.9,-16.2],[36.9,-17.9],[34.8,-19.8],[35.5,-22],[35.4,-23.9],[33.6,-25.1],[32.6,-25.9],[32.1,-28.8],[31,-29.9],[27.9,-33],[25.6,-34],[22.1,-34.2],[20,-34.8],[18.5,-34.4],[18.4,-34.1],[17.9,-33],[16.5,-28.6],[15.1,-26.6],[14.5,-22.9],[13.2,-20],[11.8,-17.3],[12.1,-15.2],[13.4,-12.6],[13.2,-8.8],[12.3,-6],[11.9,-4.8],[8.8,-0.7],[9.4,0.4],[9.8,1.9],[9.7,4],[8.3,4.9],[6,4.3],[3.4,6.4],[-0.2,5.6],[-2,4.7],[-4,5.3],[-7.7,4.4],[-10.8,6.3],[-13.2,8.5],[-13.7,9.5],[-15.6,11.9],[-16.6,13.4],[-17.4,14.7],[-16.5,16],[-16,18.1],[-17.1,20.8],[-15.9,23.7],[-13.2,27.1],[-12.9,27.9],[-9.6,30.4],[-9.8,31.5],[-7.6,33.6],[-6.8,34]];
const MG = [[49.3,-12],[50.2,-14.5],[50.5,-15.5],[49.7,-17],[49.2,-18.5],[48.3,-21],[47.6,-23.5],[47.1,-24.9],[45.3,-25.5],[44,-24.9],[43.6,-23.5],[43.3,-21.8],[44.4,-19.8],[44.2,-17.5],[44.5,-16.2],[46.2,-15.7],[47.3,-14.6],[48.2,-13.4]];
const PX = lon => (lon + 21) * 6 + 10, PY = lat => (38 - lat) * 6 + 10;
const poly = pts => 'M' + pts.map(p => PX(p[0]).toFixed(1) + ',' + PY(p[1]).toFixed(1)).join('L') + 'Z';
const AFD = poly(AF) + poly(MG);
let mapN = 0;
/* Klimazonen (vereinfacht, wie AB 4) – nördliche Grenzen in Breitengraden */
const ZB = [[38, 31], [31, 17], [17, 4], [4, -4], [-4, -20], [-20, -31.5], [-31.5, -36]];
const ZK = [3, 2, 1, 0, 1, 2, 3]; // 0 äquatorial, 1 trop. Wechsel, 2 Passat, 3 Subtropisch
const ZNAME = ['Äquatoriale Klimazone', 'Zone des tropischen Wechselklimas', 'Passatklimazone', 'Subtropische Klimazone'];
const ZCOL = ['#2f9e5a', '#b9d36a', '#f5d58a', '#f0a65a'];
const ZPOS = [[2, 33.5], [12, 23], [16, 10], [20, 0], [26, -12], [19, -25.5], [21.5, -33.2]];
const VNAME = ['Tropischer Regenwald', 'Savanne', 'Wüste', 'Hartlaubgewächse'];
const VCOL = ['#22764a', '#cfc05a', '#f3d27a', '#8fae5b'];
function mapSVG(o = {}) {
  const id = 'm' + (++mapN);
  const W = 470, H = 470;
  let bands = '';
  if (o.mode === 'zones' || o.mode === 'veg') {
    ZB.forEach((b, i) => {
      const k = ZK[i];
      let col = o.mode === 'zones' ? (o.blank ? ['#f4ead6', '#fbf4e6'][i % 2] : ZCOL[k]) : VCOL[k];
      bands += `<rect x="0" y="${PY(b[0])}" width="${W}" height="${PY(b[1]) - PY(b[0])}" fill="${col}"/>`;
      if (o.hatch && (i % 2 === 0)) bands += `<rect x="0" y="${PY(b[0])}" width="${W}" height="${PY(b[1]) - PY(b[0])}" fill="url(#h${id})"/>`;
    });
    if (o.mode === 'veg') { // Savannen-Streifen
      [[17, 13, '#d8b15a'], [13, 9, '#c9c35c'], [9, 4, '#9fc25a'], [-4, -9, '#9fc25a'], [-9, -15, '#c9c35c'], [-15, -20, '#d8b15a']].forEach(s => bands += `<rect x="0" y="${PY(s[0])}" width="${W}" height="${PY(s[1]) - PY(s[0])}" fill="${s[2]}"/>`);
    }
    for (let i = 1; i < ZB.length; i++) bands += `<line x1="0" x2="${W}" y1="${PY(ZB[i][0])}" y2="${PY(ZB[i][0])}" stroke="#5a4a33" stroke-width="1.5" opacity=".5"/>`;
  }
  let extra = '';
  if (o.rain != null) { // Regengürtel
    const c = o.rain;
    extra += `<rect x="0" y="${PY(c + 9)}" width="${W}" height="${PY(c - 9) - PY(c + 9)}" fill="#3d8ee8" opacity=".38"/>`;
    for (let x = 30; x < W; x += 26) extra += `<line x1="${x}" y1="${PY(c + 7)}" x2="${x - 6}" y2="${PY(c + 7) + 14}" stroke="#1f5fae" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><line x1="${x + 13}" y1="${PY(c - 1)}" x2="${x + 7}" y2="${PY(c - 1) + 14}" stroke="#1f5fae" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
  }
  if (o.tropen) extra += `<rect x="0" y="${PY(23.44)}" width="${W}" height="${PY(-23.44) - PY(23.44)}" fill="#ff7a3c" opacity=".22"/>`;
  const lines = [[23.44, 'nördl. Wendekreis'], [0, 'Äquator'], [-23.44, 'südl. Wendekreis']].map(l =>
    `<line x1="0" x2="${W}" y1="${PY(l[0])}" y2="${PY(l[0])}" stroke="${l[0] ? '#b0412b' : '#1f5fae'}" stroke-width="2" stroke-dasharray="${l[0] ? '7 6' : ''}"/>` +
    (o.nolines ? '' : `<text x="${W - 6}" y="${PY(l[0]) - 6}" text-anchor="end" class="lb" font-size="15">${l[1]}</text>`)).join('');
  let nums = '';
  if (o.nums) ZPOS.forEach((p, i) => { if (!o.numsOnly || o.numsOnly.includes(i + 1)) nums += MARK(PX(p[0]), PY(p[1]), i + 1); });
  let sun = '';
  if (o.sunLat != null) { const y = PY(o.sunLat); sun = `<g transform="translate(${PX(-15)},${y})"><circle r="20" fill="#ffc21a" stroke="#f08a00" stroke-width="3"/>${[...Array(8)].map((_, i) => `<line x1="0" y1="-26" x2="0" y2="-34" stroke="#f08a00" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('')}</g><line x1="${PX(-15) + 36}" x2="${W - 180}" y1="${y}" y2="${y}" stroke="#f08a00" stroke-width="3" stroke-dasharray="3 7"/>`; }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Karte von Afrika">${LBSTYLE}
  <defs><clipPath id="c${id}"><path d="${AFD}"/></clipPath>
  <pattern id="h${id}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#3a2c18" stroke-width="2" opacity=".35"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="#cfe7f7"/>
  <path d="${AFD}" fill="${o.mode ? '#fff' : '#e9d29a'}"/>
  <g clip-path="url(#c${id})">${bands}${o.clipExtra ? extra : ''}</g>
  ${o.clipExtra ? '' : extra}
  <path d="${AFD}" fill="none" stroke="#5a4a33" stroke-width="2"/>
  ${lines}${sun}${nums}</svg>`;
}

/* ================= Passatkreislauf ================= */
const gy = x => 519 + Math.pow((x - 500) / 500, 2) * 10;
function vegStrip() {
  let s = '';
  // farbiger Boden je Zone
  const band = (a, b, col) => { let top = [], bot = []; for (let x = a; x <= b; x += 10) { top.push(`${x},${gy(x) - 1}`); bot.unshift(`${x},${gy(x) + 26}`); } return `<polygon points="${top.concat(bot).join(' ')}" fill="${col}"/>`; };
  [[0, 200, '#f4c24f'], [800, 1000, '#f4c24f'], [200, 300, '#d9bd5a'], [700, 800, '#d9bd5a'], [300, 405, '#a9b94e'], [595, 700, '#a9b94e'], [405, 595, '#5e8f3c']].forEach(([a, b, c]) => s += band(a, b, c));
  // Wüste: Dünen mit Schattenseite
  [[30, 200], [800, 975]].forEach(([a, b]) => { for (let x = a; x < b - 20; x += 46) { const y = gy(x + 23); s += `<path d="M${x},${y + 2} Q${x + 18},${y - 26} ${x + 30},${y - 24} Q${x + 40},${y - 18} ${x + 50},${y + 2}Z" fill="#f7cf62"/><path d="M${x + 30},${y - 24} Q${x + 40},${y - 18} ${x + 50},${y + 2} L${x + 30},${y + 2}Z" fill="#dc9f36"/>`; } });
  // Trockensavanne
  [[200, 300], [700, 800]].forEach(([a, b]) => { for (let x = a; x < b; x += 14) { const y = gy(x); s += `<path d="M${x} ${y} l3 -10 3 10z" fill="#c8a83f"/>`; } s += acacia((a + b) / 2, 0.8); });
  // Feuchtsavanne
  [[300, 405], [595, 700]].forEach(([a, b]) => { for (let x = a; x < b; x += 11) { const y = gy(x); s += `<path d="M${x} ${y} l3 -18 3 18z" fill="#7fae3a"/>`; } s += acacia(a + 30, 1) + acacia(b - 28, 0.9); });
  // Regenwald
  for (let x = 410; x <= 590; x += 22) { const y = gy(x); s += `<rect x="${x - 3}" y="${y - 40}" width="6" height="40" fill="#6b4a2a"/><circle cx="${x}" cy="${y - 46}" r="${18 + (x % 3) * 3}" fill="${x % 44 ? '#2e8b4a' : '#237a3e'}"/>`; }
  for (let x = 420; x <= 580; x += 30) s += `<circle cx="${x}" cy="${gy(x) - 22}" r="15" fill="#3fa35a"/>`;
  return s;
}
function acacia(x, k) { const y = gy(x); return `<g transform="translate(${x},${y}) scale(${k})"><rect x="-2.5" y="-34" width="5" height="34" fill="#6b4a2a"/><ellipse cx="0" cy="-36" rx="28" ry="8" fill="#4d7a2a"/></g>`; }
function cloud(cx, k = 1, dark = false) {
  const c = dark ? ['#7c8796', '#9aa5b3', '#b9c2cd'] : ['#d5dde6', '#eef2f6', '#ffffff'];
  return `<g transform="translate(${cx},0)"><ellipse cx="0" cy="318" rx="${125 * k}" ry="26" fill="${c[0]}"/>
  ${[[-88, 292, 48], [-40, 262, 64], [30, 252, 70], [90, 292, 48], [0, 205, 58], [-48, 192, 44], [50, 188, 46], [0, 152, 40], [-80, 160, 30], [80, 158, 30]].map(([x, y, r], i) => `<circle cx="${x * k}" cy="${318 - (318 - y) * k}" r="${r * k}" fill="${c[i % 3 === 0 ? 1 : 2]}"/>`).join('')}
  <ellipse cx="0" cy="${318 - 3 * k}" rx="${118 * k}" ry="18" fill="${c[0]}"/></g>`;
}
function passatSVG(o = {}) {
  const s = o.s || 0;
  const cx = 500 - s * 200, sx = 500 - s * 370;
  const lx = 80 + (s > 0 ? -30 * s : -120 * s), rx = 920 + (s > 0 ? -120 * s : -30 * s);
  const segs = side => {
    const d = side, X = cx + d * 28, L = side < 0 ? lx : rx;
    return {
      up: `M${X},465 V168`,
      top: `M${X},168 Q${X},120 ${X + d * 50},120 H${L - d * 50} Q${L},120 ${L},168`,
      down: `M${L},168 V438`,
      bot: `M${L},438 Q${L},485 ${L - d * 50},485 H${X + d * 50} Q${X},485 ${X},465`
    };
  };
  const SL = segs(-1), SR = segs(1);
  const gid = 'g' + Math.random().toString(36).slice(2, 7);
  const segEl = (k, S) => `<path class="seg seg-${k}" d="${S[k]}" fill="none" stroke="url(#${gid})" stroke-width="20" stroke-linecap="round"/>`;
  let base = ['up', 'top', 'down', 'bot'].map(k => segEl(k, SL) + segEl(k, SR)).join('');
  // Pfeilspitzen
  const heads = [];
  const ah = (x, y, ang, k) => heads.push(`<path class="seg seg-${k}" d="M-14,-17 L16,0 L-14,17 Z" fill="${mix(WARM, COLD, (485 - y) / 365)}" transform="translate(${x},${y}) rotate(${ang})"/>`);
  [-1, 1].forEach(d => {
    const X = cx + d * 28, L = d < 0 ? lx : rx;
    ah(X, 215, -90, 'up'); ah((X + L) / 2, 120, d < 0 ? 180 : 0, 'top'); ah(L, 320, 90, 'down'); ah((X + L) / 2, 485, d < 0 ? 0 : 180, 'bot');
  });
  const rain = [...Array(16)].map((_, i) => { const x = cx - 95 + i * 12.5; return `<line class="rain" x1="${x}" y1="335" x2="${x - 8}" y2="${gy(x) - 30}" stroke="#4a90e2" stroke-width="2.5" stroke-dasharray="10 12" stroke-linecap="round"/>`; }).join('');
  const bolt = (x, k) => `<path d="M${x},330 l-14,34 h12 l-10,34 l28,-44 h-13 l11,-24z" fill="#ffd400" stroke="#e0a000" stroke-width="2" transform="scale(${k}) translate(${x * (1 / k - 1)},${330 * (1 / k - 1)})"/>`;
  const sunG = `<g class="sun"><line x1="${sx}" y1="92" x2="${sx}" y2="${gy(sx) - 6}" stroke="#f08a00" stroke-width="3" stroke-dasharray="4 8" opacity=".75"/>
    <circle cx="${sx}" cy="52" r="30" fill="#ffc21a" stroke="#f08a00" stroke-width="3"/>${[...Array(10)].map((_, i) => `<line x1="${sx}" y1="12" x2="${sx}" y2="2" stroke="#f08a00" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 36} ${sx} 52)"/>`).join('')}</g>`;
  const L = o.labels !== false;
  const hT = (x, ch) => `<g class="pt pt-${ch}"><circle cx="${x}" cy="${gy(x) - 24}" r="18" fill="${ch === 'H' ? '#ffffff' : '#ffffff'}" stroke="${ch === 'H' ? '#c0392b' : '#1f5fae'}" stroke-width="4"/><text x="${x}" y="${gy(x) - 16}" text-anchor="middle" font-size="22" font-weight="800" font-family="Fredoka,Nunito" fill="${ch === 'H' ? '#c0392b' : '#1f5fae'}">${ch}</text></g>`;
  let labels = '';
  if (L) {
    labels += T(60, 40, 'Norden', { a: 'start', fs: 22 }) + T(940, 40, 'Süden', { a: 'end', fs: 22 });
    labels += hT(lx, 'H') + hT(rx, 'H') + hT(cx, 'T');
    labels += T((lx + cx) / 2, 466, 'Nordostpassat', { fs: 19 }) + T((rx + cx) / 2, 466, 'Südostpassat', { fs: 19 });
    labels += T((lx + cx) / 2 + 10, 104, 'Höhenwind (10–15 km)', { fs: 16 }) + T((rx + cx) / 2 - 10, 104, 'Höhenwind (10–15 km)', { fs: 16 });
    labels += T(lx + 18, 262, 'Luft sinkt ab,', { a: 'start', fs: 16 }) + T(lx + 18, 282, 'erwärmt sich', { a: 'start', fs: 16 });
    labels += T(rx - 18, 262, 'Luft sinkt ab,', { a: 'end', fs: 16 }) + T(rx - 18, 282, 'erwärmt sich', { a: 'end', fs: 16 });
    labels += T(cx, 372, 'Luft steigt auf, kühlt ab', { fs: 16 }) + T(cx, 392, 'Zenitalregen', { fs: 16, fill: '#1f5fae' });
    labels += T(sx + 40, 58, 'Zenit', { a: 'start', fs: 18, fill: '#b35c00' });
    labels += T(cx, 144, 'ITC', { fs: 17 });
  }
  const geo = [[80, 'nördl. Wendekreis', 'start'], [500, 'Äquator', 'middle'], [920, 'südl. Wendekreis', 'end']].map(([x, t, a]) =>
    `<line x1="${x}" y1="${gy(x) - 2}" x2="${x}" y2="${gy(x) + 16}" stroke="#fff" stroke-width="3"/>` + (L ? T(a === 'start' ? x - 14 : a === 'end' ? x + 14 : x, gy(x) + 36, t, { fs: 17, a }) : '')).join('');
  const veg = [[60, 'Wüste'], [205, 'Trockensavanne'], [340, 'Feuchtsavanne'], [500, 'Regenwald'], [660, 'Feuchtsavanne'], [795, 'Trockensavanne'], [940, 'Wüste']];
  const vegL = o.veglabels === false ? '' : veg.map(v => `<text x="${v[0]}" y="604" text-anchor="middle" font-size="15" font-weight="800" fill="#fff3d6" font-family="Nunito">${v[1]}</text>`).join('');
  const marks = (o.marks || []).map(m => MARK(m[1], m[2], m[0])).join('');
  return `<svg viewBox="0 0 1000 620" class="passat" role="img" aria-label="Passatkreislauf">${LBSTYLE}
  <defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="485"><stop offset="0" stop-color="${COLD}"/><stop offset=".25" stop-color="${COLD}"/><stop offset="1" stop-color="${WARM}"/></linearGradient>
  <linearGradient id="sky${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc8f2"/><stop offset="1" stop-color="#e6f4fd"/></linearGradient></defs>
  <rect width="1000" height="620" fill="#7f3b17"/>
  <image class="veg" href="img/passat_bg.jpg" x="0" y="0" width="1000" height="563" preserveAspectRatio="none"/>
  ${sunG}
  <g class="dry">${[lx, rx].map(x => T(x < 500 ? x + 18 : x - 18, 370, 'wolkenlos,', { a: x < 500 ? 'start' : 'end', fs: 15, fill: '#b35c00' }) + T(x < 500 ? x + 18 : x - 18, 388, 'trocken', { a: x < 500 ? 'start' : 'end', fs: 15, fill: '#b35c00' })).join('')}</g>
  <g class="cloudg">${cloud(cx)}<g class="rains">${rain}${bolt(cx - 40, 1)}${bolt(cx + 55, 0.8)}</g></g>
  <g class="base">${base}${heads.join('')}</g>
  <g class="parts"></g>
  ${geo}${vegL}${labels}${marks}
  </svg>`;
}
/* Luftteilchen entlang des Kreislaufs */
function animatePassat(svg, getState) {
  const P = svg.querySelector('.parts');
  const ns = 'http://www.w3.org/2000/svg';
  const paths = $$('.seg-up,.seg-top,.seg-down,.seg-bot', svg).filter(p => p.tagName === 'path' && p.getAttribute('stroke'));
  // Gesamtpfade je Seite zusammensetzen
  const loops = [];
  for (let side = 0; side < 2; side++) {
    const segs = ['up', 'top', 'down', 'bot'].map(k => paths.filter(p => p.classList.contains('seg-' + k))[side]);
    const lens = segs.map(p => p.getTotalLength());
    const tot = lens.reduce((a, b) => a + b, 0);
    const dots = [...Array(9)].map((_, i) => { const c = document.createElementNS(ns, 'circle'); c.setAttribute('r', 7); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', 2.5); P.appendChild(c); return { c, t: i / 9 }; });
    loops.push({ segs, lens, tot, dots });
  }
  const rains = $$('.rain', svg);
  let off = 0;
  const f = dt => {
    const st = getState();
    if (!st.play && dt > 0.0011) return;
    off += dt * 40;
    rains.forEach(r => r.setAttribute('stroke-dashoffset', -off * 2));
    loops.forEach(L => L.dots.forEach(d => {
      d.t = (d.t + dt * 0.055) % 1;
      let l = d.t * L.tot, i = 0;
      while (i < 3 && l > L.lens[i]) { l -= L.lens[i]; i++; }
      const p = L.segs[i].getPointAtLength(l);
      d.c.setAttribute('cx', p.x); d.c.setAttribute('cy', p.y);
      d.c.setAttribute('fill', mix(WARM, COLD, Math.max(0, Math.min(1, (485 - p.y) / 300))));
    }));
  };
  f(0.001);
  ANIMS.push(f);
}
function setStep(svg, step) {
  const map = { 1: ['up'], 2: [], 3: ['top'], 4: ['down'], 5: ['down'], 6: ['bot'] };
  $$('.seg', svg).forEach(p => p.style.opacity = !step ? 1 : (map[step].some(k => p.classList.contains('seg-' + k)) ? 1 : .18));
  const cl = svg.querySelector('.cloudg');
  cl.style.opacity = !step || step === 2 || step === 1 || step === 3 ? 1 : .35;
  svg.querySelector('.rains').style.opacity = !step || step === 2 ? 1 : 0;
  svg.querySelector('.dry').style.opacity = !step || step === 5 ? 1 : 0;
  $$('.pt-H', svg).forEach(e => e.style.opacity = !step || step >= 4 ? 1 : .25);
  $$('.pt-T', svg).forEach(e => e.style.opacity = !step || step <= 2 || step === 6 ? 1 : .25);
  $$('.veg', svg).forEach(e => e.style.opacity = !step || step === 5 || step === 2 ? 1 : .55);
}

/* ================= Weitere Bilder ================= */
function einstrahlung(root) {
  root.innerHTML = `<svg viewBox="0 0 700 440" id="ein"></svg>
  <div class="ctrl"><label for="lat" style="font-weight:800">Wohin zeigt der zweite Sonnenstrahl?</label><input type="range" id="lat" min="0" max="75" value="60"></div>
  <div class="two" id="einbars"></div>`;
  const svg = $('#ein', root), sl = $('#lat', root);
  const cx = 470, cy = 220, r = 190, w = 44;
  const draw = () => {
    const phi = +sl.value * Math.PI / 180;
    const beam = (yc, col) => {
      const y1 = yc - w / 2, y2 = yc + w / 2;
      const xs = y => cx - Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
      let pts = [];
      for (let y = y1; y <= y2 + .1; y += w / 10) pts.push([xs(y), y]);
      // Bogen auf der Erdoberfläche
      const a1 = Math.asin((cy - y1) / r), a2 = Math.asin((cy - y2) / r);
      let arc = '';
      for (let a = a2; a <= a1 + 1e-6; a += (a1 - a2) / 20) arc += (arc ? 'L' : 'M') + (cx - r * Math.cos(a)).toFixed(1) + ',' + (cy - r * Math.sin(a)).toFixed(1);
      const rays = [...Array(5)].map((_, i) => { const y = y1 + i * w / 4; return `<line x1="20" y1="${y}" x2="${xs(y) - 3}" y2="${y}" stroke="${col}" stroke-width="3"/>`; }).join('');
      return { svg: `<polygon points="20,${y1} ${pts.map(p => p.join(',')).join(' ')} 20,${y2}" fill="${col}" opacity=".22"/>${rays}<path d="${arc}" stroke="${col}" stroke-width="10" fill="none" stroke-linecap="round"/>`, len: r * (a1 - a2) };
    };
    const b1 = beam(cy, '#f08a00'), y2c = cy - r * Math.sin(phi), b2 = beam(Math.max(cy - r + w / 2 + 2, y2c), '#d94f1e');
    svg.innerHTML = `${LBSTYLE}<rect width="700" height="440" fill="#13203a" rx="12"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#3d86c6"/><path d="M${cx - 150},${cy - 80} q40 -30 90 -10 q30 30 10 80 q-40 50 -60 110 q-30 -40 -40 -90z" fill="#7bb45a" opacity=".9"/>
      <line x1="${cx - r - 20}" x2="${cx + r + 20}" y1="${cy}" y2="${cy}" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/>
      <text x="${cx + r + 12}" y="${cy - 8}" fill="#fff" font-size="16" font-weight="800" text-anchor="end" font-family="Nunito">Äquator</text>
      <text x="${cx}" y="${cy - r - 10}" fill="#fff" font-size="16" font-weight="800" text-anchor="middle" font-family="Nunito">Nordpol</text>
      ${b1.svg}${b2.svg}
      <text x="24" y="30" fill="#ffd36a" font-size="17" font-weight="800" font-family="Nunito">Sonnenstrahlen</text>`;
    const k = b1.len / b2.len;
    $('#einbars', root).innerHTML = [['Am Äquator', '#f08a00', 1, 90], [`Bei ${sl.value}° nördlicher Breite`, '#d94f1e', k, 90 - +sl.value]].map(([t, c, v, ang]) =>
      `<div><b>${t}</b> – Einfallswinkel ≈ ${Math.round(ang)}°<div style="height:22px;border-radius:11px;background:var(--line);margin-top:6px"><div style="height:100%;width:${Math.max(4, v * 100)}%;background:${c};border-radius:11px"></div></div><span class="hint">Wärme pro Fläche: ${v > .97 ? 'sehr hoch' : v > .7 ? 'hoch' : v > .45 ? 'mittel' : 'gering'}</span></div>`).join('');
  };
  sl.oninput = draw; draw();
  return 'Beide Strahlenbündel bringen gleich viel Sonnenenergie. Schiebe den Regler: Je flacher die Strahlen auftreffen, desto größer die Fläche – und desto weniger warm wird es.';
}
function zenitFig(root) {
  root.innerHTML = `<div class="split"><div id="zmap"></div><div>
  <div class="ctrl" id="zdates"></div><div class="ctrl"><button id="zplay">Ein Jahr abspielen</button></div>
  <p id="zcap" style="font-weight:700;min-height:3.2em;margin:10px 4px"></p><div class="legend"><span><i style="background:#ffb08a"></i>Tropen</span><span><i style="background:#ffc21a"></i>Zenitstand der Sonne</span></div></div></div>`;
  const D = [['21.03.', 80, 'Am 21. März steht die Sonne mittags über dem Äquator im Zenit.'], ['21.06.', 172, 'Am 21. Juni steht die Sonne über dem nördlichen Wendekreis im Zenit. Auf der Nordhalbkugel beginnt der Sommer.'], ['23.09.', 266, 'Am 23. September steht die Sonne wieder über dem Äquator im Zenit.'], ['21.12.', 355, 'Am 21. Dezember steht die Sonne über dem südlichen Wendekreis im Zenit. Bei uns beginnt der Winter.']];
  const lat = d => d >= 80 && d < 266 ? 23.44 * Math.sin(Math.PI * (d - 80) / 186) : -23.44 * Math.sin(Math.PI * ((d - 266 + 365) % 365) / 179);
  let day = 172, playing = false;
  const show = (d, txt) => { $('#zmap', root).innerHTML = mapSVG({ tropen: 1, sunLat: lat(d) }); if (txt) $('#zcap', root).textContent = txt; };
  $('#zdates', root).innerHTML = D.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join('');
  const mark = i => $$('#zdates button', root).forEach((c, k) => c.setAttribute('aria-pressed', k === i));
  $$('#zdates button', root).forEach(b => b.onclick = () => { playing = false; $('#zplay', root).textContent = 'Ein Jahr abspielen'; const x = D[b.dataset.i]; day = x[1]; show(day, x[2]); mark(+b.dataset.i); });
  const mon = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  $('#zplay', root).onclick = () => { playing = !playing; hold = 0; if (playing) mark(-1); $('#zplay', root).textContent = playing ? 'Anhalten' : 'Ein Jahr abspielen'; };
  let acc = 0;
  let hold = 0;
  ANIMS.push(dt => {
    if (!playing) return;
    if (hold > 0) { hold -= dt; if (hold <= 0) mark(-1); return; }
    acc += dt; if (acc < 0.07) return; acc = 0;
    const prev = day; day = (day + 1) % 365;
    const hit = D.findIndex(x => prev < x[1] && day >= x[1]);
    if (hit >= 0) { day = D[hit][1]; mark(hit); show(day, D[hit][2]); hold = 4; return; }
    const m = mon[Math.min(11, Math.floor(day / 30.5))];
    show(day, `${m}: Der Zenitstand wandert nach ${day >= 172 && day < 355 ? 'Süden' : 'Norden'}.`);
  });
  $$('#zdates button', root)[0].click();
  return '';
}
function zenitalFig(root) {
  root.innerHTML = `<div style="position:relative;aspect-ratio:2/1;border-radius:12px;overflow:hidden;background:#cfe7f7" id="zr">${['1', '1b', '2', '3', '4', '5', '6'].map(i => `<img src="img/tag${i}.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0">`).join('')}<svg id="zar" viewBox="0 0 1000 500" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></svg><div id="zfl" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none"></div></div>
  <div class="ctrl"><button id="zrp">Abspielen</button><input type="range" id="zrt" min="0" max="100" step="any" value="8" aria-label="Tageszeit"><b id="zrh" style="min-width:5.5em"></b></div>`;
  const imgs = $$('#zr img', root), rg = $('#zrt', root), fl = $('#zfl', root);
  const ar = $('#zar', root);
  const AX = [120, 230, 340, 450, 560, 670, 780, 890];
  ar.innerHTML = AX.map(() => `<g><path d="M0,0 V-46" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".55"/><path d="M-11,-36 L0,-52 L11,-36" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/><path d="M0,0 V-46" stroke="#e8562a" stroke-width="5" stroke-linecap="round"/><path d="M-11,-36 L0,-52 L11,-36" fill="none" stroke="#e8562a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g>`).join('');
  const arrows = [...ar.children];
  const drawArrows = () => {
    const v = pos, base = v < 22 ? 0 : v < 30 ? (v - 22) / 8 : v < 56 ? 1 : v < 64 ? (64 - v) / 8 : 0;
    arrows.forEach((g, i) => {
      const p = ((off * 0.35 + i * 0.37) % 1), y = 330 - p * 150, fade = Math.min(1, p * 4, (1 - p) * 4);
      g.setAttribute('transform', `translate(${AX[i] + (i % 2 ? 15 : -10)},${y})`);
      g.style.opacity = (base * fade * 0.85).toFixed(2);
    });
  };
  imgs[0].alt = 'Tropischer Regenwald im Tagesverlauf';
  const KEY = [[8.3, 0], [20.8, 1], [33, 2], [50, 3], [62, 4], [72, 5], [84, 5], [100, 6]];
  const CAP = [[0, 'Die Strahlen der Sonne erwärmen den tropischen Regenwald.'], [25, 'Immer mehr Wasser verdunstet. Es wird heiß und schwül.'], [53, 'Bereits früh am Tag kommt es zur Wolkenbildung.'], [66, 'Am Nachmittag setzt das tägliche Tropengewitter ein.'], [75, 'Große Wassermassen stürzen innerhalb kurzer Zeit vom Himmel.'], [90, 'Am Abend lösen sich die Wolken wieder auf.']];
  let playing = false, off = 0, flash = 0, pos = 8;
  const draw = () => {
    const v = pos, op = new Array(imgs.length).fill(0);
    if (v <= KEY[0][0]) op[0] = 1;
    else for (let k = 0; k < KEY.length - 1; k++) { const [a, ia] = KEY[k], [b, ib] = KEY[k + 1]; if (v >= a && v <= b) { const f = (v - a) / (b - a); op[ia] += 1 - f; op[ib] += f; break; } }
    // untere Bilder voll deckend, oberes blendet über (verhindert Durchscheinen)
    let top = op.findIndex((o, i) => o > 0 && op.slice(i + 1).every(x => x === 0));
    imgs.forEach((im, i) => { im.style.opacity = i < top && op[i] > 0 ? 1 : i === top ? (op.filter(x => x > 0).length > 1 ? op[i] : 1) : 0; });
    const hour = 6 + v / 100 * 12, h = Math.floor(hour), m = Math.round((hour - h) * 4) * 15 % 60;
    $('#zrh', root).textContent = `${m === 0 && Math.round((hour - h) * 4) === 4 ? h + 1 : h}:${String(m).padStart(2, '0')} Uhr`;
    let c = CAP[0][1]; CAP.forEach(x => { if (v >= x[0]) c = x[1]; });
    $('.cap', root.parentNode).textContent = c;
  };
  rg.oninput = () => { pos = +rg.value; playing = false; $('#zrp', root).textContent = 'Abspielen'; draw(); };
  $('#zrp', root).onclick = () => { playing = !playing; if (playing && pos >= 100) { pos = 0; rg.value = 0; } $('#zrp', root).textContent = playing ? 'Anhalten' : 'Abspielen'; };
  ANIMS.push(dt => {
    off += dt;
    if (playing) { pos = Math.min(100, pos + dt * 5); rg.value = pos; draw(); if (pos >= 100) { playing = false; $('#zrp', root).textContent = 'Nochmal abspielen'; } }
    const v = pos;
    if (!RM && v > 68 && v < 86) { if (flash <= 0 && Math.random() < dt * 0.6) flash = 0.35; }
    drawArrows();
    flash = Math.max(0, flash - dt); fl.style.opacity = flash > 0.25 || (flash > 0.08 && flash < 0.15) ? 0.55 : 0;
  });
  draw();
  return ' ';
}

const STEPS = [
  'Die bodennahen Luftmassen am Äquator werden stark erwärmt. Sie steigen auf und kühlen ab.',
  'Es bilden sich mächtige Wolken. Dann setzt wolkenbruchartiger Regen ein, meist begleitet von heftigen Gewittern: der Zenitalregen.',
  'Da ständig neue Luftmassen nach oben nachströmen, werden diese in etwa 10 bis 15 Kilometern Höhe nach Norden und Süden abgedrängt.',
  'An den Wendekreisen sinkt die Luft ab und wird dadurch wärmer. Hier herrscht hoher Luftdruck (H).',
  'Die absinkende, trockene Luft erwärmt sich, die Wolken lösen sich auf. Es ist trocken und der Himmel ist wolkenlos – hier liegen die Wüsten.',
  'Der Passatkreislauf wird am Boden geschlossen: Die Passatwinde wehen zurück zum Äquator, ins Gebiet mit tiefem Luftdruck (T).'];
function passatFig(root) {
  root.innerHTML = `<div class="ctrl tight"><span id="psteps" style="display:contents"><button data-s="0" aria-pressed="true">Alles</button>${STEPS.map((_, i) => `<button data-s="${i + 1}">${i + 1}</button>`).join('')}</span><span style="flex:1"></span><button id="pauto">Schritte nacheinander</button><button id="pplay">Pause</button><button id="plab" aria-pressed="true">Beschriftung</button></div>
  <div id="pw" class="pwfit"></div>`;
  const st = { play: !RM, step: 0, lab: true, auto: false };
  const build = () => { ANIMS = ANIMS.filter(f => !f._pw); $('#pw', root).innerHTML = passatSVG({ labels: st.lab }); const svg = $('#pw svg', root); animatePassat(svg, () => st); ANIMS[ANIMS.length - 1]._pw = 1; setStep(svg, st.step); };
  const cap = () => $('.cap', root.parentNode).innerHTML = st.step ? `<b>Schritt ${st.step}:</b> ${STEPS[st.step - 1]}` : 'Beobachte die Luftteilchen: <span style="color:#e0473c">rot = warm</span>, <span style="color:#2f7fd8">blau = kalt</span>. Wähle einen Schritt, um ihn genau anzusehen.';
  const go = s => { st.step = s; setStep($('#pw svg', root), s); $$('#psteps button', root).forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === s)); cap(); };
  $$('#psteps button', root).forEach(b => b.onclick = () => { st.auto = false; $('#pauto', root).setAttribute('aria-pressed', false); go(+b.dataset.s); });
  $('#pplay', root).onclick = () => { st.play = !st.play; $('#pplay', root).textContent = st.play ? 'Pause' : 'Bewegung starten'; };
  $('#pplay', root).textContent = st.play ? 'Pause' : 'Bewegung starten';
  $('#plab', root).onclick = () => { st.lab = !st.lab; $('#plab', root).setAttribute('aria-pressed', st.lab); build(); };
  let acc = 0;
  $('#pauto', root).onclick = () => { st.auto = !st.auto; $('#pauto', root).setAttribute('aria-pressed', st.auto); acc = 0; if (st.auto) go(1); };
  ANIMS.push(dt => { if (!st.auto) return; acc += dt; if (acc > 6) { acc = 0; go(st.step % 6 + 1); } });
  build(); setTimeout(cap, 0);
  return ' ';
}
function wandertFig(root) {
  const D = [['21.03.', 0, 'März: Die Sonne steht über dem Äquator im Zenit. Das Regengebiet liegt am Äquator.'], ['21.06.', 1, 'Juni: Der Zenitstand ist am nördlichen Wendekreis. Der ganze Kreislauf und das Regengebiet sind nach Norden gewandert. Nördlich des Äquators ist jetzt Regenzeit.'], ['23.09.', 0, 'September: Der Zenitstand ist wieder über dem Äquator – das Regengebiet auch.'], ['21.12.', -1, 'Dezember: Der Zenitstand ist am südlichen Wendekreis. Das Regengebiet ist nach Süden gewandert. Südlich des Äquators ist jetzt Regenzeit, im Norden Trockenzeit.']];
  root.innerHTML = `<div class="ctrl" id="wd">${D.map((d, i) => `<button data-i="${i}">${d[0]}</button>`).join('')}<button id="wplay">Jahr abspielen</button></div>
  <div id="wp"></div><div style="max-width:420px;margin:10px auto 0" id="wm"></div>`;
  const st = { play: !RM };
  let s = 0, target = 1, playing = false, idx = 1;
  const draw = () => {
    ANIMS = ANIMS.filter(f => !f._w);
    $('#wp', root).innerHTML = passatSVG({ s, labels: true, veglabels: false });
    const svg = $('#wp svg', root); animatePassat(svg, () => st); ANIMS[ANIMS.length - 1]._w = 1;
    $('#wm', root).innerHTML = mapSVG({ rain: s * 13, sunLat: s * 23.44, clipExtra: 1 }) + '<div class="legend"><span><i style="background:#7fb3ee"></i>Regengebiet</span><span><i style="background:#ffc21a"></i>Zenitstand</span></div>';
  };
  const pick = i => { idx = i; target = D[i][1]; $$('#wd button[data-i]', root).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); $('.cap', root.parentNode).textContent = D[i][2]; };
  $$('#wd button[data-i]', root).forEach(b => b.onclick = () => { playing = false; $('#wplay', root).textContent = 'Jahr abspielen'; pick(+b.dataset.i); });
  $('#wplay', root).onclick = () => { playing = !playing; $('#wplay', root).textContent = playing ? 'Anhalten' : 'Jahr abspielen'; };
  let acc = 0, hold = 0;
  ANIMS.push(dt => {
    if (Math.abs(s - target) > 0.001) { acc += dt; if (acc > .05) { acc = 0; s += Math.sign(target - s) * Math.min(Math.abs(target - s), 0.06); draw(); } }
    else if (playing) { hold += dt; if (hold > 2.6) { hold = 0; pick((idx + 1) % 4); } }
  });
  s = 1; draw(); pick(1);
  return ' ';
}
function zonenFig(root) {
  root.innerHTML = `<div class="split"><div id="zk"></div><div><div class="ctrl"><button id="zk1" aria-pressed="true">Nur Nummern</button><button id="zk2">Klimazonen zeigen</button><button id="zk3">Wechsel- / stetige Klimate</button></div><div id="zkl"></div></div></div>`;
  const show = m => {
    $('#zk', root).innerHTML = mapSVG({ mode: 'zones', blank: m === 1, nums: 1, hatch: m === 3 });
    $$('.ctrl button', root).forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === m));
    $('#zkl', root).innerHTML = m === 1 ? '<p>Wie heißen die Zonen 1 bis 7? Überlege zuerst selbst – dann schau nach.</p>' :
      m === 2 ? '<div class="legend" style="display:grid">' + ZNAME.map((n, i) => `<span><i style="background:${ZCOL[i]}"></i>${n}</span>`).join('') + '</div>' :
      '<div class="legend" style="display:grid"><span><i style="background:repeating-linear-gradient(45deg,#0005 0 2px,#fff 2px 6px)"></i>schraffiert: Wechselklimate (Regen- und Trockenzeit wechseln)</span><span><i style="background:#fff"></i>ohne Schraffur: stetige Klimate (das ganze Jahr ähnlich)</span></div>';
    $('.cap', root.parentNode).textContent = m === 3 ? 'Wechselklimate: 1, 3, 5, 7 – stetige Klimate: 2, 4, 6.' : m === 2 ? 'Die Zonen wiederholen sich nördlich und südlich des Äquators spiegelbildlich.' : 'Vereinfachte Karte wie auf AB 4.';
  };
  $('#zk1', root).onclick = () => show(1); $('#zk2', root).onclick = () => show(2); $('#zk3', root).onclick = () => show(3);
  setTimeout(() => show(1), 0);
  return ' ';
}

/* ================= Klimadiagramme ================= */
const KD = {
  algier: { n: 'Algier', land: 'Algerien', h: 23, T: [10.8, 11.4, 12.5, 14.6, 17.7, 21.3, 24.3, 24.9, 22.9, 19.9, 14.6, 11.7], N: [79, 83, 74, 60, 41, 17, 4, 6, 35, 76, 93, 112], tj: '17,2', nj: 681 },
  assuan: { n: 'Assuan', land: 'Ägypten', h: 200, T: [15.8, 17.9, 22.1, 26.8, 30.5, 33.5, 33.4, 33.0, 31.2, 27.8, 21.9, 17.0], N: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], tj: '25,9', nj: 1 },
  timbuktu: { n: 'Timbuktu', land: 'Mali', h: 264, T: [21.3, 24.2, 27.4, 31.1, 34.2, 34.1, 32.0, 30.3, 31.1, 31.7, 26.2, 21.7], N: [0, 0, 0, 2, 2, 15, 57, 66, 26, 2, 0, 0], tj: '28,7', nj: 174 },
  kisangani: { n: 'Kisangani', land: 'Kongo', h: 460, T: [26, 26, 26, 26, 26, 25, 25, 25, 25, 25, 25, 25], N: [95, 115, 152, 181, 167, 115, 100, 186, 174, 228, 177, 114], tj: '25,4', nj: 1804 }
};
const MB = 'JFMAMJJASOND';
function klimaSVG(k, o = {}) {
  const d = KD[k];
  const top = Math.max(80, Math.ceil(Math.max(...d.N) / 20) * 20);
  const X0 = 70, X1 = 370, Y0 = 470, ph = 360, sc = ph / top; // 1 mm = sc px ; 1 °C = 2 sc px
  const yN = n => Y0 - n * sc, yT = t => Y0 - t * 2 * sc, cw = (X1 - X0) / 12;
  let s = `<svg viewBox="0 0 440 540" role="img" aria-label="Klimadiagramm ${d.n}"><rect width="440" height="540" fill="#fff" rx="10"/>`;
  s += `<text x="220" y="34" text-anchor="middle" font-size="20" font-weight="800" font-family="Nunito" fill="#2a2118">${d.n} (${d.land}), ${d.h} m</text>`;
  s += `<text x="${X0}" y="66" font-size="17" font-weight="800" fill="#c0392b" font-family="Nunito">${d.tj} °C</text><text x="${X1}" y="66" text-anchor="end" font-size="17" font-weight="800" fill="#1f5fae" font-family="Nunito">${d.nj} mm</text>`;
  for (let n = 0; n <= top; n += 20) { const y = yN(n); s += `<line x1="${X0}" x2="${X1}" y1="${y}" y2="${y}" stroke="#d9d2c4"/><text x="${X1 + 8}" y="${y + 5}" font-size="13" fill="#1f5fae" font-family="Nunito">${n}</text>`; if (n / 2 <= 40) s += `<text x="${X0 - 8}" y="${y + 5}" text-anchor="end" font-size="13" fill="#c0392b" font-family="Nunito">${n / 2}</text>`; }
  s += `<text x="${X0 - 8}" y="${yN(Math.min(top, 80)) - 16}" text-anchor="end" font-size="13" font-weight="800" fill="#c0392b" font-family="Nunito">°C</text><text x="${X1 + 8}" y="${yN(top) - 14}" font-size="13" font-weight="800" fill="#1f5fae" font-family="Nunito">mm</text>`;
  d.N.forEach((n, i) => {
    const x = X0 + i * cw;
    s += `<rect class="mcol" data-m="${i}" x="${x}" y="${Y0 - ph}" width="${cw}" height="${ph + 30}" fill="transparent"/>`;
    s += `<rect x="${x + 3}" y="${yN(n)}" width="${cw - 6}" height="${n * sc}" fill="#4a90e2" pointer-events="none"/>`;
    s += `<text x="${x + cw / 2}" y="${Y0 + 20}" text-anchor="middle" font-size="14" font-weight="700" fill="#2a2118" font-family="Nunito" pointer-events="none">${MB[i]}</text>`;
  });
  s += `<polyline points="${d.T.map((t, i) => (X0 + i * cw + cw / 2) + ',' + yT(t)).join(' ')}" fill="none" stroke="#e0473c" stroke-width="4" stroke-linejoin="round" pointer-events="none"/>`;
  s += `<line x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}" stroke="#2a2118" stroke-width="2"/><line x1="${X0}" x2="${X0}" y1="${Y0}" y2="${Y0 - ph}" stroke="#2a2118" stroke-width="2"/><line x1="${X1}" x2="${X1}" y1="${Y0}" y2="${Y0 - ph}" stroke="#2a2118" stroke-width="2"/>`;
  s += `<g class="hl" pointer-events="none"></g>`;
  if (o.marks) { const P = { 1: [220, 34], 2: [X0 + 30, 62], 3: [X1 - 40, 62], 4: [X0 + cw * 7.5, yT(d.T[7]) - 28], 5: [X0 + cw * 11.5, yN(d.N[11]) + 30], 6: [X0 - 40, yN(40)], 7: [X1 + 44, yN(60)], 8: [X0 + cw * 2.5, Y0 + 44] }; o.marks.forEach(m => { const p = P[m]; s += MARK(p[0], p[1], m); }); }
  return s + '</svg>';
}
function klimaFig(root) {
  root.innerHTML = `<div class="ctrl" id="kds">${Object.keys(KD).map(k => `<button data-k="${k}">${KD[k].n}</button>`).join('')}</div><div class="split"><div id="kdd" style="max-width:460px"></div><div>
  <p><b>So liest du ein Klimadiagramm:</b></p><ul><li><b style="color:#e0473c">Rote Kurve</b> = Temperatur (linke Skala, °C)</li><li><b style="color:#1f5fae">Blaue Säulen</b> = Niederschlag (rechte Skala, mm)</li><li>Oben: Jahresmitteltemperatur und Jahresniederschlag</li><li>Ragt die Säule <b>über</b> die Kurve → <b>humid</b> (feucht). Bleibt sie <b>darunter</b> → <b>arid</b> (trocken).</li></ul>
  <table style="border-collapse:collapse;font-size:15px"><tr><td colspan="2"><b>Durchschnittstemperatur</b></td></tr>${[['sehr kalt', 'unter −15 °C'], ['kalt', '−15 °C bis 0 °C'], ['mild', '0 °C bis 15 °C'], ['warm', '15 °C bis 25 °C'], ['heiß', 'über 25 °C']].map(r => `<tr><td style="padding:2px 14px 2px 0">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div></div>`;
  const show = k => { $('#kdd', root).innerHTML = klimaSVG(k); $$('#kds button', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
  $$('#kds button', root).forEach(b => b.onclick = () => show(b.dataset.k));
  show('algier');
  return 'Die Werte stammen aus deinen Klimatabellen (AB 5.1).';
}
/* Vegetations-Bilder */
function vegPic(k) {
  const bg = ['#9fd3f2', '#a9d8f5', '#bfe3f7', '#a7d4f2'][k];
  let s = `<svg viewBox="0 0 300 170" aria-hidden="true"><rect width="300" height="170" fill="${bg}"/>`;
  if (k === 0) { s += `<rect y="130" width="300" height="40" fill="#3d6b2a"/>`; for (let x = 10; x < 300; x += 34) s += `<rect x="${x - 3}" y="${40 + (x % 3) * 10}" width="6" height="100" fill="#5b3c20"/><circle cx="${x}" cy="${40 + (x % 3) * 10}" r="26" fill="#1f6f3b"/>`; for (let x = 0; x < 300; x += 26) s += `<circle cx="${x}" cy="98" r="20" fill="#2e8b4a"/><circle cx="${x + 13}" cy="128" r="16" fill="#46a85d"/>`; }
  if (k === 1) { s += `<rect y="118" width="300" height="52" fill="#d7b75a"/>`; for (let x = 0; x < 300; x += 7) s += `<path d="M${x} 170 l3 -${40 + (x % 5) * 6} 3 ${40 + (x % 5) * 6}z" fill="${x % 2 ? '#c9a446' : '#b8933a'}"/>`; s += `<rect x="78" y="64" width="6" height="60" fill="#5b3c20"/><ellipse cx="81" cy="62" rx="44" ry="11" fill="#4d7a2a"/><rect x="226" y="80" width="5" height="44" fill="#5b3c20"/><ellipse cx="228" cy="78" rx="32" ry="8" fill="#4d7a2a"/>`; }
  if (k === 2) { s += `<circle cx="240" cy="40" r="22" fill="#ffc21a"/><path d="M0 120 Q70 90 150 118 T300 110 V170 H0Z" fill="#f2cf78"/><path d="M0 145 Q90 125 180 146 T300 140 V170 H0Z" fill="#e5b65e"/><g fill="#2e7d3a"><rect x="60" y="102" width="4" height="26"/><path d="M62 100 l-16 6 M62 100 l16 4 M62 100 l-10 -10 M62 100 l12 -9" stroke="#2e7d3a" stroke-width="5" stroke-linecap="round"/></g>`; }
  if (k === 3) { s += `<rect y="118" width="300" height="52" fill="#c9b07a"/>`; [[50, 1], [150, 1.2], [245, .9]].forEach(([x, z]) => s += `<g transform="translate(${x},126) scale(${z})"><path d="M-3 0 q-4 -30 2 -50 M2 0 q6 -24 -1 -46" stroke="#6b4a2a" stroke-width="7" fill="none"/><ellipse cx="0" cy="-56" rx="30" ry="20" fill="#6f8f4a"/><ellipse cx="-16" cy="-48" rx="16" ry="12" fill="#86a65a"/></g>`); for (let x = 10; x < 300; x += 24) s += `<ellipse cx="${x}" cy="140" rx="12" ry="7" fill="#7d9852"/>`; }
  return s + '</svg>';
}
const VLEG = [['#037715', 'Tropischer Regenwald'], ['#76d644', 'Feuchtsavanne'], ['#d1e401', 'Trockensavanne'], ['#f38f09', 'Dornsavanne'], ['#fddb5c', 'Wüste'], ['#739c01', 'Hartlaubgewächse']];
function vegFig(root) {
  root.innerHTML = `<div class="vcards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">${[['v_regenwald', 'Tropischer Regenwald', 'immer feucht und heiß'], ['v_savanne', 'Savanne', 'Regenzeit und Trockenzeit'], ['v_wueste', 'Wüste', 'fast immer trocken'], ['v_hartlaub', 'Hartlaubgewächse', 'trockene Sommer, feuchte Winter']].map(v => `<div class="vcard"><img src="img/${v[0]}.jpg" alt="${v[1]}" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover"><div><b>${v[1]}</b>${v[2]}</div></div>`).join('')}</div>
  <div class="split" style="margin-top:14px"><div><img src="img/karte_veg.jpg" alt="Karte der Vegetationszonen Afrikas" style="display:block;width:100%;border-radius:12px"></div><div class="legend" style="display:grid;align-content:start;gap:8px;font-size:16px">${VLEG.map(l => `<span><i style="background:${l[0]};width:22px;height:22px"></i>${l[1]}</span>`).join('')}<p class="hint">Vereinfachte Karte: Die Vegetationszonen folgen grob den Klimazonen. Gebirge und Meeresströmungen verschieben sie an manchen Stellen.</p></div></div>`;
  return 'Vom Äquator zu den Wendekreisen wird es immer trockener: Regenwald → Feuchtsavanne → Trockensavanne → Dornsavanne → Wüste.';
}

function monsunFig(root) {
  root.innerHTML = `<div class="ctrl"><button id="ms" aria-pressed="true">Sommermonsun (Juni–Oktober)</button><button id="mw">Wintermonsun (November–Februar)</button></div><svg viewBox="0 0 1000 563" id="msvg"></svg>`;
  const svg = $('#msvg', root);
  let summer = true, off = 0;
  const draw = () => {
    let s = `${LBSTYLE}<image href="img/monsun_bg.jpg" x="0" y="0" width="1000" height="563"/>`;
    if (summer) s += `<rect width="1000" height="563" fill="#4a5a70" opacity=".22"/>`;
    s += T(48, 470, 'Indischer', { fs: 16 }) + T(48, 489, 'Ozean', { fs: 16 }) + T(140, 350, 'Mumbai', { fs: 15 }) + T(345, 318, 'Westghats', { fs: 17 }) + T(490, 272, 'Hochland von Dekkan', { fs: 16 }) + T(780, 440, 'Gangestiefland', { fs: 16 }) + T(905, 118, 'Himalaya', { fs: 18 }) + T(40, 40, 'SW', { fs: 26, a: 'start' }) + T(960, 40, 'NO', { fs: 26, a: 'end' });
    const p0 = summer ? [20, 330] : [960, 150], p1 = summer ? [960, 150] : [20, 330];
    for (let i = 0; i < 7; i++) { const t = ((off * 0.12 + i / 7) % 1); const x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t - Math.sin(t * Math.PI) * 90; s += `<path d="M-20,-11 L16,0 L-20,11 Z" transform="translate(${x},${y}) rotate(${summer ? -12 : 168})" fill="${summer ? '#1f5fae' : '#d0662a'}" stroke="#fff" stroke-width="2"/>`; }
    if (summer) {
      s += `<g transform="translate(0,-115)">${cloud(310, .55, true)}</g><g transform="translate(0,-160)">${cloud(780, .7, true)}</g>`;
      [[250, 370, 212, 290], [690, 870, 166, 380]].forEach(([a, b, y1, y2]) => { for (let x = a; x < b; x += 12) s += `<line x1="${x}" y1="${y1}" x2="${x - 9}" y2="${y2}" stroke="#2f6fbf" stroke-width="3" stroke-dasharray="10 9" stroke-dashoffset="${-off * 80}"/>`; });
    } else s += `<circle cx="520" cy="80" r="54" fill="#ffd23f" opacity=".35"/><circle cx="520" cy="80" r="34" fill="#ffc21a" stroke="#f08a00" stroke-width="3"/>`;
    svg.innerHTML = s;
    $('.cap', root.parentNode).textContent = summer ? 'Sommermonsun: Der Wind weht aus Südwesten vom Meer. Er bringt sehr feuchte Luft – an den Gebirgen regnet es besonders stark (Stauregen).' : 'Wintermonsun: Der Wind weht aus Nordosten aus dem Inneren Asiens. Er ist trocken – es ist Trockenzeit.';
  };
  $('#ms', root).onclick = () => { summer = true; $('#ms', root).setAttribute('aria-pressed', true); $('#mw', root).setAttribute('aria-pressed', false); draw(); };
  $('#mw', root).onclick = () => { summer = false; $('#mw', root).setAttribute('aria-pressed', true); $('#ms', root).setAttribute('aria-pressed', false); draw(); };
  let acc = 0;
  ANIMS.push(dt => { if (RM) return; off += dt; acc += dt; if (acc > .06) { acc = 0; draw(); } });
  setTimeout(draw, 0);
  return ' ';
}

/* ================= Stationen ================= */
const BX = {"station-1": "<div class=\"bx tipp\"><b>Tipp</b>Merkhilfe zum Namen <b>Wendekreis</b>: Hier „wendet“ die Sonne scheinbar und wandert wieder zurück Richtung Äquator.</div>", "station-2": "<div class=\"bx rekord\"><b>Rekord</b>2000 mm Regen im Jahr bedeuten: Würde kein Wasser abfließen oder verdunsten, stünde es am Jahresende <b>2 Meter</b> hoch – höher als ein Erwachsener. In Erfurt wären es nur etwa 0,5 Meter.</div>", "station-5": "<div class=\"bx tipp\"><b>Tipp</b>So kannst du dir <b>spiegelbildlich</b> vorstellen: Klappst du Afrika am Äquator zusammen wie ein Buch, liegen gleiche Klimazonen aufeinander.</div>", "station-6": "<div class=\"bx tipp\"><b>Tipp</b>Merkhilfe: <b>a</b>rid – wie <b>a</b>usgetrocknet. Bei <b>humid</b> ist es feucht.</div>", "monsun": "<div class=\"bx besser\"><b>Besserwisser</b>Das Wort <b>Monsun</b> kommt aus dem Arabischen: <i>mausim</i> bedeutet „Jahreszeit“.</div>"};
const ST = [
 { id: 'station-1', bx: BX['station-1'], short: 'Sonne & Erde', title: 'Die Sonne erwärmt die Erde unterschiedlich', ab: 'Folien: Erwärmung und Zenitstand',
   merke: `<p>Aufgrund der Wölbung unserer Erde wird diese durch die Sonne unterschiedlich stark erwärmt. Der Einfallswinkel der Sonne beträgt im Bereich des Äquators nahezu 90° und ist an den Polen wesentlich geringer. Dadurch wird der Bereich der Tropen am stärksten erwärmt.</p>
   <ul><li><b>Zenitstand:</b> Die Sonne steht mittags senkrecht (90°) über einem Ort.</li><li>Die <b>Tropen</b> liegen zwischen dem nördlichen und dem südlichen <b>Wendekreis</b> (23,5° N und 23,5° S).</li><li>Der Zenitstand wandert im Laufe des Jahres zwischen den Wendekreisen hin und her. Ursache: die Bewegung der Erde um die Sonne (<b>Revolution</b>) und die Neigung der Erdachse um 23,5°.</li></ul>`,
   figs: [einstrahlung, zenitFig],
   tasks: [
    { type: 'mc', q: 'Wo treffen die Sonnenstrahlen am steilsten (fast 90°) auf die Erde?', o: ['in der Nähe des Äquators', 'an den Polen', 'in Deutschland', 'überall gleich'], a: 0, why: 'Am Äquator trifft das Strahlenbündel auf eine kleine Fläche – dort wird es am wärmsten.' },
    { type: 'gap', q: 'Ergänze den Merksatz.', text: 'Aufgrund der {{Wölbung}} unserer Erde wird diese durch die Sonne unterschiedlich stark erwärmt. Der Einfallswinkel der Sonne beträgt im Bereich des {{Äquators|Äquator}} nahezu {{90°|90 grad|90}} und ist an den {{Polen}} wesentlich geringer. Dadurch wird der Bereich der {{Tropen}} am stärksten erwärmt.', extra: ['Wendekreise'] },
    { type: 'match', q: 'Wo steht die Sonne mittags im Zenit? Ordne zu.', rows: [['21. März', 'über dem Äquator'], ['21. Juni', 'über dem nördlichen Wendekreis'], ['23. September', 'über dem Äquator'], ['21. Dezember', 'über dem südlichen Wendekreis']], opts: ['über dem Äquator', 'über dem nördlichen Wendekreis', 'über dem südlichen Wendekreis', 'über Deutschland'] },
    { type: 'tf', lv: 'p', q: 'Richtig oder falsch?', items: [['Zenitstand bedeutet: Die Sonne steht mittags senkrecht über einem Ort.', true], ['Am Äquator steht die Sonne zweimal im Jahr im Zenit.', true], ['Über den Wendekreisen steht die Sonne nur einmal im Jahr im Zenit.', true], ['Die Sonne bewegt sich wirklich zwischen den Wendekreisen hin und her.', false], ['In Deutschland steht die Sonne im Sommer im Zenit.', false]] },
    { type: 'mc', lv: 'p', q: 'Warum wandert der Zenitstand im Laufe des Jahres?', o: ['Die Erde bewegt sich um die Sonne und ihre Achse ist um 23,5° geneigt.', 'Die Sonne wandert um die Erde.', 'Die Erde dreht sich einmal am Tag um sich selbst.', 'Der Mond schiebt die Sonne weiter.'], a: 0, why: 'Revolution der Erde + geneigte Erdachse → der Zenitstand pendelt zwischen den Wendekreisen.' },
    { type: 'mc', q: 'Am 21. Juni steht die Sonne am nördlichsten. Welche Jahreszeit beginnt dann bei uns?', o: ['Sommer', 'Winter', 'Frühling', 'Herbst'], a: 0 }
   ] },
 { id: 'station-2', bx: BX['station-2'], short: 'Zenitalregen', title: 'Zenitalregen', ab: 'AB 1',
   merke: `<p>In den Tropen regnet es fast jeden Tag – meist am Nachmittag mit kräftigen Gewittern. Diese Niederschläge heißen <b>Zenitalregen</b>.</p><ul><li>Die Sonne steht (fast) senkrecht, also im <b>Zenit</b>. Dort ist die <b>Verdunstung</b> am stärksten.</li><li>Ablauf: Die Sonne erwärmt den Regenwald → Wasser verdunstet, es wird heiß und schwül → früh am Tag bilden sich Wolken → am Nachmittag Gewitter → große Wassermassen stürzen vom Himmel.</li><li>Im tropischen Regenwald fallen meist über 1500 mm Regen im Jahr, oft 2000 bis 2500 mm.</li></ul>`,
   figs: [zenitalFig],
   tasks: [
    { type: 'order', q: 'Bringe die Sätze in die richtige Reihenfolge (AB 1, Aufgabe 1). Tippe sie nacheinander an.', items: ['Die Strahlen der Sonne erwärmen den tropischen Regenwald.', 'Immer mehr Wasser verdunstet. Es wird heiß und schwül.', 'Bereits früh am Tag kommt es zur Wolkenbildung.', 'Am Nachmittag setzt das tägliche Tropengewitter ein.', 'Große Wassermassen stürzen innerhalb kurzer Zeit vom Himmel.'] },
    { type: 'mc', q: 'Warum nennt man diese Niederschläge „Zenitalregen“?', o: ['Sie fallen dort, wo die Sonne im Zenit steht und am meisten Wasser verdunstet.', 'Weil es nur genau um 12 Uhr regnet.', 'Weil der Regen aus dem Zenit-Gebirge kommt.', 'Weil es nur einmal im Jahr regnet.'], a: 0 },
    { type: 'gap', lv: 'p', q: 'Erkläre den Namen „Zenitalregen“. Ergänze.', text: 'Die Zenitalregen hängen eng mit der starken {{Verdunstung}} in den Tropen zusammen. Die Verdunstung ist dort am stärksten, wo die Sonne {{senkrecht}} über der Erdoberfläche steht. Man sagt: Die Sonne steht im {{Zenit}}. Das ist in der Nähe des {{Äquators|Äquator}} der Fall.' },
    { type: 'tf', q: 'Der tropische Regenwald trägt seinen Namen zu Recht. Richtig oder falsch?', items: [['Im tropischen Regenwald regnet es fast täglich.', true], ['Der Regen fällt meist am Nachmittag, oft mit Gewittern.', true], ['Am Vormittag bleibt der Himmel immer wolkenlos.', false], ['Im Jahr fallen meist über 1500 mm Niederschlag.', true]] }
   ] },
 { id: 'station-3', short: 'Passatkreislauf', title: 'Der Passatkreislauf', ab: 'AB 2',
   merke: `<p><b>Gebiete mit ganzjähriger Trockenheit bzw. Feuchte – Ursache:</b></p><ul><li>am Äquator steigt ständig erwärmte Luft auf und kühlt sich ab</li><li>es bilden sich Wolken, es regnet</li><li>in der Höhe strömt die Luft nach Norden und Süden, sinkt ab und erwärmt sich → es herrscht Trockenheit</li><li>Luft strömt als <b>Passatwind</b> zum Äquator zurück</li></ul><p class="hint">H = hoher Luftdruck (Luft sinkt ab) · T = tiefer Luftdruck (Luft steigt auf) · ITC = innertropische Konvergenzzone</p>`,
   figs: [passatFig],
   tasks: [
    { type: 'order', lv: 'b', q: 'Bringe den Passatkreislauf in die richtige Reihenfolge.', items: ['Am Äquator steigt erwärmte Luft auf und kühlt sich ab.', 'Es bilden sich Wolken, es regnet.', 'In der Höhe strömt die Luft nach Norden und Süden.', 'An den Wendekreisen sinkt die Luft ab und erwärmt sich – es ist trocken.', 'Die Luft strömt als Passatwind zum Äquator zurück.'] },
    { type: 'order', lv: 'p', q: 'Bringe die sechs Sätze von AB 2 in die richtige Reihenfolge.', items: STEPS },
    { type: 'label', q: 'Beschrifte den Passatkreislauf (wie auf AB 2).', fig: 'passat', marks: [[1, 'T – tiefer Luftdruck', 500, 496], [2, 'H – hoher Luftdruck', 80, 496], [3, 'Nordostpassat', 290, 458], [4, 'Südostpassat', 710, 458], [5, 'Äquator', 500, 560], [6, 'Höhenwind nach Norden', 290, 150, 'p'], [7, 'Luft sinkt ab und erwärmt sich', 118, 300, 'p'], [8, 'Luft steigt auf und kühlt ab', 470, 250, 'p'], [9, 'Zenitalregen', 500, 400, 'p']] },
    { type: 'gap', q: 'Vervollständige die Sätze von AB 2.', text: '① Die bodennahen Luftmassen steigen auf und {{kühlen ab|kühlen sich ab|kühlen}}.<br>② Es bilden sich mächtige {{Wolken|Gewitterwolken|Regenwolken}}. Dann setzt wolkenbruchartiger Regen ein, meist begleitet von heftigen {{Gewittern|Gewitter}}.<br>③ Da ständig neue {{Luftmassen|Luft}} nach oben nachströmen, werden diese in etwa 10 bis 15 Kilometern Höhe nach Norden und Süden abgedrängt.<br>④ An den {{Wendekreisen|Wendekreis}} sinkt die Luft ab und wird dadurch wärmer.<br>⑤ Die absinkende, trockene Luft {{erwärmt sich|erwärmt}}. Es ist trocken und der Himmel ist {{wolkenlos|klar}}.<br>⑥ Der Passatkreislauf wird am Boden geschlossen. Die Passatwinde wehen zurück zum {{Äquator}}.' },
    { type: 'tf', lv: 'p', q: 'Richtig oder falsch?', items: [['Am Äquator herrscht tiefer Luftdruck (T).', true], ['An den Wendekreisen steigt die Luft auf.', false], ['Der Wind am Boden weht vom Hoch zum Tief.', true], ['Die Passatwinde sind feucht und bringen Regen in die Wüste.', false]] }
   ] },
 { id: 'station-4', short: 'Regenzeit wandert', title: 'Die Regenzeit wandert', ab: 'AB 3',
   merke: `<ul><li>Die Passatwinde werden durch die Drehung der Erde (<b>Erdrotation</b>) abgelenkt: Auf der Nordhalbkugel wehen sie aus Nordosten (<b>Nordostpassat</b>), auf der Südhalbkugel aus Südosten (<b>Südostpassat</b>). Am Äquator treffen sie zusammen.</li><li>Der Passatkreislauf <b>wandert mit dem Zenitstand der Sonne</b>: im Nordsommer nach Norden, im Nordwinter nach Süden. Mit ihm wandert das Regengebiet.</li><li>Wo der Regen hinkommt, ist <b>Regenzeit</b>, sonst <b>Trockenzeit</b>. Regen- und Trockenzeit wechseln sich ab: <b>Wechselklima</b>.</li><li>Direkt am Äquator ist es das ganze Jahr warm und feucht: <b>stetiges Klima</b>.</li></ul>`,
   figs: [wandertFig],
   tasks: [
    { type: 'mc', q: 'Wohin verlagert sich das Regengebiet bis zum 21. Juni?', o: ['nach Norden', 'nach Süden', 'es bleibt am Äquator', 'nach Osten'], a: 0, why: 'Es folgt dem Zenitstand – am 21.06. ist der am nördlichen Wendekreis.' },
    { type: 'mc', q: 'Warum heißt der Passat auf der Nordhalbkugel „Nordostpassat“?', o: ['Er wird durch die Erdrotation abgelenkt und weht aus Nordosten.', 'Er weht nach Nordosten.', 'Er entsteht im Nordosten von Afrika.', 'Er weht nur im Herbst.'], a: 0, why: 'Winde werden nach dem benannt, woher sie kommen.' },
    { type: 'sort', q: 'Wechselklima oder stetiges Klima? Tippe eine Karte an und dann das passende Feld.', cats: ['Wechselklima', 'stetiges Klima'], items: [['Regenzeit und Trockenzeit wechseln sich ab.', 0], ['Das ganze Jahr warm und feucht.', 1], ['Gebiet direkt am Äquator', 1], ['Gebiete zwischen Äquator und Wendekreis', 0], ['Hier wechseln Regen und Trockenheit mit dem Zenitstand.', 0]] },
    { type: 'tf', lv: 'p', q: 'Richtig oder falsch?', items: [['Am 21. Dezember ist südlich des Äquators Regenzeit.', true], ['Am Äquator gibt es eine lange Trockenzeit.', false], ['Nordost- und Südostpassat treffen am Äquator zusammen.', true], ['Die Regenzeit wandert mit dem Zenitstand der Sonne.', true]] },
    { type: 'gap', lv: 'p', q: 'Ergänze.', text: 'Die Gebiete, in denen sich Regen- und Trockenzeit abwechseln, haben ein {{Wechselklima}}. Am Äquator stehen die Gebiete ganzjährig unter dem Einfluss des Zenitstandes. Es ist das ganze Jahr warm und feucht. Man spricht von einem {{stetigen Klima|stetiges Klima|stetigen}}.' }
   ] },
 { id: 'station-5', bx: BX['station-5'], short: 'Klimazonen', title: 'Die Klimazonen Afrikas', ab: 'AB 4',
   merke: `<ul><li>Afrika liegt beiderseits des Äquators. Deshalb wiederholen sich die Klimazonen nördlich und südlich des Äquators <b>spiegelbildlich</b>.</li><li>Vom Äquator aus: <b>Äquatoriale Klimazone</b> → <b>Zone des tropischen Wechselklimas</b> → <b>Passatklimazone</b> → <b>Subtropische Klimazone</b>.</li><li><b>Wechselklimate:</b> Regen- und Trockenzeit wechseln sich ab. <b>Stetige Klimate:</b> das ganze Jahr ähnlich (immer feucht oder immer trocken).</li></ul>`,
   figs: [zonenFig],
   tasks: [
    { type: 'label', q: 'Wie heißen die Klimazonen? Ordne zu.', fig: 'zonen', marks: [[1, ZNAME[3]], [2, ZNAME[2]], [3, ZNAME[1]], [4, ZNAME[0]], [5, ZNAME[1], 0, 0, 'p'], [6, ZNAME[2], 0, 0, 'p'], [7, ZNAME[3], 0, 0, 'p']] },
    { type: 'sort', q: 'Wechselklima oder stetiges Klima?', cats: ['Wechselklima', 'stetiges Klima'], items: [[ZNAME[0], 1], [ZNAME[1], 0], [ZNAME[2], 1], [ZNAME[3], 0]] },
    { type: 'mc', q: 'Warum gibt es die Klimazonen nördlich und südlich des Äquators zweimal?', o: ['Der Passatkreislauf läuft auf beiden Seiten des Äquators gleich ab.', 'Weil Afrika so groß ist.', 'Weil es im Süden mehr Berge gibt.', 'Weil die Sonne im Süden nie scheint.'], a: 0 }
   ] },
 { id: 'station-6', bx: BX['station-6'], short: 'Klimadiagramme', title: 'Klimadiagramme lesen', ab: 'AB 5 und 5.1',
   merke: `<ul><li>Ein Klimadiagramm zeigt die <b>Temperatur</b> (rote Kurve, °C) und den <b>Niederschlag</b> (blaue Säulen, mm) für jeden Monat.</li><li>Oben stehen: Name der Klimastation, Staat, Höhe über dem Meeresspiegel, Jahresmitteltemperatur und Jahressumme der Niederschläge.</li><li><b>arid</b> (trocken): Die Niederschlagssäule endet unterhalb der Temperaturkurve – Niederschlag geringer als Verdunstung (N &lt; V).</li><li><b>humid</b> (feucht): Die Säule ragt über die Kurve – Niederschlag größer als Verdunstung (N &gt; V).</li></ul>`,
   figs: [klimaFig],
   tasks: [
    { type: 'label', q: 'Der Aufbau eines Klimadiagramms: Was zeigen die Nummern?', fig: 'klima', marks: [[1, 'Name der Station, Staat, Höhe'], [2, 'Jahresmitteltemperatur', 0, 0, 'p'], [3, 'Jahressumme der Niederschläge', 0, 0, 'p'], [4, 'Temperaturkurve (rot)'], [5, 'Niederschlag (blaue Säule)'], [6, 'Skala für die Temperatur (°C)'], [7, 'Skala für den Niederschlag (mm)'], [8, 'Anfangsbuchstaben der Monate', 0, 0, 'p']] },
    { type: 'humid', q: 'Algier: Tippe alle humiden Monate an (Säule ragt über die rote Kurve).', k: 'algier' },
    { type: 'mc', q: 'Assuan hat eine Jahresmitteltemperatur von 25,9 °C. Wie nennt man das?', o: ['heiß', 'warm', 'mild', 'kalt'], a: 0, why: 'Über 25 °C heißt „heiß“.' },
    { type: 'mc', lv: 'p', q: 'Algier hat eine Jahresmitteltemperatur von 17,2 °C. Wie nennt man das?', o: ['warm', 'heiß', 'mild', 'sehr kalt'], a: 0, why: '15 °C bis 25 °C heißt „warm“.' },
    { type: 'mc', q: 'In welchen Monaten regnet es in Timbuktu am meisten?', o: ['Juli und August', 'Januar und Februar', 'Oktober und November', 'Es regnet jeden Monat gleich viel.'], a: 0 },
    { type: 'mc', lv: 'b', q: 'Wie viele humide Monate hat Kisangani?', o: ['12 – alle Monate', '6', '1', 'keinen'], a: 0 },
    { type: 'match', q: 'In welcher Klimazone liegt die Station? Schau dir die Diagramme oben an.', rows: [['Kisangani (Kongo)', ZNAME[0]], ['Timbuktu (Mali)', ZNAME[1]], ['Assuan (Ägypten)', ZNAME[2]], ['Algier (Algerien)', ZNAME[3]]], opts: ZNAME }
   ] },
 { id: 'station-7', short: 'Wiederholung Passat', title: 'Wiederholung: Die Passatzirkulation', ab: 'AB 6',
   merke: `<ul><li><span style="color:#e0473c;font-weight:800">Rot = warme Luft</span>, <span style="color:#2f7fd8;font-weight:800">blau = kalte Luft</span>.</li><li>Aufsteigende Luft kühlt ab → Wolken, Regen → <b>Tiefdruckgebiet (T)</b>.</li><li>Absinkende Luft erwärmt sich → Wolken lösen sich auf, trocken → <b>Hochdruckgebiet (H)</b>.</li><li>Warme Luft kann mehr Feuchtigkeit aufnehmen als kalte. Am Boden weht der Wind vom Hoch zum Tief.</li></ul>`,
   figs: [passatFig],
   tasks: [
    { type: 'gap', q: 'Ergänze die Lücken im Text (AB 6, Aufgabe 1).', bankAll: 1, text: 'Warme Luftmassen {{steigen}} im Äquatorbereich auf. Wenn Luftmassen aufsteigen, {{kühlen}} sie ab. Der in der Luft enthaltene Wasserdampf {{kondensiert}} und es kommt zur {{Wolkenbildung}} und Niederschlägen. In der Höhe werden die Luftmassen von stetig nachströmenden Luftmassen in Richtung der {{Wendekreise}} gedrängt. An den Wendekreisen sinken die Luftmassen wieder ab. Beim Absinken erwärmen sich die Luftmassen. {{Warme}} Luftmassen können mehr Feuchtigkeit aufnehmen, als {{kalte}}. Deshalb kommt es im Bereich der Wendekreise zur {{Wolkenauflösung}}. Hier befinden sich Regionen mit geringen, beziehungsweise keinen Niederschlägen. Die trockenen Winde wehen zurück zum Äquator. Man nennt sie {{Passatwinde}}.' },
    { type: 'sort', q: 'Rot oder blau? Welche Farbe bekommt die Luft in deiner Zeichnung (AB 6, Aufgabe 2)?', cats: ['rot = warm', 'blau = kalt'], items: [['Luft am Boden über dem Äquator', 0], ['Luft in 10–15 km Höhe', 1], ['Höhenwind Richtung Wendekreis', 1], ['absinkende Luft kurz über dem Boden am Wendekreis', 0], ['Passatwind über der Wüste', 0], ['Luft oben in der Gewitterwolke', 1]] },
    { type: 'sort', q: 'Hochdruck oder Tiefdruck?', cats: ['H – hoher Luftdruck', 'T – tiefer Luftdruck'], items: [['Luft sinkt ab', 0], ['Luft steigt auf', 1], ['an den Wendekreisen', 0], ['am Äquator', 1], ['Wolkenauflösung, trocken', 0], ['Wolken, Gewitter, Regen', 1]] },
    { type: 'mc', q: 'Warum regnet es an den Wendekreisen kaum?', o: ['Die absinkende Luft erwärmt sich und kann mehr Feuchtigkeit aufnehmen – die Wolken lösen sich auf.', 'Weil dort keine Sonne scheint.', 'Weil die Luft dort aufsteigt und abkühlt.', 'Weil dort Meer ist.'], a: 0 },
    { type: 'tf', lv: 'p', q: 'Richtig oder falsch?', items: [['Kalte Luft kann mehr Feuchtigkeit aufnehmen als warme Luft.', false], ['Wenn Wasserdampf kondensiert, bilden sich Wolken.', true], ['In der Höhe strömt die Luft vom Äquator zu den Wendekreisen.', true], ['Die Passatwinde wehen vom Äquator zu den Wendekreisen.', false]] }
   ] },
 { id: 'station-8', short: 'Klima & Vegetation', title: 'Klima und Vegetation', ab: 'AB 7',
   merke: `<style>.zcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px;margin:6px 0}.zc{background:var(--card);border-radius:14px;overflow:hidden;border:2px solid var(--line)}.zh{display:flex;gap:10px;align-items:center;padding:10px 12px;font:600 18px/1.15 Fredoka,Nunito,sans-serif}.zh span{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#fff;color:#2a2118;font-size:16px}.zc dl{margin:0;padding:8px 12px 12px;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:15px}.zc dt{font-weight:800;color:var(--mut)}.zc dd{margin:0}</style><p style="margin:.3em 0">Vom Äquator zum Wendekreis wird es immer trockener:</p><div class="zcs"><div class="zc"><div class="zh" style="background:#037715;color:#fff"><span>1</span>Äquatoriale Klimazone</div><dl><dt>Klima</dt><dd>ganzjährig warm und feucht</dd><dt>Vegetation</dt><dd><b>Tropischer Regenwald</b></dd><dt>Merkmale</dt><dd>Baumriesen, Stockwerkbau, immergrün, artenreich</dd></dl></div><div class="zc"><div class="zh" style="background:#76d644;color:#16300a"><span>2</span>Zone des tropischen Wechselklimas</div><dl><dt>Klima</dt><dd>ganzjährig warm, feuchte Sommer, trockene Winter</dd><dt>Vegetation</dt><dd><b>Savanne (Feucht-, Trocken-, Dornsavanne)</b></dd><dt>Merkmale</dt><dd>vereinzelte Bäume, Gras: übermannshoch → brusthoch → kniehoch</dd></dl></div><div class="zc"><div class="zh" style="background:#fddb5c;color:#3a2c00"><span>3</span>Passatklimazone</div><dl><dt>Klima</dt><dd>ganzjährig warm und trocken</dd><dt>Vegetation</dt><dd><b>Wüste</b></dd><dt>Merkmale</dt><dd>fast vegetationslos, Oasen</dd></dl></div><div class="zc"><div class="zh" style="background:#739c01;color:#fff"><span>4</span>Subtropische Klimazone</div><dl><dt>Klima</dt><dd>trockene, warme Sommer – feuchte, kühle Winter</dd><dt>Vegetation</dt><dd><b>Hartlaubgewächse</b></dd><dt>Merkmale</dt><dd>sehr tiefe Wurzeln, kleine, dickfleischige oder behaarte Blätter, verholzte Stämme</dd></dl></div></div>`,
   figs: [vegFig],
   tasks: [
    { type: 'match', q: 'Welche Vegetationszone gehört zu welcher Klimazone?', rows: ZNAME.map((z, i) => [z, VNAME[i]]), opts: VNAME },
    { type: 'sort', lv: 'b', q: 'Welche Merkmale passen zu welcher Vegetationszone?', cats: VNAME, items: [['Baumriesen', 0], ['Stockwerkbau', 0], ['vereinzelte Bäume', 1], ['hohes Gras', 1], ['fast vegetationslos', 2], ['Oasen', 2], ['kleine, dickfleischige Blätter', 3], ['sehr tiefe Wurzeln', 3]] },
    { type: 'sort', lv: 'p', q: 'Ordne alle Merkmale der Vegetation zu (Ausschneidebogen AB 7.1).', cats: VNAME, items: [['Baumriesen', 0], ['Stockwerkbau', 0], ['immergrün', 0], ['artenreich', 0], ['vereinzelte Bäume', 1], ['kniehohes Gras', 1], ['brusthohes Gras', 1], ['übermannshohes Gras', 1], ['fast vegetationslos', 2], ['Oasen', 2], ['Wurzeln sehr tief', 3], ['kleine, dickfleischige Blätter', 3], ['behaarte, wachsüberzogene Blätter', 3], ['verholzte Stämme', 3]] },
    { type: 'sort', lv: 'p', q: 'Ordne die Merkmale des Klimas den Klimazonen zu.', cats: ZNAME, items: [['ganzjährig warm, ganzjährig feucht', 0], ['ganzjährig warm, feuchte Sommer, trockene Winter', 1], ['ganzjährig warm, ganzjährig trocken', 2], ['trockene, warme Sommer – feuchte, kühle Winter', 3]] },
    { type: 'order', q: 'Vom Äquator Richtung Wüste: Bringe die Savannen in die richtige Reihenfolge.', items: ['Feuchtsavanne – übermannshohes Gras', 'Trockensavanne – brusthohes Gras', 'Dornsavanne – kniehohes Gras'] }
   ] },
 { id: 'station-9', short: 'Abschluss-Rätsel', title: 'Abschluss-Rätsel', ab: 'AB 8',
   merke: `<p>Jetzt bist du fit! Löse das Rätsel. Die orangen Buchstaben ergeben das Lösungswort.</p>`,
   figs: [],
   tasks: [
    { type: 'raetsel', q: 'Begriffe-Rätsel', words: [['Linie, über der die Sonne nur einmal im Jahr im Zenit steht.', 'WENDEKREIS', 5], ['Riesige Mengen Luft nennt man …', 'LUFTMASSEN', 0], ['Ein anderes Wort für trocken.', 'ARID', 2], ['Jahreszeit, die bei uns beginnt, wenn die Sonne am nördlichsten steht.', 'SOMMER', 2], ['Davon fällt in Äquatornähe besonders viel.', 'NIEDERSCHLAG', 10], ['Kreislauf, der das Wetter in den Tropen bestimmt.', 'PASSATZIRKULATION', 6], ['Ein anderes Wort für die Drehung der Erde um sich selbst.', 'ROTATION', 1], ['So heißt der Passatwind auf der Nordhalbkugel.', 'NORDOSTPASSAT', 0], ['Bezeichnung für die Bewegung der Erde um die Sonne.', 'REVOLUTION', 1]] }
   ] },
 { id: 'monsun', bx: BX.monsun, zus: 1, short: 'Zusatz: Monsun', title: 'Zusatz: Der Monsun', ab: 'freiwillig',
   merke: `<ul><li>Der <b>Monsun</b> ist ein Wind, der im Laufe des Jahres seine Richtung wechselt. In Indien gliedert er das Jahr in zwei Zeiten.</li><li><b>Sommermonsun (Südwestmonsun, Juni bis Oktober):</b> Er kommt vom Indischen Ozean und bringt sehr feuchte Luft. Es gibt Gewitter und heftige Regenfälle. An Gebirgen (Westghats, Himalaya) regnet es besonders stark: Stauregen.</li><li><b>Wintermonsun (Nordostmonsun, November bis Februar):</b> Er kommt aus dem Inneren Asiens und ist trocken.</li><li>Viele Menschen in Indien leben von der Landwirtschaft. Kommt der Sommermonsun zu früh oder zu heftig → Überschwemmungen. Kommt er zu spät oder zu schwach → Dürre und Hunger. Deshalb heißt er auch „Schicksalswind“.</li></ul>`,
   figs: [monsunFig],
   tasks: [
    { type: 'sort', q: 'Sommermonsun oder Wintermonsun?', cats: ['Sommermonsun', 'Wintermonsun'], items: [['weht aus Südwesten', 0], ['weht aus Nordosten', 1], ['Juni bis Oktober', 0], ['November bis Februar', 1], ['bringt feuchte Luft vom Indischen Ozean', 0], ['kommt trocken aus dem Inneren Asiens', 1], ['Gewitter und heftige Regenfälle', 0], ['Trockenzeit', 1]] },
    { type: 'mc', q: 'Warum regnet es an den Westghats und am Himalaya besonders viel?', o: ['Die feuchte Luft wird am Gebirge nach oben gedrückt, kühlt ab und regnet ab (Stauregen).', 'Weil es dort besonders heiß ist.', 'Weil dort der Wintermonsun ankommt.', 'Weil dort keine Pflanzen wachsen.'], a: 0 },
    { type: 'mc', q: 'Warum nennt man den Monsun „Schicksalswind“?', o: ['Von seinem Regen hängt die Ernte ab: zu früh oder zu heftig → Überschwemmung, zu spät oder zu schwach → Dürre.', 'Weil er jedes Jahr gleich stark ist.', 'Weil er nur alle zehn Jahre kommt.', 'Weil er Schiffe versenkt.'], a: 0 },
    { type: 'mc', lv: 'p', q: 'In Mangalore (Indien) fallen im Jahr 3410 mm Niederschlag, in Kisangani 1804 mm. Was stimmt?', o: ['In Mangalore fällt fast doppelt so viel Regen.', 'In Kisangani fällt mehr Regen.', 'In beiden Orten fällt etwa gleich viel.', 'In Mangalore fällt zehnmal so viel.'], a: 0 }
   ] }
];

/* ================= Aufgaben-Engine ================= */
const key = (sid, i) => sid + ':' + LV + ':' + i;
function lwBonusSync() { try { const B = ST.filter(x => x.bonus || x.zus); if (window.lwBonus && B.length) lwBonus(B.filter(x => { const k = stars(x); return k.n > 0 && k.d === k.n; }).map(x => x.id), B.length); } catch (e) {} }
setTimeout(lwBonusSync, 0);
function markDone(sid, i, card) { DONE[key(sid, i)] = 1; store.set('done', DONE); lwBonusSync(); card.classList.add('done'); updateNav(); }
function visTasks(s) { return s.tasks.map((t, i) => [t, i]).filter(([t]) => !t.lv || t.lv === LV[0]); }
function stars(s) { const v = visTasks(s); const d = v.filter(([, i]) => DONE[key(s.id, i)]).length; return { d, n: v.length, k: v.length ? (d === v.length ? 3 : d >= v.length * 2 / 3 ? 2 : d >= v.length / 3 ? 1 : 0) : 0 }; }
function actions(card, check, reveal) {
  const a = document.createElement('div'); a.className = 'acts';
  a.innerHTML = `<button class="btn go">Prüfen</button><button class="btn" hidden>Lösung zeigen</button>`;
  const [b1, b2] = a.children;
  b1.onclick = () => { const r = check(); fb(card, r); if (!r.ok) b2.hidden = false; };
  b2.onclick = () => { reveal(); fb(card, { ok: false, msg: 'Hier ist die Lösung. Lies sie dir gut durch und probiere es später noch einmal.' }); };
  card.appendChild(a);
  const f = document.createElement('div'); f.className = 'fb'; f.setAttribute('aria-live', 'polite'); card.appendChild(f);
}
function fb(card, r) {
  const f = $('.fb', card); f.className = 'fb ' + (r.ok ? 'good' : 'no');
  f.textContent = r.msg || (r.ok ? ['Super, alles richtig!', 'Klasse gemacht!', 'Stark – genau so!'][Math.floor(Math.random() * 3)] : 'Noch nicht ganz. Die rot markierten Stellen stimmen noch nicht – versuch es nochmal!');
  if (r.ok) markDone(card.dataset.sid, +card.dataset.i, card);
}
const R = {
  mc(t, c) {
    const o = shuffle(t.o.map((x, i) => [x, i]));
    c.insertAdjacentHTML('beforeend', `<div class="opts">${o.map(([x, i]) => `<button class="opt" data-i="${i}">${x}</button>`).join('')}</div><div class="fb" aria-live="polite"></div>`);
    $$('.opt', c).forEach(b => b.onclick = () => {
      const ok = +b.dataset.i === t.a;
      b.classList.add(ok ? 'ok' : 'bad');
      const f = $('.fb', c); f.className = 'fb ' + (ok ? 'good' : 'no');
      f.textContent = ok ? 'Richtig! ' + (t.why || '') : 'Leider nicht. Versuch es noch einmal!';
      if (ok) { markDone(c.dataset.sid, +c.dataset.i, c); $$('.opt', c).forEach(x => x.disabled = true); }
    });
  },
  tf(t, c) {
    const it = shuffle(t.items.map((x, i) => [...x, i]));
    c.insertAdjacentHTML('beforeend', it.map(([s, v, i]) => `<div class="tf" data-v="${v}"><span>${s}</span><div class="bt"><button data-a="true">richtig</button><button data-a="false">falsch</button></div></div>`).join(''));
    $$('.tf', c).forEach(r => $$('button', r).forEach(b => b.onclick = () => { $$('button', r).forEach(x => x.setAttribute('aria-pressed', x === b)); r.classList.remove('ok', 'bad'); }));
    actions(c, () => { let ok = true; $$('.tf', c).forEach(r => { const p = r.querySelector('[aria-pressed=true]'); const g = p && p.dataset.a === r.dataset.v; r.classList.toggle('ok', g); r.classList.toggle('bad', !g); r.style.borderRadius = '10px'; r.style.paddingInline = '8px'; ok = ok && g; }); return { ok }; },
      () => $$('.tf', c).forEach(r => { $$('button', r).forEach(x => x.setAttribute('aria-pressed', x.dataset.a === r.dataset.v)); r.classList.remove('bad'); r.classList.add('ok'); }));
  },
  order(t, c) {
    let pool = shuffle(t.items.map((x, i) => [x, i])); if (pool.every((p, i) => p[1] === i)) pool.reverse();
    let ans = [];
    c.insertAdjacentHTML('beforeend', `<div class="ohead">Antippen in der richtigen Reihenfolge:</div><div class="olist pool"></div><div class="ohead">Deine Reihenfolge (zum Zurücklegen antippen):</div><div class="olist ans"></div>`);
    const draw = () => {
      $('.pool', c).innerHTML = pool.map(([x, i]) => `<button data-i="${i}">${x}</button>`).join('') || '<span class="hint">Alles eingeordnet – jetzt prüfen!</span>';
      $('.ans', c).innerHTML = ans.map(([x, i]) => `<button data-i="${i}">${x}</button>`).join('');
      $$('.pool button', c).forEach(b => b.onclick = () => { const k = pool.findIndex(p => p[1] == b.dataset.i); ans.push(pool[k]); pool.splice(k, 1); draw(); });
      $$('.ans button', c).forEach(b => b.onclick = () => { const k = ans.findIndex(p => p[1] == b.dataset.i); pool.push(ans[k]); ans.splice(k, 1); draw(); });
    };
    draw();
    actions(c, () => {
      if (pool.length) return { ok: false, msg: 'Ordne zuerst alle Sätze ein.' };
      let ok = true; $$('.ans button', c).forEach((b, k) => { const g = +b.dataset.i === k; b.classList.toggle('ok', g); b.classList.toggle('bad', !g); ok = ok && g; }); return { ok };
    }, () => { pool = []; ans = t.items.map((x, i) => [x, i]); draw(); $$('.ans button', c).forEach(b => b.classList.add('ok')); });
  },
  gap(t, c) {
    const ansl = []; const html = t.text.replace(/\{\{(.+?)\}\}/g, (_, a) => { ansl.push(a.split('|')); return `\u0000${ansl.length - 1}\u0000`; });
    const bank = LV === 'basis' || t.bankAll;
    let parts = html.split('\u0000');
    let out = '';
    parts.forEach((p, i) => { if (i % 2) { const k = +p; out += bank ? `<button class="gap" data-k="${k}" aria-label="Lücke ${k + 1}">&nbsp;</button>` : `<input class="gap" data-k="${k}" aria-label="Lücke ${k + 1}" autocomplete="off" spellcheck="false">`; } else out += p; });
    if (bank) {
      const words = shuffle(ansl.map((a, k) => [a[0], k]).concat((t.extra || []).map(w => [w, -1])));
      c.insertAdjacentHTML('beforeend', `<div class="bank">${words.map(([w], j) => `<button class="wchip" data-w="${j}">${w}</button>`).join('')}</div><div class="gtext">${out}</div>`);
      let act = 0; const fill = {};
      const gaps = $$('.gap', c);
      const setAct = k => { act = k; gaps.forEach(g => g.classList.toggle('act', +g.dataset.k === k)); };
      const nextEmpty = () => { const e = gaps.find(g => fill[g.dataset.k] == null); setAct(e ? +e.dataset.k : -1); };
      const redraw = () => { gaps.forEach(g => { const w = fill[g.dataset.k]; g.innerHTML = w == null ? '&nbsp;' : words[w][0]; g.classList.remove('ok', 'bad'); }); $$('.wchip', c).forEach(b => b.classList.toggle('used', Object.values(fill).includes(+b.dataset.w))); };
      gaps.forEach(g => g.onclick = () => { if (fill[g.dataset.k] != null) { delete fill[g.dataset.k]; redraw(); } setAct(+g.dataset.k); });
      $$('.wchip', c).forEach(b => b.onclick = () => { if (b.classList.contains('used')) return; if (act < 0) nextEmpty(); if (act < 0) return; fill[act] = +b.dataset.w; redraw(); nextEmpty(); });
      setAct(0);
      actions(c, () => { let ok = true; gaps.forEach(g => { const w = fill[g.dataset.k]; const good = w != null && ansl[g.dataset.k].some(a => norm(a) === norm(words[w][0])); g.classList.toggle('ok', good); g.classList.toggle('bad', !good); ok = ok && good; }); return { ok }; },
        () => gaps.forEach(g => { const k = +g.dataset.k; fill[k] = words.findIndex(w => w[1] === k); g.innerHTML = ansl[k][0]; g.classList.remove('bad'); g.classList.add('ok'); $$('.wchip', c).forEach(b => b.classList.add('used')); }));
    } else {
      c.insertAdjacentHTML('beforeend', `<p class="hint">Schreibe die fehlenden Wörter selbst in die Lücken.</p><div class="gtext">${out}</div>`);
      const gaps = $$('.gap', c);
      gaps.forEach(g => g.oninput = () => g.classList.remove('ok', 'bad'));
      actions(c, () => { let ok = true; gaps.forEach(g => { const good = ansl[g.dataset.k].some(a => norm(a) === norm(g.value)); g.classList.toggle('ok', good); g.classList.toggle('bad', !good); ok = ok && good; }); return { ok }; },
        () => gaps.forEach(g => { g.value = ansl[g.dataset.k][0]; g.classList.remove('bad'); g.classList.add('ok'); }));
    }
  },
  sort(t, c) {
    const it = shuffle(t.items.map((x, i) => [...x, i]));
    const place = {}; let sel = null;
    c.insertAdjacentHTML('beforeend', `<div class="bank"></div><div class="cats">${t.cats.map((n, k) => `<button class="cat" data-c="${k}"><b>${n}</b><span class="in"></span></button>`).join('')}</div>`);
    const draw = () => {
      $('.bank', c).innerHTML = it.filter(x => place[x[2]] == null).map(x => `<button class="wchip ${sel === x[2] ? 'sel' : ''}" data-i="${x[2]}">${x[0]}</button>`).join('') || '<span class="hint">Alle Karten verteilt – jetzt prüfen!</span>';
      $$('.cat', c).forEach(b => { $('.in', b).innerHTML = it.filter(x => place[x[2]] === +b.dataset.c).map(x => `<span class="wchip" data-i="${x[2]}" role="button" tabindex="0">${x[0]}</span>`).join(''); b.classList.toggle('ready', sel != null); $('.in', b).style.cssText = 'display:flex;flex-wrap:wrap;gap:6px'; });
      $$('.bank .wchip', c).forEach(b => b.onclick = () => { sel = sel === +b.dataset.i ? null : +b.dataset.i; draw(); });
      $$('.cat .wchip', c).forEach(b => b.onclick = e => { e.stopPropagation(); delete place[b.dataset.i]; sel = +b.dataset.i; draw(); });
    };
    $$('.cat', c).forEach(b => b.onclick = () => { if (sel == null) return; place[sel] = +b.dataset.c; sel = null; draw(); });
    draw();
    actions(c, () => {
      if (it.some(x => place[x[2]] == null)) return { ok: false, msg: 'Verteile zuerst alle Karten.' };
      let ok = true; $$('.cat .wchip', c).forEach(b => { const x = t.items[b.dataset.i]; const g = place[b.dataset.i] === x[1]; b.classList.toggle('ok', g); b.classList.toggle('bad', !g); ok = ok && g; }); return { ok };
    }, () => { t.items.forEach((x, i) => place[i] = x[1]); sel = null; draw(); $$('.cat .wchip', c).forEach(b => b.classList.add('ok')); });
  },
  label(t, c) {
    const ms = t.marks.filter(m => !m[4] || m[4] === LV[0]);
    let fig = '';
    if (t.fig === 'passat') fig = passatSVG({ labels: false, veglabels: false, marks: ms.map(m => [m[0], m[2], m[3]]) });
    if (t.fig === 'zonen') fig = mapSVG({ mode: 'zones', blank: 1, nums: 1, numsOnly: ms.map(m => m[0]) });
    if (t.fig === 'klima') fig = klimaSVG('algier', { marks: ms.map(m => m[0]) });
    const opts = [...new Set(ms.map(m => m[1]))].sort((a, b) => a.localeCompare(b, 'de'));
    c.insertAdjacentHTML('beforeend', `<div class="split"><div class="fig" style="margin:0;padding:6px">${fig}</div><div class="rows">${ms.map(m => `<label class="row"><span class="k">${m[0]}</span><select data-a="${m[1]}"><option value="">– wählen –</option>${opts.map(o => `<option>${o}</option>`).join('')}</select></label>`).join('')}</div></div>`);
    if (t.fig === 'passat') { const svg = $('svg', c); setStep(svg, 0); $('.dry', svg).style.opacity = 0; }
    selCheck(c);
  },
  match(t, c) {
    c.insertAdjacentHTML('beforeend', `<div class="rows">${t.rows.map(r => `<label class="row"><span class="k txt">${r[0]}</span><select data-a="${r[1]}"><option value="">– wählen –</option>${t.opts.map(o => `<option>${o}</option>`).join('')}</select></label>`).join('')}</div>`);
    selCheck(c);
  },
  humid(t, c) {
    const d = KD[t.k]; const sel = new Set();
    c.insertAdjacentHTML('beforeend', `<div style="max-width:460px">${klimaSVG(t.k)}</div><p class="hint">Tipp: Tippe direkt auf die Monatsspalte. Markierte Monate werden grün.</p>`);
    const svg = $('svg', c), hl = $('.hl', svg);
    const draw = (res) => { hl.innerHTML = [...Array(12)].map((_, i) => { const r = $(`.mcol[data-m="${i}"]`, svg); const on = sel.has(i); const col = res ? (on === (d.N[i] > 2 * d.T[i]) ? (on ? '#1f8a4c' : null) : '#c8362c') : (on ? '#1f8a4c' : null); return col ? `<rect x="${r.getAttribute('x')}" y="${+r.getAttribute('y') + r.getAttribute('height') - 30}" width="${r.getAttribute('width')}" height="28" fill="${col}" opacity=".85" rx="5"/><text x="${+r.getAttribute('x') + r.getAttribute('width') / 2}" y="${+r.getAttribute('y') + +r.getAttribute('height') - 10}" text-anchor="middle" fill="#fff" font-weight="800" font-size="14" font-family="Nunito">${MB[i]}</text>` : ''; }).join(''); };
    $$('.mcol', svg).forEach(r => { r.style.cursor = 'pointer'; r.onclick = () => { const m = +r.dataset.m; sel.has(m) ? sel.delete(m) : sel.add(m); draw(); }; });
    actions(c, () => { draw(true); const ok = [...Array(12)].every((_, i) => sel.has(i) === (d.N[i] > 2 * d.T[i])); return { ok, msg: ok ? `Richtig! Algier hat ${[...sel].length} humide Monate. Im Sommer (Juni bis September) ist es arid.` : null }; },
      () => { sel.clear(); d.N.forEach((n, i) => { if (n > 2 * d.T[i]) sel.add(i); }); draw(); });
  },
  raetsel(t, c) {
    const bank = LV === 'basis';
    c.insertAdjacentHTML('beforeend', (bank ? `<div class="bank">${shuffle(t.words.map(w => w[1])).map(w => `<span class="wchip" style="cursor:default">${w}</span>`).join('')}</div>` : '') +
      `<div class="raet">${t.words.map((w, i) => `<div class="rw"><b style="font:600 20px Fredoka">${i + 1}</b><div><div class="clue">${w[0]} <span class="hint">(${w[1].length} Buchstaben)</span></div><input data-i="${i}" maxlength="${w[1].length}" autocomplete="off" spellcheck="false" aria-label="Wort ${i + 1}"><div class="boxes">${[...w[1]].map((_, j) => `<i class="${j === w[2] ? 'key' : ''}"></i>`).join('')}</div></div></div>`).join('')}</div>
      <div class="ohead" style="margin-top:16px">Lösungswort:</div><div class="loes">${t.words.map(() => '<i></i>').join('')}</div>`);
    const inp = $$('.rw input', c);
    const fit = s => s.toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'SS').replace(/[^A-Z]/g, '');
    const upd = () => inp.forEach((x, i) => { const w = t.words[i]; const v = fit(x.value); const bx = $$('i', x.nextElementSibling); bx.forEach((b, j) => b.textContent = v[j] || ''); x.classList.remove('ok', 'bad'); });
    inp.forEach(x => x.oninput = upd);
    actions(c, () => {
      let ok = true; inp.forEach((x, i) => { const g = fit(x.value) === t.words[i][1]; x.classList.toggle('ok', g); x.classList.toggle('bad', !g); ok = ok && g; $$('.loes i', c)[i].textContent = g ? t.words[i][1][t.words[i][2]] : ''; });
      return { ok, msg: ok ? 'Geschafft! Das Lösungswort heißt KLIMAZONE.' : null };
    }, () => { inp.forEach((x, i) => { x.value = t.words[i][1]; }); upd(); inp.forEach((x, i) => { x.classList.add('ok'); $$('.loes i', c)[i].textContent = t.words[i][1][t.words[i][2]]; }); });
  }
};
function selCheck(c) {
  const sels = $$('select', c);
  sels.forEach(s => s.onchange = () => s.classList.remove('ok', 'bad'));
  actions(c, () => { let ok = true; sels.forEach(s => { const g = s.value === s.dataset.a; s.classList.toggle('ok', g); s.classList.toggle('bad', !g); ok = ok && g; }); return { ok }; },
    () => sels.forEach(s => { s.value = s.dataset.a; s.classList.remove('bad'); s.classList.add('ok'); }));
}

/* ================= Ansichten ================= */
const app = $('#app');
function updateNav() {
  const cur = location.hash.slice(1);
  $('#chips').innerHTML = ST.map((s, i) => { const k = stars(s); return `<a href="#${s.id}" class="${s.id === cur ? 'cur' : ''} ${k.k === 3 ? 'full' : ''} ${s.zus ? 'zus' : ''}"><b>${s.zus ? '+' : i + 1}</b>${s.short}</a>`; }).join('');
  $$('.lv button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === LV));
  const curA = $('#chips a.cur'), ch = $('#chips'); if (curA) ch.scrollLeft = curA.offsetLeft - ch.offsetLeft - (ch.clientWidth - curA.offsetWidth) / 2;
  $$('.task').forEach(c => { /* keep */ });
  const sk = $('#skstars'); if (sk) { const s = ST.find(x => x.id === cur); if (s) { const k = stars(s); sk.innerHTML = [1, 2, 3].map(n => STAR(n <= k.k)).join('') + ` <span class="hint">${k.d} von ${k.n} Aufgaben</span>`; } }
}
const TIMG = {"station-1": "tag1", "station-2": "tag5", "station-3": "passat_bg", "station-4": "v_savanne", "station-5": "karte_veg", "station-6": "v_wueste", "station-7": "tag4", "station-8": "v_regenwald", "station-9": "v_hartlaub", "monsun": "monsun_bg"};
const HAUPT = ST.filter(s => !s.zus);
function startView() {
  $('#hero').hidden = false;
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Hallo!</h2><p>Hier übst du parallel zum Unterricht. Die Stationen passen zu deinen Arbeitsblättern – geh sie am besten der Reihe nach durch. In jeder Station kannst du dir etwas <b>ansehen und ausprobieren</b> und danach Aufgaben lösen. Für jede Station bekommst du bis zu drei Sterne.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
  <div class="card"><h2 style="font-size:26px">Wähle dein Niveau</h2><div class="lvpick"><button data-lv="basis"><strong>Basis</strong><span>mit Wortspeicher und Hilfen</span></button><button data-lv="plus"><strong>Plus</strong><span>selbst schreiben, mehr Aufgaben</span></button></div><p class="hint" style="margin-bottom:0">Du kannst das Niveau oben jederzeit wechseln.</p></div></div>
  <div class="reise"><div><h2>Deine Forschungsreise</h2><p>Erforsche alle Stationen. Für drei Sterne bekommst du einen Forscher-Stempel.</p></div>
  <div class="pass"><svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="18" fill="var(--green)"/><path d="M-9 1 l6 6 l12 -13" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>${HAUPT.filter(s => stars(s).k === 3).length} von ${HAUPT.length} Stationen erforscht</div></div>
  <div class="trip">${ST.map((s, i) => { const k = stars(s); return `<a class="tc ${k.k === 3 ? 'full' : ''} ${s.zus ? 'zus' : ''}" href="#${s.id}"><img src="img/${TIMG[s.id]}.jpg" alt="" loading="lazy">${k.k === 3 ? '<span class="stamp">Erforscht</span>' : ''}<span class="nr">${s.zus ? '+' : i + 1}</span><span class="tx"><small>${s.ab}</small><span class="t">${s.title}</span><span class="st">${[1, 2, 3].map(n => STAR(n <= k.k)).join('')}</span></span></a>`; }).join('')}</div>
  ${HAUPT.every(s => stars(s).k === 3) ? '<div class="diplom"><h3>Afrika-Forscherin, Afrika-Forscher!</h3><p>Du hast alle Stationen mit drei Sternen erforscht. Super gemacht!</p></div>' : ''}`;
  if (HAUPT.every(s => stars(s).k === 3)) window.lwFertig&&lwFertig();
  $$('.lvpick button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.lv === LV); b.onclick = () => setLV(b.dataset.lv); });
}
function stationView(s) {
  $('#hero').hidden = true;
  const i = ST.indexOf(s);
  app.innerHTML = `<div class="shead"><h2>${s.title}</h2><span class="badge ${s.zus ? 'zus' : ''}">${s.zus ? 'Zusatz – freiwillig' : 'passt zu ' + s.ab}</span><span id="skstars" style="display:flex;align-items:center;gap:2px"></span></div>
  <details class="merke" open><summary>Merke</summary>${s.merke}</details>
  ${s.bx || ''}
  ${s.figs.map((_, k) => `<div class="fig" id="fig${k}"><div class="fi"></div><p class="cap"></p></div>`).join('')}
  <div id="tasks"></div>
  <div class="nav2">${i > 0 ? `<a class="btn" href="#${ST[i - 1].id}">← ${ST[i - 1].short}</a>` : '<span></span>'}${i < ST.length - 1 ? `<a class="btn go" href="#${ST[i + 1].id}">Weiter: ${ST[i + 1].short} →</a>` : `<a class="btn go" href="#start">Zur Übersicht</a>`}</div>`;
  s.figs.forEach((f, k) => { const box = $('#fig' + k); const cap = f($('.fi', box)); if (cap && cap.trim()) $('.cap', box).textContent = cap; if (!cap) $('.cap', box).remove(); });
  const tl = $('#tasks');
  visTasks(s).forEach(([t, idx], n) => {
    const c = document.createElement('section'); c.className = 'task' + (DONE[key(s.id, idx)] ? ' done' : ''); c.dataset.sid = s.id; c.dataset.i = idx;
    c.innerHTML = `<h3><span class="n">Aufgabe ${n + 1}</span></h3><p class="q">${t.q}</p>`;
    tl.appendChild(c); R[t.type](t, c);
  });
  window.scrollTo(0, 0);
}
function setLV(v) { LV = v; store.set('lv', v); route(); }
function route() {
  ANIMS = [];
  const h = location.hash.slice(1); const s = ST.find(x => x.id === h);
  s ? stationView(s) : startView();
  updateNav();
}
$$('.lv button').forEach(b => b.onclick = () => setLV(b.dataset.lv));
$('#homeBtn').onclick = () => { location.hash = 'start'; };
window.addEventListener('hashchange', route);
route();
}
