{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('sah_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sah_' + k, JSON.stringify(v)); } catch (e) {} }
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


/* ================= Hilfen ================= */
const R2 = {};
const LB2 = `<style>.lb{font-family:Nunito,sans-serif;font-weight:800;fill:#2a2118;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}.hit{cursor:pointer}.hit:hover{filter:brightness(1.08)}</style>`;
function infoBox(root, INFO, first) {
  const box = document.createElement('div'); box.className = 'infobox'; root.appendChild(box);
  const show = k => { const x = INFO[k]; if (!x) return; box.innerHTML = `<b>${x[0]}</b><span>${x[1]}</span>`; $$('[data-part]', root).forEach(e => e.classList.toggle('sel', e.dataset.part === k)); };
  root.addEventListener('click', e => { const p = e.target.closest('[data-part]'); if (p) show(p.dataset.part); });
  box.innerHTML = `<span class="hint">${first}</span>`;
  return show;
}
const CREDIT = { ki: 'KI-Bild', buch: 'Daten nach Westermann' };
const credit = c => c ? `<span class="credit">${CREDIT[c] || c}</span>` : '';
// Fehlt ein Bild noch, erscheint ein Platzhalter (Entwurf)
const IMGERR = `onerror="this.parentNode.classList.add('noimg')"`;

/* Einfaches Bild mit Quelle */
function picFig(src, alt, cap, cr) { return root => { root.innerHTML = `<div class="picw"><img class="pic" src="${src}" alt="${alt}" ${IMGERR}><span class="ph">Bild folgt</span>${credit(cr)}</div>`; return cap; }; }

/* Bildergalerie mit Reitern */
function tabsFig(items, intro) {
  return root => {
    root.innerHTML = `<div class="ctrl">${items.map((it, i) => `<button data-i="${i}">${it.t}</button>`).join('')}</div><div class="picw"><img class="pic" alt="" ${IMGERR}><span class="ph">Bild folgt</span><span class="credit"></span></div><div class="infobox"></div>`;
    const show = i => { const it = items[i], w = $('.picw', root); w.classList.remove('noimg'); $('img', root).src = it.src; $('img', root).alt = it.alt; $('.credit', root).textContent = CREDIT[it.cr] || ''; $('.infobox', root).innerHTML = `<b>${it.h}</b><span>${it.x}</span>`; $$('.ctrl button', root).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
    $$('.ctrl button', root).forEach(b => b.onclick = () => show(+b.dataset.i));
    show(0);
    return intro;
  };
}

/* ================= Die vier Kinder ================= */
const KIDS = {
  uboro: { n: 'Uboro', land: 'Senegal', alt: 14, col: '#d9822b' },
  abedi: { n: 'Abedi', land: 'Mali', alt: 13, col: '#2f7fb8' },
  farida: { n: 'Farida', land: 'Niger', alt: 13, col: '#a8457a' },
  tabita: { n: 'Tabita', land: 'Nordnigeria', alt: 14, col: '#3f7d3a' }
};
const kidPic = (k, cls = '') => `<span class="kid ${cls}" style="--kc:${KIDS[k].col}"><b>${KIDS[k].n[0]}</b><img src="img/${k}.jpg" alt="" onerror="this.remove()"></span>`;
function kidFig(k, txt) { return root => { const K = KIDS[k]; root.innerHTML = `<div class="kidcard">${kidPic(k, 'big')}<div><b>${K.n}, ${K.alt} Jahre</b><span>${K.land}</span><p>${txt}</p></div></div>`; return ''; }; }

/* ================= Karte: Reise entlang der Grünen Mauer ================= */
function mapSVG(cur) {
  const M = window.SMAP, sp = M.stops, D = n => typeof done === 'function' && ST[n] && done(ST[n]);
  const pts = [M.start, ...sp.map(s => s.p)];
  let green = '';
  for (let i = 0; i < sp.length; i++) if (D(i)) {
    const a = pts[i], b = pts[i + 1];
    green += `<path d="M${a} L${b}" class="ggw"/>`;
    for (let t = .2; t < 1; t += .3) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; green += `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path d="M0,0 V-9" stroke="#5a3a1a" stroke-width="2.5"/><circle cy="-13" r="7" fill="#2f8a3a"/></g>`; }
  }
  const P = (lo, la) => [(lo + 18.5) * 14, (30 - la) * 14];
  const LBL = [['Mauretanien', -10.5, 20.5], ['Senegal', -14.6, 13.2], ['Mali', -2.5, 19.5], ['Burkina Faso', -1.6, 11.4], ['Niger', 9.5, 18.5], ['Nigeria', 7.5, 9.0], ['Tschad', 18.6, 17.6], ['Sudan', 29.8, 17.6], ['Eritrea', 37.0, 17.6], ['Äthiopien', 39.5, 8.5], ['Dschibuti', 42.9, 13.0]];
  const lab = LBL.map(([n, lo, la]) => { const p = P(lo, la); return `<text x="${p[0].toFixed(0)}" y="${p[1].toFixed(0)}" class="cl">${n}</text>`; }).join('');
  return `<svg viewBox="0 0 ${M.w} ${M.h}" class="smap" role="img" aria-label="Karte der Sahelzone mit der Reiseroute von Senegal bis Dschibuti">
  <defs><pattern id="hat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="9" height="9" fill="#f2b35a" opacity=".55"/><path d="M0,0 V9" stroke="#c97a1c" stroke-width="3" opacity=".6"/></pattern></defs>
  <rect width="${M.w}" height="${M.h}" fill="#a9d3ea"/>
  ${M.c.map(c => `<path d="${c.d}" fill="${c.s ? '#f6e3b4' : '#efe6d2'}" stroke="#a08a66" stroke-width="1"/>`).join('')}
  <path d="${M.band}" fill="url(#hat)" stroke="#c97a1c" stroke-width="2" stroke-dasharray="6 4"/>
  <path d="${M.riv}" fill="none" stroke="#3b82c4" stroke-width="2.2"/><path d="${M.lakes}" fill="#3b82c4"/>
  <line x1="0" x2="${M.w}" y1="${M.tro}" y2="${M.tro}" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="8 6"/>
  <text x="8" y="${M.tro - 6}" class="cl" text-anchor="start" style="fill:#c0392b;font-size:15px">nördlicher Wendekreis</text>
  <text x="${M.sah[0]}" y="${M.sah[1]}" class="big">SAHARA</text>
  <text x="${P(-12, 4)[0]}" y="${P(-12, 4)[1]}" class="sea" text-anchor="middle">ATLANTIK</text>
  <text x="${M.w - 120}" y="${M.h * .2}" class="sea" transform="rotate(62 ${M.w - 120} ${M.h * .2})">Rotes Meer</text>
  ${lab}
  <text x="${P(13, 11.3)[0]}" y="${P(13, 11.3)[1]}" class="cl" style="fill:#b5620c;font-size:20px">Sahelzone</text>
  <polyline points="${pts.join(' ')}" fill="none" stroke="#7b4a1a" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
  ${green}
  ${sp.map((s, i) => D(i) ? `<g transform="translate(${s.p})"><circle r="13" fill="#3f7d3a" stroke="#fff" stroke-width="3"/><path d="M-6,0 l4,4 l8,-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>` : `<g transform="translate(${s.p})"><circle r="11" fill="#fff" stroke="#7b4a1a" stroke-width="3"/><text y="5" text-anchor="middle" font-family="Fredoka,Nunito" font-weight="600" font-size="14" fill="#7b4a1a">${i + 1}</text></g>`).join('')}
  ${cur != null && sp[cur] ? `<circle cx="${sp[cur].p[0]}" cy="${sp[cur].p[1]}" r="20" fill="none" stroke="#b3261e" stroke-width="4" class="kpulse"/>` : ''}
  </svg>`;
}
function routeFig(i, txt) { return root => { root.innerHTML = `<div class="mapwrap">${mapSVG(i)}<div class="maplg"><span><i class="lgb"></i>Sahelzone (vereinfacht)</span><span><i class="lgg"></i>Grüne Mauer: wächst mit jeder erforschten Station</span></div></div>`; return txt; }; }

/* ================= Vegetationszonen von Nord nach Süd ================= */
const ZONEN = [
  ['wueste', 'Wüste', '#f4d58d', 'Sahara: fast kein Regen, kaum Pflanzen.'],
  ['halb', 'Halbwüste', '#ead18e', 'Etwas mehr Regen als in der Wüste. Vereinzelte Grasbüschel und Dornsträucher.'],
  ['dorn', 'Dornsavanne', '#d9c46a', 'Hier liegt die Sahelzone: lückenhafte Bodenbedeckung, kniehohes Gras, dürre Sträucher, vereinzelt Bäume wie Akazien. Regenzeit nur 2 bis 3 Monate.'],
  ['trocken', 'Trockensavanne', '#b9c25a', 'Mehr Regen, höheres Gras, mehr Bäume wie der Affenbrotbaum. Regenzeit etwa 5 bis 7 Monate.'],
  ['feucht', 'Feuchtsavanne', '#86b24c', 'Hohes Gras und viele Bäume. Regenzeit etwa 7 bis 10 Monate.'],
  ['regen', 'Tropischer Regenwald', '#3f8a3a', 'Am Äquator: Es regnet fast jeden Tag, das ganze Jahr über.']
];
function zonenSVG(o = {}) {
  const w = 900, h = 250, zw = w / 6;
  const veg = i => {
    let s = '';
    const x0 = i * zw;
    if (i === 0) s += `<path d="M${x0},170 q30,-30 60,0 q30,-22 60,0 q20,-14 30,0" fill="#e8b85c"/>`;
    for (let k = 0; k < [1, 4, 5, 7, 8, 10][i]; k++) {
      const x = x0 + 12 + (k * 37) % (zw - 20), yb = 170;
      if (i === 1 || (i === 2 && k % 3)) s += `<path d="M${x},${yb} l-5,-${8 + i * 3} M${x},${yb} l0,-${10 + i * 3} M${x},${yb} l5,-${8 + i * 3}" stroke="#8a7a2a" stroke-width="2.4"/>`;
      else if (i === 2) s += `<g transform="translate(${x},${yb})"><path d="M0,0 V-34" stroke="#6a4a22" stroke-width="4"/><ellipse cy="-38" rx="24" ry="7" fill="#7a8a2a"/></g>`;
      else if (i === 3) s += k % 2 ? `<path d="M${x},${yb} l-5,-22 M${x},${yb} l0,-26 M${x},${yb} l5,-22" stroke="#8f9a2a" stroke-width="2.6"/>` : `<g transform="translate(${x},${yb})"><rect x="-6" y="-44" width="12" height="44" fill="#7a5a32"/><ellipse cy="-50" rx="20" ry="11" fill="#6e8a2e"/></g>`;
      else if (i === 4) s += `<g transform="translate(${x},${yb})"><path d="M0,0 V-50" stroke="#5a3a1a" stroke-width="5"/><circle cy="-60" r="17" fill="#4f8a32"/></g>`;
      else if (i === 5) s += `<g transform="translate(${x},${yb})"><path d="M0,0 V-80" stroke="#4a2e14" stroke-width="6"/><circle cy="-92" r="22" fill="#2f6a2a"/><circle cx="-14" cy="-74" r="14" fill="#3a7a30"/></g>`;
    }
    return s;
  };
  return `<svg viewBox="0 0 ${w} ${h}" class="zonen" role="img" aria-label="Vegetationszonen Afrikas von Nord nach Süd">${LB2}
  <rect width="${w}" height="${h}" fill="#e9f3fb"/>
  ${ZONEN.map((z, i) => `<g data-part="${z[0]}" class="hit"><rect x="${i * zw}" y="0" width="${zw}" height="${h}" fill="transparent"/><rect x="${i * zw}" y="170" width="${zw}" height="80" fill="${z[2]}"/>${veg(i)}${o.hide ? `<text x="${i * zw + zw / 2}" y="214" class="lb" text-anchor="middle" font-size="26">${i + 1}</text>` : `<text x="${i * zw + zw / 2}" y="206" class="lb" text-anchor="middle" font-size="${z[1].length > 14 ? 14 : 17}">${z[1].replace('Tropischer ', '')}</text>`}</g>`).join('')}
  <rect x="${2 * zw}" y="2" width="${zw}" height="${h - 4}" fill="none" stroke="#c97a1c" stroke-width="5" stroke-dasharray="10 6" rx="8"/>
  <text x="${2.5 * zw}" y="28" class="lb" text-anchor="middle" font-size="20" fill="#c97a1c">Sahelzone</text>
  <text x="12" y="28" class="lb" font-size="18">← Norden</text><text x="${w - 12}" y="28" class="lb" text-anchor="end" font-size="18">Süden (Äquator) →</text>
  </svg>`;
}
function zonenFig(root) {
  root.innerHTML = `<div class="svgw">${zonenSVG()}</div>`;
  const INFO = {}; ZONEN.forEach(z => INFO[z[0]] = [z[1], z[3]]);
  infoBox(root, INFO, 'Tippe auf eine Zone und lies, wie es dort aussieht.');
  return 'Von der Sahara im Norden bis zum Regenwald am Äquator: Je weiter nach Süden, desto länger dauert die Regenzeit.';
}

/* ================= Klimadiagramm El Fasher (Werte aus dem Schulbuch abgelesen) ================= */
const EF_T = [20, 21.5, 24.5, 27.5, 29.5, 31, 29.5, 28, 28.5, 27.5, 23.5, 20.5];
const EF_N = [0, 0, 0, 1, 7, 14, 59, 88, 36, 7, 0, 0];
function klimaSVG() {
  const x0 = 70, y0 = 330, cw = 40, s = 7; // 10 °C = 20 mm = 70 px
  const MO = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  let g = '';
  for (let v = 0; v <= 40; v += 10) g += `<line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0 - v * s}" y2="${y0 - v * s}" stroke="#ddd"/><text x="${x0 - 8}" y="${y0 - v * s + 6}" text-anchor="end" font-size="17" fill="#c0392b" font-weight="800" font-family="Nunito">${v}</text><text x="${x0 + 12 * cw + 8}" y="${y0 - v * s + 6}" font-size="17" fill="#2f7fd8" font-weight="800" font-family="Nunito">${v * 2}</text>`;
  const bars = EF_N.map((n, i) => n ? `<rect x="${x0 + i * cw + 7}" y="${y0 - n / 2 * s}" width="${cw - 14}" height="${n / 2 * s}" fill="#2f7fd8"/>` : '').join('');
  const line = EF_T.map((t, i) => `${x0 + i * cw + cw / 2},${y0 - t * s}`).join(' ');
  return `<svg viewBox="0 0 640 400" class="klima" role="img" aria-label="Klimadiagramm El Fasher: ganzjährig 20 bis 31 °C, Regen fast nur von Juni bis September, am meisten im August">
  <rect width="640" height="400" fill="#fff"/>
  <text x="${x0}" y="26" font-family="Fredoka,Nunito" font-weight="600" font-size="22" fill="#2a2118">El Fasher (Sudan)</text>
  <text x="${x0}" y="48" font-family="Nunito" font-weight="700" font-size="15" fill="#6d5d47">730 m ü. M. · 13° N / 25° O</text>
  <text x="${x0 + 12 * cw}" y="26" text-anchor="end" font-family="Nunito" font-weight="800" font-size="16" fill="#c0392b">T = 26,7 °C</text>
  <text x="${x0 + 12 * cw}" y="46" text-anchor="end" font-family="Nunito" font-weight="800" font-size="16" fill="#2f7fd8">N = 213 mm</text>
  ${g}${bars}
  <polyline points="${line}" fill="none" stroke="#c0392b" stroke-width="4"/>
  <line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0}" y2="${y0}" stroke="#2a2118" stroke-width="2"/>
  ${MO.map((m, i) => `<text x="${x0 + i * cw + cw / 2}" y="${y0 + 26}" text-anchor="middle" font-size="17" font-weight="800" font-family="Nunito" fill="#2a2118">${m}</text>`).join('')}
  <text x="${x0 - 8}" y="${y0 - 40 * s - 14}" text-anchor="end" font-size="16" fill="#c0392b" font-weight="800" font-family="Nunito">°C</text>
  <text x="${x0 + 12 * cw + 8}" y="${y0 - 40 * s - 14}" font-size="16" fill="#2f7fd8" font-weight="800" font-family="Nunito">mm</text>
  </svg>`;
}
function klimaFig(root) { root.innerHTML = `<div class="svgw">${klimaSVG()}</div>`; return 'Rote Linie: Temperatur in °C. Blaue Säulen: Niederschlag in mm. Vergleiche: In Deutschland fallen etwa 800 mm Niederschlag im Jahr.'; }

/* ================= Wandern mit dem Regen ================= */
function wanderFig(root) {
  root.innerHTML = `<div class="ctrl"><button data-s="r">Regenzeit (Sommer)</button><button data-s="t">Trockenzeit (Winter)</button></div><div class="svgw"></div><div class="infobox"></div>`;
  const TX = {
    r: ['Regenzeit: ab nach Norden!', 'Wenn es regnet, wächst auch weiter im Norden frisches Gras. Die Nomaden ziehen mit ihren Herden nach Norden. Die Ackerbauern im Süden säen ihre Hirse.'],
    t: ['Trockenzeit: zurück nach Süden!', 'Im Norden vertrocknet das Gras, die Wasserstellen trocknen aus. Die Nomaden ziehen zurück nach Süden zu Brunnen und Flüssen. Nach der Ernte dürfen die Tiere auf den abgeernteten Feldern der Bauern weiden – und düngen sie dabei.']
  };
  const draw = k => {
    const r = k === 'r', hx = r ? 220 : 620;
    $('.svgw', root).innerHTML = `<svg viewBox="0 0 900 260" role="img" aria-label="${TX[k][0]}">${LB2}
    <rect width="900" height="260" fill="${r ? '#dfeef8' : '#f7ecd4'}"/>
    ${r ? [120, 330, 560].map(x => `<g transform="translate(${x},40)"><ellipse rx="60" ry="22" fill="#9fb3c4"/>${[0, 1, 2, 3].map(j => `<path d="M${-30 + j * 20},22 l-6,18" stroke="#2f7fd8" stroke-width="3"/>`).join('')}</g>`).join('') : `<circle cx="800" cy="50" r="32" fill="#f39a1e"/>`}
    <rect y="170" width="900" height="90" fill="${r ? '#b9c25a' : '#e3c98a'}"/>
    <rect y="170" width="300" height="90" fill="${r ? '#c9c86a' : '#efd9a0'}"/>
    ${Array.from({ length: 18 }, (_, i) => { const x = 20 + i * 50; return `<path d="M${x},172 l-4,-${r ? 16 : 6} M${x},172 l0,-${r ? 20 : 8} M${x},172 l4,-${r ? 16 : 6}" stroke="${r ? '#5e8a2a' : '#a0863a'}" stroke-width="2.4"/>`; }).join('')}
    <g transform="translate(700,170)"><rect x="-26" y="-34" width="52" height="34" fill="#b07a46"/><path d="M-32,-34 L0,-58 L32,-34Z" fill="#8a5a2a"/></g>
    <g transform="translate(790,170)"><ellipse rx="30" ry="9" fill="#3b82c4"/><text y="34" class="lb" text-anchor="middle" font-size="15">Brunnen</text></g>
    <text x="150" y="246" class="lb" text-anchor="middle" font-size="18">Norden: Halbwüste</text><text x="700" y="246" class="lb" text-anchor="middle" font-size="18">Süden: Dorf, Felder, Wasserstellen</text>
    <g transform="translate(${hx},150)" class="herd">${[0, 1, 2].map(j => `<g transform="translate(${j * 44},${j % 2 * 8})"><ellipse rx="17" ry="9" fill="#7a5a3a"/><circle cx="${r ? -18 : 18}" cy="-5" r="6" fill="#7a5a3a"/><path d="M-10,8 v10 M10,8 v10" stroke="#5a3a1a" stroke-width="3"/></g>`).join('')}</g>
    <path d="M${r ? 520 : 330},110 L${r ? 330 : 520},110" stroke="#b3261e" stroke-width="6" marker-end="url(#ar)"/><defs><marker id="ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#b3261e"/></marker></defs>
    </svg>`;
    $('.infobox', root).innerHTML = `<b>${TX[k][0]}</b><span>${TX[k][1]}</span>`;
    $$('.ctrl button', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === k));
  };
  $$('.ctrl button', root).forEach(b => b.onclick = () => draw(b.dataset.s));
  draw('r');
  return 'Die Nomaden ziehen dem Regen entgegen. Schalte zwischen Regenzeit und Trockenzeit um.';
}

/* ================= Vier Kinder erzählen (Texte aus der PowerPoint) ================= */
const STORY = {
  uboro: ['Mein Name ist Uboro, ich bin ein 14-jähriges Mädchen und wohne in einem großen Dorf im Senegal, in der Sahelzone.', 'Mein Vater erzählt oft, dass unser Dorf früher viel weniger Hütten hatte und viel kleiner war. Damals mussten die Bewohner des Dorfes nicht so große Felder bearbeiten, um alle satt zu bekommen, und es mussten auch nicht so viele Bäume für Brennholz und zum Hüttenbau gefällt werden.', 'Aber nicht nur unser Dorf ist gewachsen, auch die Dörfer, die in unserer Nähe liegen, wobei „in der Nähe“ früher auch ein Tagesmarsch weit entfernt war und heute unser Nachbardorf in wenigen Stunden zu erreichen ist. In den letzten Jahren sind einige neue Dörfer in unserer Region entstanden.', 'Unser Stamm hatte schon immer viele Mitglieder, aber mein Vater sagt, in den letzten Jahren sind wir immer größer geworden; aber nicht nur wir, sondern auch die anderen Gruppen dieser Landschaft sind gewachsen. Bei uns hat jede Familie einige Ziegen oder Rinder, die sie über das Land treibt, um Nahrung für sie zu finden.', 'Mein Großvater sagt oft: „Wo soll das nur hinführen? Unser Land kann doch nicht immer mehr Menschen satt machen!“, und dann schaut er traurig über die weite Wüste hinter unserem Dorf, wo nach seinen Aussagen einmal seine Felder waren, mit denen er die ganze Familie versorgen konnte.'],
  abedi: ['Mein Name ist Abedi, ich bin ein 13-jähriger Junge und wohne in einem Dorf im Staat Mali, welcher in der Sahelzone liegt. Dieses Gebiet ist sehr trocken und unser Leben ist oft schwer. Das war schon immer so, wie meine Großmutter Adila mir und meinen sieben Geschwistern oft erzählt.', 'Jedoch wuchsen unsere Probleme in den letzten Jahren immer mehr. Mein Vater sagt, das läge besonders daran, dass die Viehherden immer größer werden.', 'Es gibt immer mehr Tiere, die durch die trockene Landschaft getrieben werden und dort ihre Nahrung finden sollen. Dabei fressen sie alles ab, was sie finden können. Da es bei uns nur sehr wenig regnet, können viele Pflanzen nicht nachwachsen und es wird immer schwieriger, Futter für die Tiere zu finden. Auf den Flächen, die die Tiere abgegrast haben, fehlen die Wurzeln der Pflanzen, um den Boden festzuhalten, sodass die fruchtbare Erde vom Wind weggetragen wird.', 'Wenn es dann einmal regnet, ist kein guter Boden mehr da, auf dem neue Pflanzen wachsen können. Es ist zwar ein großes Problem, dass jedes Jahr riesige Flächen zu Wüste werden, aber was bleibt den Menschen hier denn übrig? Die Herden sind ihre Lebensgrundlage, mit der sie ihre Familien versorgen.'],
  farida: ['Ich bin Farida, ein 13-jähriges Mädchen und wohne in einem Dorf im Niger, einem Staat der Sahelzone. Dort, wo ich lebe, war es schon immer heiß und trocken und deshalb schwierig, genügend Nahrung für alle Bewohner des Dorfes anzubauen.', 'Meine Eltern erzählen mir manchmal, dass unser Dorf in den letzten Jahren immer größer geworden ist und wir deshalb mehr Nahrung auf immer größeren Feldern anbauen müssen.', 'Früher wurde nur ein Teil des Ackerlandes bepflanzt und der andere lag brach, das heißt, der Boden konnte sich ausruhen und neue Kraft für den nächsten Anbau sammeln. Da aber unser Dorf ständig wächst, können wir oft dem Boden diese Ruhezeit nicht geben und müssen immer öfter in direkter Folge die Felder neu bepflanzen. Da sich unser Boden aber nicht so schnell erholen kann, gibt es immer größere Flächen, auf denen gar nichts mehr wächst und die zu Wüste werden.', 'Wir wissen, dass durch unseren Ackerbau immer mehr fruchtbare Flächen zerstört werden, aber wir müssen schließlich auch dafür sorgen, dass alle in unserem Dorf genug zu essen haben.'],
  tabita: ['Ich bin Tabita, ein 14-jähriges Mädchen und stamme aus dem Norden von Nigeria. Unser Dorf liegt in der Sahelzone, in der ein trockenes und heißes Klima herrscht.', 'Wenn ich von unserem Dorf aus mit unserer Viehherde losziehe, kommt es vor, dass ich über lange Strecken keinen Baum oder Strauch sehe. Ich dachte, das wäre schon immer so gewesen, aber mein Großvater Latif erzählte mir, dass es früher doch einige Bäume in dieser Gegend gegeben habe. Aber wo sind die Bäume nun?', 'Da die Dörfer in unserer Gegend immer größer wurden, brauchten die Menschen größere Flächen, um Nahrungsmittel anzubauen. Außerdem benötigen wir das Holz als Baumaterial für unsere Hütten und als Brennholz. So wurden die vielen Bäume gefällt und sogar ganze Flächen gerodet.', 'Da aber in unserem Klima alle Pflanzen nur sehr langsam wachsen und Bäume und Sträucher eine längere Zeit zum Wachsen brauchen, verschwinden große Teile des Baumbestandes in unserem Gebiet und weite Flächen werden zu baumlosen Landschaften. Wenn der Wind über die riesigen flachen Gebiete weht, fehlen die Bäume, die ihn bremsen und den Boden mit ihren Wurzeln festhalten könnten. Der fruchtbare Boden wird vom Wind fortgetragen und zurück bleibt wieder ein neues Stück Wüste.']
};
function storyFig(root) {
  const ks = Object.keys(STORY), seen = new Set();
  root.innerHTML = `<div class="ctrl kidtabs">${ks.map(k => `<button data-k="${k}">${kidPic(k)}${KIDS[k].n}</button>`).join('')}</div><div class="story"></div>`;
  const show = k => {
    seen.add(k);
    $('.story', root).innerHTML = `<div class="kidcard">${kidPic(k, 'big')}<div><b>${KIDS[k].n}, ${KIDS[k].alt} Jahre</b><span>${KIDS[k].land}</span></div></div>${STORY[k].map(p => `<p>${p}</p>`).join('')}`;
    $$('.kidtabs button', root).forEach(b => { b.setAttribute('aria-pressed', b.dataset.k === k); b.classList.toggle('seen', seen.has(b.dataset.k)); });
    $('.cap', root.parentNode).textContent = seen.size === 4 ? 'Du hast alle vier Geschichten gelesen.' : `${seen.size} von 4 Geschichten gelesen. Tippe auf die anderen Kinder.`;
  };
  $$('.kidtabs button', root).forEach(b => b.onclick = () => show(b.dataset.k));
  setTimeout(() => show('uboro'));
  return '1 von 4 Geschichten gelesen.';
}

/* ================= Viehbestände im Tschad (aus dem Schulbuch-Diagramm abgelesen, gerundet) ================= */
const VIEH = [[1969, 4.5, 2.5, 2], [1979, 4.5, 2.5, 2.5], [1989, 4.5, 2.5, 2], [1999, 11, 11.5, 7.5], [2009, 18.5, 21, 16.5], [2019, 31, 38, 36]];
function viehFig(root) {
  const x0 = 70, y0 = 330, bw = 60, gap = 34, s = 2.3, col = ['#7cc47c', '#f2a99a', '#f5d97a'];
  let g = '';
  for (let v = 0; v <= 120; v += 20) g += `<line x1="${x0}" x2="${x0 + 6 * (bw + gap)}" y1="${y0 - v * s}" y2="${y0 - v * s}" stroke="#e4e4e4"/><text x="${x0 - 8}" y="${y0 - v * s + 6}" text-anchor="end" font-size="16" font-family="Nunito" font-weight="700" fill="#555">${v}</text>`;
  const bars = VIEH.map((r, i) => { let y = y0, out = ''; [1, 2, 3].forEach(k => { const h = r[k] * s; y -= h; out += `<rect x="${x0 + 16 + i * (bw + gap)}" y="${y}" width="${bw}" height="${h}" fill="${col[k - 1]}" stroke="#555" stroke-width="1"/>`; }); return out + `<text x="${x0 + 16 + i * (bw + gap) + bw / 2}" y="${y0 + 24}" text-anchor="middle" font-size="17" font-family="Nunito" font-weight="800" fill="#2a2118">${r[0]}</text>`; }).join('');
  const lg = ['Rinder', 'Ziegen', 'Schafe'].map((n, k) => `<rect x="${x0 + 330}" y="${66 + k * 26}" width="20" height="16" fill="${col[k]}" stroke="#555"/><text x="${x0 + 358}" y="${80 + k * 26}" font-size="17" font-family="Nunito" font-weight="700" fill="#2a2118">${n}</text>`).join('');
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 660 370" role="img" aria-label="Säulendiagramm: Bis 1989 etwa 9 Millionen Tiere, 2019 etwa 105 Millionen Rinder, Ziegen und Schafe"><rect width="660" height="370" fill="#fff"/><text x="${x0 - 50}" y="24" font-size="16" font-family="Nunito" font-weight="800" fill="#2a2118">Tiere (in Mio.)</text>${g}${bars}${lg}<line x1="${x0}" x2="${x0 + 6 * (bw + gap)}" y1="${y0}" y2="${y0}" stroke="#2a2118" stroke-width="2"/></svg></div>`;
  return 'Entwicklung der Viehbestände im Tschad (Werte gerundet, Daten nach Westermann).';
}

/* ================= Wirkungskette Desertifikation ================= */
const KETTE = {
  top: 'Vergrößerung der Bevölkerung',
  cols: [
    ['erhöhter Fleischbedarf', 'Vergrößerung der Herden', 'Überweidung', 'Abfressen der Grasnarbe', 'Abtragen des Bodens durch Wind und Wasser'],
    ['erhöhter Bedarf an Getreide', 'Übernutzung der Felder, keine Brachezeiten', 'Auslaugung des Bodens', 'Bodenabtragung'],
    ['erhöhter Bedarf an Brenn- und Bauholz', 'Abholzung der Bäume und Sträucher', 'sehr langsames Nachwachsen der Pflanzen', 'Bodenabtragung']
  ],
  end: ['Ausbreitung der Wüste = Desertifikation', 'Folge: häufige Hungerkatastrophen']
};
R2.kette = function (t, c) {
  const plus = LV[0] === 'p';
  const fixed = (ci, ri) => !plus && ri < 2;
  const all = [...new Set([...KETTE.cols.flat(), ...(plus ? KETTE.end : [])])];
  const used = plus ? all : [...new Set(KETTE.cols.flatMap(col => col.slice(2)))];
  const opts = used.slice().sort((a, b) => a.localeCompare(b, 'de'));
  const box = (txt, f) => f ? `<div class="kb fix">${txt}</div>` : `<div class="kb"><select data-a="${txt}"><option value="">– wählen –</option>${opts.map(o => `<option>${o}</option>`).join('')}</select></div>`;
  c.insertAdjacentHTML('beforeend', `<div class="kette"><div class="kb fix top">${KETTE.top}</div><div class="kcols">${KETTE.cols.map((col, ci) => `<div class="kcol">${col.map((x, ri) => box(x, fixed(ci, ri))).join('<i class="ka">↓</i>')}</div>`).join('')}</div><i class="ka">↓ ↓ ↓</i>${KETTE.end.map(x => box(x, !plus)).join('<i class="ka">↓</i>')}</div>`);
  selCheck(c);
};

/* ================= Zaï: Pflanzlöcher ================= */
const ZAI = [
  ['Löcher graben', 'In der Trockenzeit, lange vor dem Regen, hacken die Bauern mit einer kurzen Hacke viele kleine, flache Löcher in den steinharten Boden. Die ausgehobene Erde häufen sie als kleinen Wall auf der unteren Seite des Lochs auf.'],
  ['Kompost hinein', 'In jedes Loch kommen eine Handvoll Dung, Asche oder Kompost. Das ist Dünger für die Pflanzen.'],
  ['Termiten graben', 'Der Dung lockt Termiten an. Sie fressen ihn und graben dabei viele feine Gänge in den harten Boden. So wird der Boden locker.'],
  ['Regen sammelt sich', 'Wenn der Regen kommt, fließt das Wasser in die Löcher und bleibt dort. Durch die Termitengänge versickert es tief im Boden, statt abzufließen. Rund um das Loch wird der Boden feucht.'],
  ['Hirse wächst', 'Die Bauern säen Hirse in die Löcher. Ihre Wurzeln finden im feuchten Boden Wasser und im Kompost Nährstoffe. Die Ernte ist viel größer als auf dem harten Feld daneben.'],
  ['Bäume wachsen mit', 'Mit dem Dung kommen auch Baumsamen in die Löcher. Nach einigen Jahren wachsen Bäume. Sie spenden der Hirse Schatten, ihre Blätter werden Mulch und Viehfutter, und ihre Wurzeln halten den Boden fest.']
];
function zaiSVG(i) {
  const G = 170, holes = [210, 430, 650];
  const rain = i === 3;
  // Hirsepflanze (Perlhirse): mehrere Halme mit breiten Blättern und walzenförmigen Rispen
  const stalk = (x, h, lean) => {
    const tx = x + lean, ty = G + 6 - h;
    const leaf = (t, d, l) => { const px = x + lean * t, py = G + 6 - h * t; return `<path d="M${px},${py} c${d * l * .35},${-l * .32} ${d * l * .8},${-l * .3} ${d * l},${-l * .05} c${-d * l * .3},${-l * .08} ${-d * l * .7},${-l * .02} ${-d * l},${l * .05}Z" fill="#7aa83a" stroke="#4e7420" stroke-width="1.2"/>`; };
    return `<path d="M${x},${G + 6} Q${x + lean * .3},${G - h * .5} ${tx},${ty}" fill="none" stroke="#5f8a2a" stroke-width="4"/>${leaf(.15, lean >= 0 ? -1 : 1, 46)}${leaf(.35, lean >= 0 ? 1 : -1, 52)}${leaf(.55, lean >= 0 ? -1 : 1, 44)}${leaf(.72, lean >= 0 ? 1 : -1, 34)}
    <g transform="translate(${tx},${ty}) rotate(${lean / 3})"><rect x="-6" y="-38" width="12" height="40" rx="6" fill="#d2aa4c" stroke="#9a7a2a"/>${[0, 1, 2, 3, 4].map(k => `<path d="M-6,${-32 + k * 7} h12" stroke="#a8862f"/>`).join('')}</g>`;
  };
  const roots = (x, n, len, col = '#7a5630') => Array.from({ length: n }, (_, k) => { const a = (k / (n - 1) - .5) * 1.6; return `<path d="M${x},${G + 10} q${Math.sin(a) * len * .3},${len * .45} ${Math.sin(a) * len * .7},${Math.cos(a) * len}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`; }).join('');
  const millet = (x, h) => roots(x, 7, 70) + stalk(x, h, -16) + stalk(x, h + 10, 4) + stalk(x, h - 6, 20);
  const tree = x => `<g>${roots(x, 6, 120, '#6a4a22')}<path d="M${x},${G + 8} V${G - 70}" stroke="#6a4a22" stroke-width="8"/><path d="M${x},${G - 44} l-26,-22 M${x},${G - 56} l24,-20" stroke="#6a4a22" stroke-width="4"/>
    <ellipse cx="${x}" cy="${G - 100}" rx="70" ry="34" fill="#4f8a32"/><ellipse cx="${x - 36}" cy="${G - 80}" rx="32" ry="18" fill="#5f9a3a"/><ellipse cx="${x + 38}" cy="${G - 82}" rx="30" ry="17" fill="#5f9a3a"/></g>`;
  // Daba: kurze Hacke mit breitem Blatt, liegt neben dem Loch
  const hoe = `<g transform="translate(300,${G - 6}) rotate(-8)"><rect x="0" y="-5" width="96" height="9" rx="4" fill="#8a5a2a" stroke="#5a3a1a"/><path d="M-4,-4 C-22,-6 -34,4 -32,14 L-6,10 Z" fill="#9a9da2" stroke="#5c5f64" stroke-width="2"/></g>`;
  const pit = x => {
    let s = '';
    if (i >= 3) s += `<ellipse cx="${x}" cy="${G + 56}" rx="${i === 3 ? 88 : 98}" ry="${i === 3 ? 62 : 72}" fill="#6a4a2a" opacity=".35"/>`;
    if (i === 2 || i === 3) s += [[-40, 40], [-12, 70], [22, 52], [44, 86], [-52, 92]].map(([dx, dy]) => `<path d="M${x + dx},${G + 28} q${dx > 0 ? 14 : -14},${dy * .4} ${dx > 0 ? -6 : 6},${dy}" fill="none" stroke="#efdcae" stroke-width="5" stroke-linecap="round" opacity=".9"/>`).join('');
    if (i === 2) s += [[-36, 62], [26, 66], [40, 104], [-6, 96]].map(([dx, dy]) => `<g transform="translate(${x + dx},${G + dy})"><ellipse rx="7" ry="4" fill="#3a2a1a"/><circle cx="7" cy="0" r="3" fill="#3a2a1a"/><path d="M-4,-3 l-3,-4 M0,-3 l0,-5 M4,-3 l3,-4 M-4,3 l-3,4 M0,3 l0,5 M4,3 l3,4" stroke="#3a2a1a" stroke-width="1.2"/></g>`).join('');
    s += `<path d="M${x - 62},${G} Q${x},${G + 62} ${x + 62},${G}Z" fill="${i >= 1 ? '#4a3222' : '#a9824c'}" stroke="#6a4a2a" stroke-width="2"/>`;
    if (i >= 1) s += [[-30, 12], [-8, 20], [14, 16], [30, 8], [0, 26]].map(([dx, dy]) => `<path d="M${x + dx - 7},${G + dy} l14,-3" stroke="#c9a96a" stroke-width="2"/>`).join('');
    if (i === 3) s += `<path d="M${x - 50},${G + 4} Q${x},${G + 46} ${x + 50},${G + 4}Z" fill="#3b82c4" opacity=".85"/>` + [-30, 0, 30].map(dx => `<path d="M${x + dx},${G + 46} v30" stroke="#3b82c4" stroke-width="3" stroke-dasharray="4 5"/>`).join('');
    s += `<path d="M${x + 58},${G} q22,-16 46,0Z" fill="#b88d55" stroke="#8a6a3a" stroke-width="1.5"/>`;
    return s;
  };
  return `<svg viewBox="0 0 860 350" role="img" aria-label="Zaï-Schritt ${i + 1}: ${ZAI[i][0]}">
  <defs><linearGradient id="zsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rain ? '#a9bccb' : '#fbe7b8'}"/><stop offset="1" stop-color="${rain ? '#d7e2ea' : '#fdf3dc'}"/></linearGradient></defs>
  <rect width="860" height="${G}" fill="url(#zsky)"/>
  ${rain ? [130, 420, 700].map(x => `<g transform="translate(${x},44)"><ellipse rx="80" ry="24" fill="#8798a8"/><ellipse cx="-40" cy="6" rx="46" ry="18" fill="#97a8b8"/>${[0, 1, 2, 3, 4].map(j => `<path d="M${-48 + j * 24},26 l-8,34" stroke="#2f7fd8" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`).join('') : `<circle cx="790" cy="46" r="28" fill="#f39a1e"/>`}
  <rect y="${G}" width="860" height="${350 - G}" fill="#c49a62"/>
  <rect y="${G}" width="860" height="14" fill="#a87c46"/>
  ${Array.from({ length: 26 }, (_, k) => `<path d="M${k * 34 + 8},${G + 2} l6,10 l-4,4" fill="none" stroke="#7a5630" stroke-width="1.4"/>`).join('')}
  ${Array.from({ length: 60 }, (_, k) => `<circle cx="${(k * 97) % 860}" cy="${G + 30 + (k * 53) % 150}" r="2" fill="#a97f4a"/>`).join('')}
  ${holes.map(pit).join('')}
  ${i === 0 ? hoe : ''}
  ${i === 1 ? `<g transform="translate(540,${G - 40})"><path d="M0,0 h50 l-7,38 h-36Z" fill="#a07a3a" stroke="#5a3a1a" stroke-width="2"/><path d="M0,0 q25,-14 50,0" fill="#4a3222"/><path d="M4,12 h42 M6,24 h38" stroke="#7a5a2a"/></g>` : ''}
  ${i === 4 ? holes.map((x, k) => millet(x, 104 + (k % 2) * 8)).join('') : ''}
  ${i === 5 ? millet(holes[0], 108) + tree(holes[1]) + millet(holes[2], 112) : ''}
  <text x="16" y="340" font-family="Nunito,sans-serif" font-weight="800" font-size="15" fill="#4a3018">Querschnitt durch ein Zaï-Feld</text>
  </svg>`;
}
function zaiFig(root) {
  root.innerHTML = `<div class="ctrl">${ZAI.map((z, i) => `<button data-i="${i}">${i + 1}. ${z[0]}</button>`).join('')}</div><div class="svgw"></div><div class="infobox"></div>`;
  const draw = i => {
    $('.svgw', root).innerHTML = zaiSVG(i);
    $('.infobox', root).innerHTML = `<b>${i + 1}. ${ZAI[i][0]}</b><span>${ZAI[i][1]}</span>`;
    $$('.ctrl button', root).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  };
  $$('.ctrl button', root).forEach(b => b.onclick = () => draw(+b.dataset.i));
  draw(0);
  return 'So funktioniert Zaï. Tippe die sechs Schritte nacheinander an.';
}
/* ================= Sahel 2026: Regen, Tschadsee, Grüne Mauer ================= */
// Schema: Abweichung vom langjährigen Mittel (vereinfacht, keine echten Messwerte)
const REGEN = [[1950, 2], [1955, 2.5], [1960, 1.5], [1965, .8], [1970, -1], [1975, -1.6], [1980, -1.8], [1985, -2.4], [1990, -1.3], [1995, -.6], [2000, -.3], [2005, .2], [2010, .5], [2015, .4], [2020, .9], [2024, 1.4]];
function regenFig(root) {
  const x0 = 60, y0 = 150, bw = 30, s = 40;
  const bars = REGEN.map((r, i) => { const h = Math.abs(r[1]) * s; return `<rect x="${x0 + i * (bw + 6)}" y="${r[1] > 0 ? y0 - h : y0}" width="${bw}" height="${h}" fill="${r[1] > 0 ? '#2f7fd8' : '#d9822b'}"/>${i % 2 ? '' : `<text x="${x0 + i * (bw + 6) + bw / 2}" y="292" text-anchor="middle" font-size="15" font-family="Nunito" font-weight="800" fill="#2a2118">${r[0]}</text>`}`; }).join('');
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 660 310" role="img" aria-label="Schema: Viel Regen in den 1950er-Jahren, große Dürre in den 1970er- und 1980er-Jahren, seit den 1990er-Jahren wieder mehr Regen">${LB2}<rect width="660" height="310" fill="#fff"/>${bars}<line x1="${x0 - 6}" x2="${x0 + REGEN.length * (bw + 6)}" y1="${y0}" y2="${y0}" stroke="#2a2118" stroke-width="2"/>
  <text x="${x0}" y="24" class="lb" font-size="16" fill="#2f7fd8">mehr Regen als üblich</text><text x="${x0 + 190}" y="270" class="lb" font-size="16" fill="#d9822b">weniger Regen: die großen Dürren</text>
  <text x="${x0 + 420}" y="60" class="lb" font-size="16" fill="#2f7fd8">wieder mehr Regen –</text><text x="${x0 + 420}" y="80" class="lb" font-size="16" fill="#2f7fd8">aber oft als Starkregen</text></svg></div>`;
  return 'Vereinfachtes Schema – so hat sich der Regen im Sahel ungefähr entwickelt. Es zeigt keine genauen Messwerte.';
}
function seeFig(root) {
  const r1 = 110, r2 = r1 * Math.sqrt(1350 / 25000);
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 660 270" role="img" aria-label="Tschadsee 1963 etwa 25 000 Quadratkilometer, um das Jahr 2000 nur noch etwa 1 350 Quadratkilometer">${LB2}<rect width="660" height="270" fill="#f7ecd4"/>
  <circle cx="170" cy="125" r="${r1}" fill="#3b82c4"/><text x="170" y="258" class="lb" text-anchor="middle" font-size="18">1963: etwa 25 000 km²</text>
  <circle cx="440" cy="125" r="${r2.toFixed(1)}" fill="#3b82c4"/><text x="440" y="258" class="lb" text-anchor="middle" font-size="18">um 2000: etwa 1 350 km²</text>
  <path d="M300,125 L380,125" stroke="#7b4a1a" stroke-width="5" marker-end="url(#ar2)"/><defs><marker id="ar2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#7b4a1a"/></marker></defs>
  <text x="560" y="110" class="lb" text-anchor="middle" font-size="17" fill="#2f7fd8">heute:</text><text x="560" y="132" class="lb" text-anchor="middle" font-size="17" fill="#2f7fd8">wächst wieder</text></svg></div>`;
  return 'Die Kreise zeigen die Fläche des Tschadsees im richtigen Größenverhältnis.';
}
function ggwFig(root) {
  root.innerHTML = `<div class="ggwbar"><div class="gl"><b>Ziel bis 2030</b><span>100 Millionen Hektar Land wieder fruchtbar machen</span></div><div class="gtrack"><i style="width:4%"></i><span>2020: erst etwa 4 Millionen Hektar (4 %)</span></div></div>`;
  return 'Stand laut einem Bericht der Vereinten Nationen von 2020. Ein neuer Bericht von 2026 zeigt Fortschritte, aber bis zum Ziel fehlt noch sehr viel.';
}

/* ================= Mehrfachauswahl ================= */
R2.multi = function (t, c) {
  const o = shuffle(t.o.map((x, i) => [...x, i]));
  c.insertAdjacentHTML('beforeend', `<div class="opts">${o.map(([x, v]) => `<button class="opt" data-v="${v}" aria-pressed="false">${x}</button>`).join('')}</div>`);
  $$('.opt', c).forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); $$('.opt', c).forEach(x => x.classList.remove('ok', 'bad')); });
  actions(c, () => {
    let ok = true; $$('.opt', c).forEach(b => { const on = b.getAttribute('aria-pressed') === 'true', v = b.dataset.v === '1'; if (on || v) { b.classList.toggle('ok', on === v); b.classList.toggle('bad', on !== v); } ok = ok && on === v; });
    return { ok, msg: ok ? 'Richtig – alle passenden Antworten gefunden! ' + (t.why || '') : 'Noch nicht ganz. Rot heißt: falsch angetippt oder eine richtige Antwort fehlt.' };
  }, () => $$('.opt', c).forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === '1'); b.classList.remove('bad'); if (b.dataset.v === '1') b.classList.add('ok'); }));
};

/* ================= Bonus: Setzling oder Sandkorn? ================= */
// [Aussage, richtig?, Erklärung, Besserwisser?, falsches Wort, richtiges Wort, weitere Auswahl]
const SZ = [
  ['Sahel ist ein arabisches Wort und bedeutet „Ufer“.', 1, 'Für die Karawanen war der Sahel nach der Durchquerung der Sahara wie ein rettendes Ufer: Hier gab es wieder Wasser und Futter.', 0],
  ['Die Sahelzone liegt nördlich der Sahara.', 0, 'Die Sahelzone liegt südlich der Sahara, am Übergang von der Wüste zur Savanne.', 0, 'nördlich', 'südlich', ['östlich', 'westlich']],
  ['Im Sahel dauert die Regenzeit nur etwa zwei bis drei Monate.', 1, 'Den Rest des Jahres ist es trocken. Etwa neun Monate lang weht der trockene Passat.', 0],
  ['Im Sahel fällt der Regen vor allem im Winter.', 0, 'Die Regenzeit liegt im Sommer, der Winter ist trocken.', 0, 'Winter', 'Sommer', ['Frühling', 'Herbst']],
  ['Im Norden der Sahelzone fällt mehr Regen als im Süden.', 0, 'Im Norden fallen etwa 100 mm im Jahr, im Süden etwa 500 mm. Je näher an der Sahara, desto trockener.', 0, 'mehr', 'weniger', ['genauso viel', 'gar kein']],
  ['Die typische Vegetation der Sahelzone ist die Dornsavanne.', 1, 'Kniehohes Gras, dürre Sträucher und vereinzelt Bäume wie Akazien.', 0],
  ['Der Affenbrotbaum (Baobab) kann in seinem dicken Stamm Wasser speichern.', 1, 'So übersteht er die lange Trockenzeit.', 1],
  ['Der Anabaum verliert in der Regenzeit seine Blätter und ist in der Trockenzeit grün.', 1, 'Genau andersherum als die meisten Bäume! So spendet er Schatten und Futter, wenn alles andere vertrocknet ist – und nimmt der Hirse auf dem Feld in der Regenzeit kein Licht weg.', 1],
  ['Nomaden ziehen in der Regenzeit mit ihren Herden nach Süden.', 0, 'In der Regenzeit ziehen sie nach Norden zu frischem Gras, in der Trockenzeit zurück nach Süden zu den Wasserstellen.', 0, 'Süden', 'Norden', ['Westen', 'Osten']],
  ['Kamele kommen mit der Trockenheit besser zurecht als Rinder.', 1, 'Darum ziehen die Kamele weit nach Norden. Rinder, Schafe und Ziegen bleiben eher an den Wasserstellen im Süden.', 1],
  ['Große Herden gelten bei Viehzüchtern als Statussymbol und als Versicherung für Notzeiten.', 1, 'Deshalb sind die Herden immer größer geworden – mit der Folge Überweidung.', 0],
  ['Überweidung bedeutet, dass zu wenige Tiere auf einer Fläche weiden.', 0, 'Überweidung heißt: Zu viele Tiere fressen die Pflanzen ab, bevor sie nachwachsen können.', 0, 'wenige', 'viele', ['kleine', 'junge']],
  ['Bei der Brache bleibt ein Feld eine Zeit lang unbepflanzt, damit sich der Boden erholt.', 1, 'Wird die Brachezeit verkürzt, laugt der Boden aus.', 0],
  ['Desertifikation bedeutet die Ausbreitung der Wüste.', 1, 'Das Wort kommt vom englischen „desert“ = Wüste.', 0],
  ['An der Desertifikation ist vor allem der Regen schuld.', 0, 'Vor allem der Mensch trägt dazu bei: durch Überweidung, Abholzung und Übernutzung der Felder.', 0, 'Regen', 'Mensch', ['Wind', 'Sand']],
  ['Viele Familien im Sahel kochen mit Brennholz.', 1, 'Deshalb werden immer mehr Bäume und Sträucher abgeholzt.', 0],
  ['Ohne Pflanzen kann der Wind den fruchtbaren Boden wegtragen.', 1, 'Die Wurzeln halten den Boden fest. Fehlen sie, kommt es zur Bodenerosion.', 0],
  ['Lebensmittellieferungen lösen die Probleme der Sahelzone dauerhaft.', 0, 'Sie helfen in der Not, aber nur kurzfristig. Langfristige Hilfe bekämpft die Ursachen.', 0, 'dauerhaft', 'nicht', ['schneller', 'besser']],
  ['Die Grüne Mauer soll sich etwa 8000 km quer durch Afrika ziehen.', 1, 'Vom Senegal im Westen bis Dschibuti im Osten.', 0],
  ['An der Grünen Mauer arbeiten 11 Länder zusammen.', 1, 'Senegal, Mauretanien, Mali, Burkina Faso, Niger, Nigeria, Tschad, Sudan, Eritrea, Äthiopien und Dschibuti.', 1],
  ['Die Grüne Mauer war im Jahr 2020 schon zur Hälfte fertig.', 0, 'Laut einem Bericht der Vereinten Nationen waren 2020 erst etwa 4 % des Ziels erreicht.', 1, 'zur Hälfte', 'zu 4 %', ['ganz', 'zu drei Vierteln']],
  ['Zaï heißt in der Sprache der Mossi ungefähr „früh anfangen“.', 1, 'Die Pflanzlöcher werden schon in der Trockenzeit gegraben, lange bevor der Regen kommt.', 1],
  ['Yacouba Sawadogo wurde „der Mann, der die Wüste aufhielt“ genannt.', 1, 'Der Bauer aus Burkina Faso machte mit Zaï-Löchern kahles Land wieder fruchtbar. 2018 bekam er den Alternativen Nobelpreis, 2023 ist er gestorben.', 1],
  ['Nebelfänger gewinnen Wasser aus dem Grundwasser.', 0, 'Nebelfänger sind große Netze: Winzige Nebeltröpfchen bleiben hängen und tropfen in eine Rinne.', 0, 'Grundwasser', 'Nebel', ['Meer', 'Sand']],
  ['Seit den 1990er-Jahren regnet es im Sahel wieder mehr als in den großen Dürrejahren.', 1, 'Der Regen fällt aber oft als heftiger Starkregen – 2024 gab es schwere Überschwemmungen.', 1],
  ['Der Tschadsee ist von den 1960er- bis zu den 1990er-Jahren stark gewachsen.', 0, 'Er schrumpfte auf einen kleinen Teil seiner früheren Fläche. Inzwischen wächst er wieder.', 1, 'gewachsen', 'geschrumpft', ['gefroren', 'versalzen']],
  ['In Niger ist die Hälfte der Menschen jünger als 16 Jahre.', 1, 'Niger hat eine der jüngsten Bevölkerungen der Welt. Eine Frau bekommt dort im Durchschnitt fast 6 Kinder.', 1],
  ['2026 brauchen im Sahel mehr als 24 Millionen Menschen humanitäre Hilfe.', 1, 'Das schätzen die Vereinten Nationen. Gründe sind Konflikte, Klimaschocks und hohe Lebensmittelpreise.', 1],
  ['Der Niger ist ein Fremdlingsfluss.', 1, 'Er entspringt in regenreichen Bergen und fließt durch die trockene Sahelzone – wie der Nil durch die Sahara.', 0],
  ['Im Tschad gab es 2019 weniger Rinder, Ziegen und Schafe als 1989.', 0, '1989 waren es etwa 9 Millionen Tiere, 2019 über 100 Millionen – mehr als zehnmal so viele.', 0, 'weniger', 'mehr', ['genauso viele', 'keine']]
];
R2.setzling = function (t, c) {
  const plus = LV[0] === 'p', need = 24, Nn = SZ.length;
  let order, k, pts, res;
  const start = () => { order = shuffle(SZ.map((_, i) => i)); k = 0; pts = 0; res = []; ask(); };
  c.insertAdjacentHTML('beforeend', `<div class="fmhead"><div class="fmwater"><i></i><span></span></div><div class="fmrow"></div></div><div class="fmq"></div>`);
  const head = () => {
    $('.fmwater i', c).style.width = (pts / Nn * 100) + '%';
    $('.fmwater span', c).textContent = `Setzlinge: ${pts} von ${Nn} · Ziel: mindestens ${need}`;
    $('.fmrow', c).innerHTML = SZ.map((_, i) => `<b class="${res[i] === 1 ? 'ok' : res[i] === 0 ? 'no' : ''}">${res[i] === 1 ? '🌱' : res[i] === 0 ? '🏜️' : '·'}</b>`).join('');
  };
  const after = (ok, f, extra = '') => {
    res.push(ok ? 1 : 0); if (ok) pts++; head();
    $('.fmq', c).innerHTML = `<div class="fmres ${ok ? 'ok' : 'no'}"><b>${ok ? 'Richtig – ein neuer Setzling für die Grüne Mauer! 🌱' : 'Leider daneben – nur Sand. 🏜️'}</b><p><b class="fmis">${f[1] ? 'Die Aussage ist richtig.' : 'Die Aussage ist falsch.'}</b> ${extra}${f[3] ? '<span class="bw">💡 Besserwisser-Fakt</span> ' : ''}${f[2]}</p><button class="btn go">${k + 1 < Nn ? 'Weiter' : 'Zum Ergebnis'}</button></div>`;
    $('.fmq .go', c).onclick = () => { k++; k < Nn ? ask() : end(); };
  };
  const ask = () => {
    head(); const f = SZ[order[k]];
    $('.fmq', c).innerHTML = `<div class="fmnr">Aussage ${k + 1} von ${Nn}</div><p class="fmtxt">${f[0]}</p><div class="ctrl"><button data-a="1">🌱 stimmt</button><button data-a="0">🏜️ stimmt nicht</button></div><p class="hint">Du hast nur einen Versuch!</p>`;
    $$('.fmq button', c).forEach(b => b.onclick = () => {
      const ok = +b.dataset.a === f[1];
      if (!ok || f[1] || !plus) return after(ok, f);
      const opts = shuffle([f[5], ...f[6]]);
      $('.fmq', c).innerHTML = `<div class="fmnr">Gut erkannt – die Aussage ist falsch!</div><p class="fmtxt">Welches Wort ist falsch? Tippe es an.</p><p class="fmtxt fmwords"></p>`;
      const box = $('.fmwords', c);
      box.innerHTML = f[0].split(/(\s+)/).map(w => /\s/.test(w) ? w : `<span class="fmw">${w}</span>`).join('');
      const wrongWords = f[4].split(' ');
      $$('.fmw', c).forEach(sp => sp.onclick = () => {
        const clean = sp.textContent.replace(/[.,„“]/g, '');
        if (!wrongWords.includes(clean)) return after(false, f, `Das falsche Wort war „${f[4]}“. `);
        sp.classList.add('sel');
        box.insertAdjacentHTML('afterend', `<p class="fmtxt">Richtig! Wodurch musst du „${f[4]}“ ersetzen?</p><div class="ctrl fmrep">${opts.map(o => `<button>${o}</button>`).join('')}</div>`);
        $$('.fmw', c).forEach(x => x.onclick = null);
        $$('.fmrep button', c).forEach(b2 => b2.onclick = () => after(b2.textContent === f[5], f, b2.textContent === f[5] ? `Genau: „${f[5]}“. ` : `Richtig wäre „${f[5]}“ gewesen. `));
      });
    });
  };
  const end = () => {
    head(); const won = pts >= need;
    $('.fmq', c).innerHTML = `<div class="fmres ${won ? 'ok' : 'no'}"><b>${won ? `Geschafft! Mit ${pts} Setzlingen wird dein Stück Grüne Mauer richtig dicht.` : `Nur ${pts} Setzlinge – das reicht noch nicht gegen die Wüste.`}</b><p>${won ? 'Du bist ein echter Sahel-Besserwisser!' : `Du brauchst mindestens ${need}. Lies dir die Erklärungen gut durch und versuch es noch einmal.`}</p><button class="btn go">Noch einmal spielen</button></div>`;
    $('.fmq .go', c).onclick = start;
    if (won) fb(c, { ok: true, msg: 'Super – die Grüne Mauer wächst!' });
  };
  actions(c, () => ({ ok: false, msg: 'Beantworte alle Aussagen.' }), () => 'Bei dieser Station gibt es keine Lösung zum Anschauen – aber nach jeder Antwort steht die Erklärung.');
  $('.acts', c).style.display = 'none';
  start();
};
window.SZ = SZ;

/* ================= Stationen ================= */
const BX = {"st2": "<div class=\"zv\" style=\"--zc:#2f7fd8\"><div class=\"zt\">Regen im Jahr im Vergleich</div><div class=\"zr\"><span>Norden des Sahel</span><i style=\"--w:18.6%\"></i><b>ca. 100 mm</b></div><div class=\"zr\"><span>Süden des Sahel</span><i style=\"--w:93.1%\"></i><b>ca. 500 mm</b></div><div class=\"zr\"><span>Erfurt</span><i style=\"--w:100%\"></i><b>537 mm</b></div><p class=\"zn\">Im Süden des Sahel regnet es im Jahr fast so viel wie in Erfurt – aber nur in zwei bis drei Monaten.</p></div>", "st3": "<div class=\"bx besser\"><b>Besserwisser</b>Die langen Dornen der Akazien sind ein Schutz: Ziegen und Kamele können die Blätter so nicht so leicht abfressen.</div>", "st4": "<div class=\"bx achtung\"><b>Achtung, nicht verwechseln!</b>Eine <b>Dürre</b> ist eine lange Zeit ohne Regen. Sie geht wieder vorbei. Bei der <b>Desertifikation</b> wird das Land selbst zur Wüste, vor allem durch den Menschen.</div>", "st8": "<div class=\"bx rekord\"><b>Rekord</b>1963 war der Tschadsee mit etwa 25 000 km² größer als ganz Thüringen.</div>"};
const ST = [
 { id: 'st1', short: 'Am Ufer der Wüste', title: 'Am Ufer der Wüste', sub: 'Begriff und Lage der Sahelzone', tag: 'Station 1 · Senegal',
   auftrag: 'Uboro begrüßt dich im Senegal. Finde auf der Karte heraus, wo die Sahelzone liegt und welche Länder Anteil an ihr haben. Lies im Reisetagebuch, was ihr Name bedeutet.',
   notiz: `<p>Am Morgen holt mich Uboro ab. „Willkommen im Sahel!“, sagt sie und zeigt nach Norden. „Dort hinten beginnt die Sahara, die größte Trockenwüste der Erde.“ Das Wort <b>Sahel</b> kommt aus dem Arabischen und bedeutet <b>„Ufer“</b>. Uboro erklärt: „Wenn die Karawanen früher wochenlang durch die Sahara gezogen waren, kamen sie hier an wie Seefahrer an einem <b>rettenden Ufer</b>. Endlich gab es wieder Wasser und Futter für die Tiere.“</p>
   <p>Die Sahelzone liegt <b>südlich der Sahara</b>. Sie ist der Übergang von der Wüste zur Savanne und zieht sich als breiter Streifen quer durch Afrika – <b>vom Atlantik im Westen bis zum Roten Meer im Osten</b>. Viele Länder haben Anteil an ihr, zum Beispiel Senegal, Mauretanien, Mali, Burkina Faso, Niger, Nigeria, Tschad, Sudan und Eritrea. Meistens liegt aber <b>nur ein Teil</b> des Landes in der Sahelzone.</p>`,
   result: `<ul><li><b>Sahel</b> ist arabisch und bedeutet <b>„Ufer“</b>.</li><li>Die Sahelzone liegt <b>südlich der Sahara</b>, im Übergang von der Wüste zur Savanne.</li><li>Sie reicht vom <b>Atlantik bis zum Roten Meer</b>. Anteil haben z. B. Senegal, Mauretanien, Mali, Burkina Faso, Niger, Nigeria, Tschad, Sudan und Eritrea.</li><li>Vegetationszonen von Nord nach Süd: Wüste – Halbwüste – <b>Dornsavanne (Sahel)</b> – Trockensavanne – Feuchtsavanne – Regenwald.</li></ul>`,
   figs: [kidFig('uboro', 'Ich wohne in einem großen Dorf im Senegal, am Rand der Sahelzone. Komm mit, ich zeige dir, wo wir leben!'), routeFig(0, 'Die Reise führt entlang der Grünen Mauer vom Senegal bis nach Dschibuti. Die Zahlen sind die Stationen.'), zonenFig],
   tasks: [
    { type: 'mc', q: 'Was bedeutet das arabische Wort „Sahel“?', o: ['Ufer', 'Wüste', 'Sonne', 'Wasserloch'], a: 0, why: 'Für die Karawanen war der Sahel nach der Sahara wie ein rettendes Ufer.' },
    { type: 'multi', q: 'Welche Länder haben Anteil an der Sahelzone? Schau auf die Karte. Es sind mehrere Antworten richtig.', o: [['Senegal', 1], ['Mali', 1], ['Niger', 1], ['Tschad', 1], ['Sudan', 1], ['Mauretanien', 1], ['Marokko', 0], ['Ägypten', 0], ['Kenia', 0], ['Libyen', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Die Sahelzone liegt nördlich der Sahara.', false], ['Die Sahelzone reicht vom Atlantik bis zum Roten Meer.', true], ['Meistens liegt nur ein Teil eines Landes in der Sahelzone.', true], ['Die Karawanen fanden im Sahel wieder Wasser und Futter.', true]] },
    { type: 'order', lv: 'b', q: 'Ordne die Zonen von Norden nach Süden.', items: ['Wüste (Sahara)', 'Sahelzone (Dornsavanne)', 'Trockensavanne', 'Tropischer Regenwald'] },
    { type: 'order', lv: 'p', q: 'Ordne alle Vegetationszonen von Norden nach Süden.', items: ['Wüste', 'Halbwüste', 'Dornsavanne', 'Trockensavanne', 'Feuchtsavanne', 'Tropischer Regenwald'] },
    { type: 'gap', lv: 'p', q: 'Beschreibe die Lage der Sahelzone. Ergänze den Text.', text: 'Die Sahelzone liegt {{südlich}} der Sahara. Sie ist der Übergang von der {{Wüste}} zur {{Savanne}}. Sie reicht vom {{Atlantik}} im Westen bis zum {{Roten Meer}} im Osten.' }
   ] },
 { id: 'st2', bx: BX['st2'], short: 'Wenn der Regen kommt', title: 'Wenn der Regen kommt', sub: 'Das Klima der Sahelzone', tag: 'Station 2 · Mali',
   auftrag: 'Abedi zeigt dir, wie das Klima im Sahel ist. Lies das Klimadiagramm genau: Wann ist es warm, wann regnet es – und wie viel?',
   notiz: `<p>Abedi wohnt mit seinen sieben Geschwistern in einem Dorf in Mali. „Bei uns ist es <b>das ganze Jahr über heiß</b>“, sagt er. „Aber Regen gibt es nur im <b>Sommer</b>, und auch nur <b>zwei bis drei Monate</b> lang. Das ist unsere <b>Regenzeit</b>. Den Rest des Jahres ist <b>Trockenzeit</b>.“ Etwa neun Monate lang weht ein trockener Wind, der <b>Passat</b>. Weil es so heiß ist, verdunstet viel Wasser.</p>
   <p>Dieses Klima heißt <b>tropisches Wechselklima</b>: Regenzeit und Trockenzeit wechseln sich ab. Im Norden des Sahel fallen nur etwa <b>100 mm</b> Regen im Jahr, im Süden etwa <b>500 mm</b>. „Das Schlimmste ist“, sagt Abedi, „dass man sich auf den Regen nicht verlassen kann. In manchen Jahren regnet es fast gar nicht – dann gibt es eine <b>Dürre</b>. In anderen Jahren kommt so viel Regen auf einmal, dass alles überschwemmt wird.“</p>`,
   result: `<ul><li>Die Sahelzone liegt in der Zone des <b>tropischen Wechselklimas</b>.</li><li><b>Ganzjährig hohe Temperaturen</b>, Sommer feucht, Winter trocken.</li><li>Nur <b>2 bis 3 Monate Regenzeit</b>, im Norden etwa 100 mm, im Süden etwa 500 mm im Jahr.</li><li>Der Regen ist <b>unzuverlässig</b>: Es gibt Dürren und Starkregen.</li></ul>`,
   figs: [kidFig('abedi', 'Bei uns in Mali wartet jeder auf den Regen. Wenn er kommt, wird das ganze Land grün – aber nur für ein paar Wochen.'), routeFig(1, 'Station 2: Mali.'), klimaFig, tabsFig([
     { t: 'Trockenzeit', src: 'img/sahel_trocken.jpg', cr: 'ki', alt: 'Trockene Dornsavanne mit gelbem Gras und kahlen Akazien', h: 'Trockenzeit', x: 'Etwa neun Monate im Jahr: Das Gras ist vertrocknet, viele Bäume haben keine Blätter.' },
     { t: 'Regenzeit', src: 'img/sahel_regen.jpg', cr: 'ki', alt: 'Dieselbe Landschaft grün nach dem Regen', h: 'Regenzeit', x: 'Nur zwei bis drei Monate im Sommer: Gras und Blätter wachsen schnell, die Wasserstellen füllen sich.' }
   ], 'Dieselbe Landschaft in der Trocken- und in der Regenzeit.')],
   tasks: [
    { type: 'mc', q: 'Schau ins Klimadiagramm von El Fasher: In welchen Monaten fällt der meiste Regen?', o: ['Juli, August, September', 'Dezember, Januar, Februar', 'März, April, Mai', 'Das ganze Jahr gleich viel'], a: 0, why: 'Die Regenzeit liegt im Sommer. Im August fällt am meisten Regen.' },
    { type: 'tf', q: 'Lies das Klimadiagramm. Richtig oder falsch?', items: [['In El Fasher ist es das ganze Jahr über wärmer als 15 °C.', true], ['Im Jahr fallen insgesamt 213 mm Niederschlag.', true], ['Im Winter regnet es viel.', false], ['Der wärmste Monat ist der Juni.', true], ['Die Regenzeit dauert sechs Monate.', false]] },
    { type: 'gap', q: 'Ergänze den Merksatz zum Klima.', text: 'Die Sahelzone liegt im {{tropischen Wechselklima}}. Es ist das ganze Jahr {{heiß|warm}}. Der Sommer ist feucht, der {{Winter}} ist trocken. Die {{Regenzeit}} dauert nur zwei bis drei Monate.', extra: ['Schnee', 'Herbst'] },
    { type: 'sort', lv: 'p', q: 'Norden oder Süden der Sahelzone?', cats: ['Norden', 'Süden'], items: [['etwa 100 mm Regen im Jahr', 0], ['grenzt an die Halbwüste', 0], ['etwa 500 mm Regen im Jahr', 1], ['grenzt an die Trockensavanne', 1]] },
    { type: 'mc', lv: 'p', q: 'Warum ist der Regen im Sahel für die Bauern ein so großes Problem?', o: ['Er ist unzuverlässig: In manchen Jahren gibt es Dürren, in anderen Starkregen.', 'Es regnet jeden Tag ein bisschen.', 'Der Regen ist salzig.', 'Es regnet nur nachts.'], a: 0 }
   ] },
 { id: 'st3', bx: BX['st3'], short: 'Leben mit der Trockenheit', title: 'Leben mit der Trockenheit', sub: 'Vegetation und Lebensweise', tag: 'Station 3 · Niger',
   auftrag: 'Farida zeigt dir die Landschaft um ihr Dorf. Finde heraus, welche Pflanzen hier wachsen und wie die Menschen mit der Trockenheit leben. Schalte in der Grafik zwischen Regenzeit und Trockenzeit um.',
   notiz: `<p>Faridas Dorf liegt im Niger. Rund um das Dorf wächst <b>Trocken- und Dornsavanne</b>: Der Boden ist nur <b>lückenhaft bedeckt</b>, es gibt <b>kniehohes Gras</b>, <b>dürre Sträucher</b> und nur <b>vereinzelt Bäume</b> wie Akazien mit langen Dornen.</p>
   <p>„Bei uns leben zwei Gruppen von Menschen“, erklärt Farida. „Wir sind <b>Ackerbauern</b>. Wir bauen dort Hirse an, wo der Boden gut genug ist. Und dann gibt es die <b>Nomaden</b>. Sie ziehen mit ihren Rindern, Ziegen, Schafen und Kamelen von Weideplatz zu Weideplatz.“ Die Nomaden ziehen <b>dem Regen entgegen</b>: In der Regenzeit wandern sie nach Norden, wo frisches Gras wächst. In der Trockenzeit kehren sie zu den Wasserstellen im Süden zurück. „Früher haben wir mit den Nomaden getauscht“, sagt Farida. „Sie gaben uns Milch und Fleisch, wir ihnen Hirse. Ihre Tiere weideten nach der Ernte auf unseren Feldern und düngten sie.“ Diese Lebensweise war an die Natur <b>angepasst</b>: Die Weiden hatten Zeit, sich zu erholen.</p>`,
   result: `<ul><li><b>Vegetation:</b> Trocken- und Dornsavanne mit lückenhafter Bodenbedeckung, kniehohem Gras, dürren Sträuchern und vereinzelten Bäumen.</li><li><b>Traditionelle Lebensweise:</b> nomadisierende Viehwirtschaft und Ackerbau auf geeigneten Flächen.</li><li>Die Nomaden ziehen in der <b>Regenzeit nach Norden</b> und in der <b>Trockenzeit nach Süden</b>. So konnten sich die Weiden erholen.</li></ul>`,
   figs: [kidFig('farida', 'Mein Dorf im Niger ist in den letzten Jahren immer größer geworden. Komm, ich zeige dir unsere Felder!'), routeFig(2, 'Station 3: Niger.'), picFig('img/dornsavanne.jpg', 'Dornsavanne mit Akazien, Grasbüscheln und Sträuchern', 'Die Dornsavanne: lückenhaftes Gras, dürre Sträucher und vereinzelt Akazien.', 'ki'), wanderFig],
   tasks: [
    { type: 'multi', q: 'Wie sieht die Vegetation in der Sahelzone aus? Es sind mehrere Antworten richtig.', o: [['lückenhafte Bodenbedeckung', 1], ['kniehohes Gras', 1], ['dürre Sträucher', 1], ['vereinzelt Bäume', 1], ['dichter Regenwald', 0], ['große Nadelwälder', 0]] },
    { type: 'sort', q: 'Nomaden oder Ackerbauern? Ordne zu.', cats: ['Nomaden', 'Ackerbauern'], items: [['ziehen mit ihren Herden von Weideplatz zu Weideplatz', 0], ['leben von Milch und Fleisch ihrer Tiere', 0], ['wohnen in Zelten oder Hütten, die man abbauen kann', 0], ['bauen Hirse an', 1], ['wohnen fest in einem Dorf', 1], ['brauchen guten Boden für ihre Felder', 1]] },
    { type: 'mc', q: 'Wohin ziehen die Nomaden in der Regenzeit?', o: ['nach Norden, weil dort jetzt frisches Gras wächst', 'nach Süden in den Regenwald', 'in die großen Städte', 'Sie bleiben das ganze Jahr am selben Ort.'], a: 0 },
    { type: 'order', lv: 'p', q: 'Ein Jahr mit den Nomaden: Bringe die Schritte in die richtige Reihenfolge.', items: ['Die Regenzeit beginnt, im Norden wächst frisches Gras.', 'Die Nomaden ziehen mit ihren Herden nach Norden.', 'Die Trockenzeit beginnt, das Gras vertrocknet.', 'Die Nomaden ziehen zurück zu den Wasserstellen im Süden.', 'Die Tiere weiden auf den abgeernteten Feldern der Bauern.'] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum die traditionelle Lebensweise an die Natur angepasst war.', text: 'Die Nomaden blieben nie lange an einem {{Weideplatz}}. So hatten Gras und Sträucher Zeit, wieder {{nachzuwachsen}}. Nach der Ernte {{düngten}} ihre Tiere die Felder der Bauern. Im Tausch bekamen die Nomaden {{Hirse}}.' }
   ] },
 { id: 'st4', bx: BX['st4'], short: 'Land wird zu Wüste', title: 'Wenn das Land zur Wüste wird', sub: 'Vier Kinder erzählen', tag: 'Station 4 · Nordnigeria',
   auftrag: 'Bei Tabita treffen sich alle vier Kinder. Jedes erzählt, was sich in seiner Heimat verändert hat. Lies alle vier Geschichten und finde heraus: Warum breitet sich die Wüste aus?',
   notizFirst: 1, notizTitel: 'Aus dem Reisetagebuch · Station 4 · Nordnigeria',
   notiz: `<p>Am Abend sitzen wir bei Tabita im Dorf zusammen: Uboro, Abedi, Farida, Tabita und ich. Alle erzählen von derselben Sorge: <b>Die Wüste breitet sich aus.</b> Wo früher Felder und Weiden waren, ist heute oft nur noch Sand. Diesen Vorgang nennt man <b>Desertifikation</b> (englisch „desert“ = Wüste). Daran ist nicht nur die Trockenheit schuld – vor allem <b>die Menschen</b> tragen dazu bei, obwohl sie es nicht wollen.</p>`,
   result: `<ul><li><b>Desertifikation</b> ist die Ausbreitung der Wüste in Gebiete, die früher Savanne waren.</li><li>Ursachen sind vor allem menschliche Eingriffe: <b>Bevölkerungswachstum</b> (Uboro), <b>Überweidung</b> (Abedi), <b>Übernutzung der Felder ohne Brachezeit</b> (Farida) und <b>Abholzung</b> (Tabita).</li><li>Ohne Pflanzen trägt der Wind den fruchtbaren Boden fort.</li><li>Die Menschen haben oft keine Wahl: Felder und Herden sind ihre Lebensgrundlage.</li></ul>`,
   figs: [routeFig(3, 'Station 4: Nordnigeria.'), storyFig],
   tasks: [
    { type: 'match', q: 'Wer erzählt von welcher Ursache?', rows: [['Uboro', 'Bevölkerungswachstum: Dörfer werden größer, neue Dörfer entstehen'], ['Abedi', 'Überweidung: immer größere Viehherden'], ['Farida', 'Übernutzung der Felder: keine Brachezeit mehr'], ['Tabita', 'Abholzung: Bäume für Felder, Hütten und Brennholz']], opts: ['Abholzung: Bäume für Felder, Hütten und Brennholz', 'Bevölkerungswachstum: Dörfer werden größer, neue Dörfer entstehen', 'Überweidung: immer größere Viehherden', 'Übernutzung der Felder: keine Brachezeit mehr'] },
    { type: 'mc', q: 'Was bedeutet „Desertifikation“?', o: ['Die Wüste breitet sich in Gebiete aus, die früher Savanne waren.', 'In der Wüste werden neue Wälder gepflanzt.', 'Ein Sandsturm zieht über die Wüste.', 'Die Nomaden ziehen in die Stadt.'], a: 0 },
    { type: 'tf', q: 'Was erzählen die Kinder? Richtig oder falsch?', items: [['Die Wurzeln der Pflanzen halten den Boden fest.', true], ['Bäume und Sträucher wachsen im Sahel sehr schnell nach.', false], ['Auf einem Brachfeld kann sich der Boden ausruhen.', true], ['Wenn die Pflanzen fehlen, trägt der Wind den fruchtbaren Boden weg.', true], ['Die Menschen zerstören den Boden absichtlich.', false]] },
    { type: 'mc', lv: 'p', q: 'Abedi fragt: „Was bleibt den Menschen hier denn übrig?“ Was meint er damit?', o: ['Die Menschen brauchen Felder und Herden zum Überleben, auch wenn der Boden darunter leidet.', 'Die Menschen wollen die Wüste mit Absicht vergrößern.', 'Es gibt im Sahel keine Tiere mehr.', 'Die Kinder müssen nicht zur Schule gehen.'], a: 0 }
   ] },
 { id: 'st5', short: 'Ein Teufelskreis', title: 'Ein Teufelskreis', sub: 'Ursachen und Folgen der Desertifikation', tag: 'Station 5 · Tschad',
   auftrag: 'Im Tschad siehst du, wie stark die Herden gewachsen sind. Untersuche das Diagramm und baue dann die Wirkungskette: Wie hängen die Ursachen der Desertifikation zusammen?',
   notiz: `<p>Im Tschad fahren wir stundenlang an Herden vorbei: Rinder, Ziegen, Schafe. Ein Viehhirte erzählt: „Eine große Herde ist für uns ein <b>Statussymbol</b> und unsere <b>Versicherung für Notzeiten</b>. Wenn eine Dürre kommt, überleben bei einer großen Herde wenigstens ein paar Tiere.“ Weil die Bevölkerung wächst, brauchen die Menschen außerdem mehr <b>Fleisch</b>, mehr <b>Getreide</b> und mehr <b>Holz</b>.</p>
   <p>So entsteht ein <b>Teufelskreis</b>: Die Pflanzen werden abgefressen oder abgeholzt, der Boden wird nicht mehr festgehalten. <b>Wind und Wasser</b> tragen ihn ab (<b>Bodenerosion</b>). Der Boden trocknet aus und wird steinhart, das Regenwasser kann nicht mehr einsickern, der <b>Grundwasserspiegel sinkt</b>. Es kommt zu <b>Missernten</b> und <b>Viehsterben</b>, die Menschen hungern. Viele <b>wandern in die Städte ab</b>.</p>`,
   result: `<ul><li>Die <b>Bevölkerung wächst</b> – deshalb steigt der Bedarf an Fleisch, Getreide sowie Brenn- und Bauholz.</li><li>Folgen: <b>Überweidung</b>, <b>Übernutzung der Felder</b> ohne Brachezeiten und <b>Abholzung</b>.</li><li>Der Boden wird von <b>Wind und Wasser abgetragen</b>, er laugt aus und trocknet aus.</li><li>Die Wüste breitet sich aus (<b>Desertifikation</b>). Folge: Missernten, Viehsterben, <b>Hungerkatastrophen</b> und Abwanderung in die Städte.</li></ul>`,
   figs: [routeFig(4, 'Station 5: Tschad.'), viehFig],
   tasks: [
    { type: 'tf', q: 'Lies das Diagramm. Richtig oder falsch?', items: [['Von 1969 bis 1989 blieb die Zahl der Tiere ungefähr gleich.', true], ['2019 gab es im Tschad über 100 Millionen Rinder, Ziegen und Schafe.', true], ['Von 1989 bis 2019 hat sich die Zahl der Tiere mehr als verzehnfacht.', true], ['2019 gab es weniger Ziegen als 1999.', false]] },
    { type: 'kette', q: 'Baue die Wirkungskette der Desertifikation. Wähle für jedes Kästchen den passenden Begriff.' },
    { type: 'gap', lv: 'b', q: 'Ergänze den Text zur Desertifikation.', text: 'Weil die Bevölkerung schnell wächst, brauchen die Menschen mehr Nahrung. Die Herden werden vergrößert, das führt zur {{Überweidung}}. Für Felder und als {{Brennholz}} werden Bäume abgeholzt. Ohne Pflanzen trägt der Wind den Boden ab, es kommt zur {{Bodenerosion}}. Die Folgen sind {{Missernten}} und Hunger.', extra: ['Regenwald'] },
    { type: 'gap', lv: 'p', q: 'Ergänze den Lückentext zur Desertifikation.', text: 'Das {{Ausdehnen}} der Wüste geschieht nicht von allein. Besonders menschliche Eingriffe spielen eine große Rolle bei der {{Desertifikation}}. Ein schwerwiegender Auslöser ist das schnelle {{Bevölkerungswachstum}}. Dies führt zu einem erhöhten Bedarf an Getreide, was eine Verkürzung der {{Brachezeiten}} verursacht. So kann sich der Boden nicht mehr erholen und die {{Qualität}} verschlechtert sich. Durch die höhere Anzahl an Menschen steigt auch der Bedarf an {{Fleisch}}. Die Herden werden vergrößert, was zur {{Überweidung}} der kargen Flächen führt. Außerdem werden Bäume für zusätzliche Felder und zur Gewinnung von {{Bau}}- und {{Brennholz}} abgeholzt. Weil die Pflanzen sehr langsam {{nachwachsen}}, können sich die Flächen nicht erholen. Da große Herden bei den Viehzüchtern ein {{Statussymbol}} sind, nimmt die Zahl der Tiere immer mehr zu. All das zerstört die {{Vegetation}}. Der Grundwasserspiegel sinkt, es kommt zur {{Bodenaustrocknung}}, zu Sandanwehungen und {{Bodenerosion}}. Die Folgen: {{Missernten}} und {{Viehsterben}}, die Menschen hungern, es kommt zu {{Mangelernährung}} und Krankheiten. Viele {{wandern}} in die Städte ab. So wird die {{traditionelle}} Lebensweise der Viehzüchter und Ackerbauern zerstört.' }
   ] },
 { id: 'st6', short: 'Hilfe – aber welche?', title: 'Hilfe – aber welche?', sub: 'Kurzfristige und langfristige Hilfe', tag: 'Station 6 · Sudan',
   auftrag: 'Im Sudan sind viele Menschen auf Hilfe angewiesen. Finde heraus, welche Hilfe sofort hilft und welche Hilfe die Ursachen bekämpft.',
   notiz: `<p>Im Sudan ist seit 2023 Krieg. Millionen Menschen mussten fliehen, viele haben nicht genug zu essen. Wir treffen eine Helferin. Sie erzählt: „Wenn Menschen hungern oder krank sind, brauchen sie <b>sofort</b> Hilfe: <b>Lebensmittel, Medikamente, Ärzte, Decken, Kleidung, Zelte</b> und <b>Flüchtlingslager</b>. Das nennen wir <b>kurzfristige Hilfe</b>. Sie rettet Leben – aber sie löst die Probleme nicht. Wenn die Lieferungen aufhören, ist die Not wieder da.“</p>
   <p>„Deshalb brauchen wir auch <b>langfristige Hilfe</b>. Sie bekämpft die <b>Ursachen</b>: Rückkehr zur traditionellen Weidenutzung, <b>weniger Vieh</b>, <b>Aufforstung</b> und Umweltschutz, <b>Familienplanung</b>, die <b>Ausbildung von Fachkräften</b> sowie der Aufbau von <b>Handel und Kleinindustrie</b>.“ Wichtig ist dabei die <b>Hilfe zur Selbsthilfe</b>: Die Lösungen sollen umweltverträglich und billig sein. Die Menschen sollen sie selbst umsetzen können, ohne von anderen Ländern <b>abhängig</b> zu sein.</p>`,
   result: `<ul><li><b>Kurzfristige Hilfe</b> lindert die Not sofort: Lebensmittel, Medikamente, Ärzte, Kleidung, Decken, Zelte, Flüchtlingslager.</li><li><b>Langfristige Hilfe</b> bekämpft die Ursachen: traditionelle Weidenutzung, weniger Vieh, Aufforstung und Umweltschutz, Familienplanung, Ausbildung von Fachkräften, Handel und Kleinindustrie.</li><li>Langfristige Hilfe ist besser, weil sie die <b>Ursachen</b> bekämpft. <b>Hilfe zur Selbsthilfe</b> macht die Menschen unabhängig.</li></ul>`,
   figs: [routeFig(5, 'Station 6: Sudan.')],
   tasks: [
    { type: 'sort', q: 'Kurzfristige oder langfristige Hilfe? Ordne zu.', cats: ['kurzfristige Hilfe', 'langfristige Hilfe'], items: [['Lebensmittellieferungen', 0], ['Medikamente', 0], ['Bekleidung und Decken', 0], ['Zelte', 0], ['Ärzte', 0], ['Aufbau von Flüchtlingslagern', 0], ['Rückkehr zur traditionellen Weidenutzung', 1], ['Verringerung des Viehbestandes', 1], ['Aufforstung und Umweltschutz', 1], ['Familienplanung', 1], ['Ausbildung von Fachkräften', 1], ['Aufbau von Handel und Kleinindustrie', 1]] },
    { type: 'mc', q: 'Warum ist langfristige Hilfe besser als kurzfristige Hilfe?', o: ['Sie bekämpft die Ursachen der Probleme, nicht nur die Not.', 'Sie ist schneller da.', 'Sie kostet nie Geld.', 'Sie besteht nur aus Lebensmitteln.'], a: 0 },
    { type: 'gap', q: 'Was bedeutet „Hilfe zur Selbsthilfe“? Ergänze.', text: 'Bei der Hilfe zur Selbsthilfe sollen die Lösungen {{umweltverträglich}} und billig sein. Die Menschen setzen sie {{selbst}} um. So werden sie nicht {{abhängig}} von der Hilfe anderer Länder.', extra: ['teuer'] },
    { type: 'mc', lv: 'p', q: 'Warum gehört Familienplanung zur langfristigen Hilfe?', o: ['Wenn die Bevölkerung langsamer wächst, brauchen die Menschen weniger Felder, Vieh und Holz.', 'Weil Familien dann mehr Tiere halten können.', 'Weil dann mehr Brennholz gebraucht wird.', 'Weil Kinder nicht zur Schule gehen müssen.'], a: 0, why: 'Das Bevölkerungswachstum steht ganz oben in der Wirkungskette.' }
   ] },
 { id: 'st7', short: 'Ideen gegen die Wüste', title: 'Ideen gegen die Wüste', sub: 'Grüne Mauer, Zaï und Nebelfänger', tag: 'Station 7 · Eritrea',
   auftrag: 'Überall im Sahel kämpfen Menschen mit guten Ideen gegen die Wüste. Lerne drei davon kennen und finde heraus, wie die Zaï-Methode funktioniert.',
   notiz: `<p><b>Die Grüne Mauer:</b> Eine fast <b>8000 km lange</b> „Mauer“ aus Bäumen, Sträuchern und Feldern soll die Sahelzone vor der Wüste schützen. <b>Elf Länder</b> vom Senegal bis Dschibuti machen mit. Die Menschen vor Ort lernen, wie sie die Setzlinge pflanzen und bewässern. Im Schatten der Bäume können die Bauern wieder Pflanzen anbauen. Bis <b>2030</b> sollen <b>100 Millionen Hektar</b> unfruchtbares Land wieder fruchtbar werden.</p>
   <p><b>Zaï:</b> Der Bauer <b>Yacouba Sawadogo</b> aus Burkina Faso hat eine alte Technik wiederentdeckt und verbessert: Er hackt in der Trockenzeit Löcher in den harten Boden und füllt sie mit Dung und Kompost. Darin sammelt sich das Regenwasser. Mit Zaï machte er kahles Land wieder fruchtbar und ließ sogar einen Wald wachsen. Man nannte ihn „<b>den Mann, der die Wüste aufhielt</b>“. 2018 bekam er den Alternativen Nobelpreis. 2023 ist er gestorben, aber viele Bauern arbeiten heute mit seiner Methode.</p>
   <p><b>Nebelfänger:</b> In Eritrea regnet es sehr unregelmäßig, sauberes Wasser ist knapp. In den Bergen gibt es aber oft Nebel. Große senkrechte <b>Netze</b> fangen die winzigen Nebeltröpfchen ein. Sie fließen zusammen, tropfen in eine Rinne und werden in einem Tank gesammelt. 20 Nebelfänger können ein Dorf mit 120 Familien und eine Schule mit Wasser versorgen.</p>`,
   result: `<ul><li><b>Grüne Mauer:</b> fast 8000 km Bäume und Felder quer durch Afrika, 11 Länder, Ziel: bis 2030 100 Millionen Hektar Land wieder fruchtbar machen.</li><li><b>Zaï:</b> Pflanzlöcher mit Kompost sammeln Regenwasser, Termiten lockern den Boden – Hirse und Bäume wachsen wieder.</li><li><b>Nebelfänger:</b> Netze gewinnen Trinkwasser aus Nebel.</li><li>Alle drei sind <b>Hilfe zur Selbsthilfe</b>: einfach, billig und umweltfreundlich.</li></ul>`,
   figs: [routeFig(6, 'Station 7: Eritrea.'), tabsFig([
     { t: 'Grüne Mauer', src: 'img/gruene_mauer.jpg', cr: 'ki', alt: 'Reihen junger Baumsetzlinge in trockenem Land, dahinter Felder', h: 'Die Grüne Mauer', x: 'Fast 8000 km lang, elf Länder. Zwischen den Bäumen entstehen wieder Felder und Gärten.' },
     { t: 'Zaï-Felder', src: 'img/zai.jpg', cr: 'ki', alt: 'Feld mit vielen kleinen, runden Pflanzlöchern im trockenen Boden', h: 'Zaï-Pflanzlöcher', x: 'Viele kleine Löcher im harten Boden sammeln das Regenwasser.' },
     { t: 'Nebelfänger', src: 'img/nebelfaenger.jpg', cr: 'ki', alt: 'Große senkrechte Netze auf einem Berg im Nebel', h: 'Nebelfänger', x: 'In den Netzen bleiben winzige Nebeltröpfchen hängen und tropfen in eine Rinne.' }
   ], 'Drei Ideen gegen die Wüste.'), zaiFig],
   tasks: [
    { type: 'match', q: 'Welche Idee ist gemeint?', rows: [['Eine fast 8000 km lange Reihe aus Bäumen und Feldern quer durch Afrika', 'Grüne Mauer'], ['Löcher im Boden mit Kompost sammeln das Regenwasser.', 'Zaï'], ['Netze gewinnen Trinkwasser aus Nebel.', 'Nebelfänger']], opts: ['Grüne Mauer', 'Nebelfänger', 'Zaï'] },
    { type: 'order', q: 'Wie funktioniert Zaï? Bringe die Schritte in die richtige Reihenfolge.', items: ['In der Trockenzeit werden Löcher in den harten Boden gehackt.', 'Dung oder Kompost kommt in die Löcher.', 'Termiten lockern den Boden auf.', 'In der Regenzeit sammelt sich das Wasser in den Löchern.', 'Hirse wächst, später auch Bäume.'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['An der Grünen Mauer arbeiten elf Länder zusammen.', true], ['Yacouba Sawadogo kam aus Burkina Faso.', true], ['Für Zaï braucht man große, teure Maschinen.', false], ['Nebelfänger holen Wasser aus dem Grundwasser.', false]] },
    { type: 'mc', lv: 'p', q: 'Warum ist Zaï ein gutes Beispiel für Hilfe zur Selbsthilfe?', o: ['Die Bauern brauchen nur eine Hacke, Dung und Kompost und können es selbst machen.', 'Ein anderes Land muss jedes Jahr Geld schicken.', 'Nur Ingenieure können Zaï-Löcher graben.', 'Für Zaï braucht man viel Benzin.'], a: 0 }
   ] },
 { id: 'st8', bx: BX['st8'], short: 'Sahel heute', title: 'Sahel heute', sub: 'Was gibt es Neues? Stand: Dezember 2026', tag: 'Station 8 · Dschibuti',
   auftrag: 'Am Ende der Grünen Mauer schaust du dir die Nachrichten an: Was hat sich im Sahel in den letzten Jahren verändert? Vergleiche, was man früher dachte, mit dem, was man heute weiß.',
   notiz: `<p><b>Der Regen kehrt zurück – aber anders.</b> In den 1970er- und 1980er-Jahren gab es im Sahel schlimme Dürren. Lange dachte man, der Regen würde immer weniger. Seit den 1990er-Jahren regnet es aber <b>wieder mehr</b>. Das Problem: Der Regen fällt oft als <b>heftiger Starkregen</b>. 2024 gab es schwere <b>Überschwemmungen</b> in Niger, Tschad, Nigeria und im Sudan.</p>
   <p><b>Der Tschadsee:</b> 1963 war er etwa 25 000 km² groß. Durch Dürren und weil viel Wasser für die Felder entnommen wurde, schrumpfte er bis zum Ende des 20. Jahrhunderts auf einen kleinen Teil davon. <b>Inzwischen wächst er wieder.</b></p>
   <p><b>Die Grüne Mauer:</b> Das Ziel sind 100 Millionen Hektar bis 2030. Ein Bericht der Vereinten Nationen zeigte, dass <b>2020 erst etwa 4 %</b> geschafft waren. Ein neuer Bericht von 2026 meldet Fortschritte und Millionen neue Arbeitsplätze, aber bis zum Ziel ist es noch sehr weit.</p>
   <p><b>Die Lage 2026:</b> Laut den Vereinten Nationen brauchen im Sahel <b>über 24 Millionen Menschen humanitäre Hilfe</b>. Schuld sind nicht nur Dürren: Heute sind auch <b>Kämpfe bewaffneter Gruppen</b> ein großer Grund. Millionen Menschen sind auf der <b>Flucht</b>, allein in Burkina Faso rund 2 Millionen im eigenen Land. Dazu kommen hohe Lebensmittelpreise und weniger Geld für Hilfe. Und die Bevölkerung wächst weiter: Im Niger leben heute fast <b>29 Millionen Menschen</b>, die Hälfte ist jünger als 16 Jahre. Bis 2050 könnten es fast doppelt so viele sein.</p>`,
   result: `<ul><li>Seit den 1990er-Jahren <b>regnet es wieder mehr</b>, aber oft als <b>Starkregen</b> mit Überschwemmungen (2024).</li><li>Der <b>Tschadsee</b> schrumpfte stark und wächst inzwischen wieder.</li><li>Die <b>Grüne Mauer</b> kommt voran, ist aber noch weit vom Ziel entfernt (2020: etwa 4 %).</li><li>2026 brauchen <b>über 24 Millionen Menschen</b> im Sahel Hilfe. Gründe: Konflikte und Flucht, Klimaschocks, hohe Preise und weniger Hilfsgelder.</li></ul>`,
   figs: [routeFig(7, 'Station 8: Dschibuti – das Ende der Grünen Mauer.'), regenFig, seeFig, ggwFig],
   tasks: [
    { type: 'sort', q: 'Was man früher dachte und was man heute weiß: Ordne zu.', cats: ['gilt so nicht mehr', 'stimmt heute'], items: [['Der Regen im Sahel wird immer weniger.', 0], ['Der Tschadsee wird immer kleiner.', 0], ['Das größte Problem ist nur die Dürre.', 0], ['Seit den 1990er-Jahren regnet es wieder mehr.', 1], ['Der Regen fällt oft als Starkregen.', 1], ['Auch Konflikte und Flucht verursachen Hunger.', 1]] },
    { type: 'mc', q: 'Wie weit war die Grüne Mauer laut UN-Bericht im Jahr 2020?', o: ['erst etwa 4 % des Ziels', 'schon zur Hälfte fertig', 'komplett fertig', 'noch gar nicht begonnen'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['2024 gab es im Sahel schwere Überschwemmungen.', true], ['2026 brauchen im Sahel über 24 Millionen Menschen humanitäre Hilfe.', true], ['Der Tschadsee war um das Jahr 2000 größer als 1963.', false], ['Im Niger ist die Hälfte der Menschen jünger als 16 Jahre.', true]] },
    { type: 'mc', lv: 'p', q: 'Warum ist mehr Regen nicht automatisch eine gute Nachricht?', o: ['Er fällt oft als Starkregen: Der harte Boden kann ihn nicht aufnehmen, es gibt Überschwemmungen.', 'Weil Regen im Sahel giftig ist.', 'Weil dann keine Pflanzen mehr wachsen.', 'Weil Regen den Tschadsee austrocknet.'], a: 0, why: 'Ausgetrocknete, steinharte Böden lassen das Wasser kaum einsickern – erinnere dich an Station 5.' },
    { type: 'gap', lv: 'p', q: 'Fasse zusammen, warum 2026 so viele Menschen im Sahel Hilfe brauchen.', text: 'Viele Menschen sind wegen {{Konflikten|Kämpfen}} auf der {{Flucht}}. Dürren und {{Starkregen|Überschwemmungen}} zerstören Ernten. Die Lebensmittel sind {{teuer}}, und es gibt weniger Geld für Hilfe. Außerdem wächst die {{Bevölkerung}} weiter.' }
   ] },
 { id: 'bonus', short: 'Bonus: Setzling oder Sand?', title: 'Bonus: Setzling oder Sandkorn?', sub: 'Sahel-Wissen für Besserwisser', bonus: 1, tag: 'Bonus',
   auftrag: 'Freiwillige Zusatzstation: Hilf beim Pflanzen der Grünen Mauer! Zu jedem Setzling gibt es eine Aussage. Stimmt sie, wächst ein neuer Baum. Stimmt sie nicht, bleibt nur Sand. Du hast bei jeder Aussage nur einen Versuch. Mit mindestens 24 Setzlingen ist dein Stück Grüne Mauer dicht. Achte auf die 💡 Besserwisser-Fakten!',
   notiz: `<p>Am letzten Abend helfen wir in einer Baumschule der Grünen Mauer. Hunderte kleine Setzlinge stehen in Reihen. Der Gärtner lacht: „Jeder Baum, der wächst, ist ein kleiner Sieg gegen die Wüste. Aber nur, wer die Natur hier wirklich versteht, pflanzt richtig.“</p>`,
   figs: [picFig('img/baumschule.jpg', 'Baumschule mit vielen kleinen Setzlingen in Reihen, dahinter trockene Savanne', 'In Baumschulen werden die Setzlinge für die Grüne Mauer gezogen.', 'ki')],
   tasks: [{ type: 'setzling', q: 'Stimmt die Aussage? Entscheide bei jedem Setzling.' }] },
 { id: 'final', short: 'Sahel-Prüfung', title: 'Sahel-Prüfung', sub: 'Zeig, was du gelernt hast', final: 1, tag: 'Abschluss',
   auftrag: 'Die Reise ist zu Ende. Uboro, Abedi, Farida und Tabita stellen dir die letzten Fragen. Wenn du alle Stationen erforscht und die Prüfung bestanden hast, bekommst du dein Sahel-Diplom.',
   figs: [routeFig(8, 'Geschafft: vom Senegal bis nach Dschibuti.')],
   tasks: [
    { type: 'mc', q: 'Wo liegt die Sahelzone?', o: ['südlich der Sahara, vom Atlantik bis zum Roten Meer', 'nördlich der Sahara am Mittelmeer', 'am Äquator im Regenwald', 'im Süden Afrikas'], a: 0 },
    { type: 'multi', q: 'Welche Merkmale passen zur Sahelzone? Es sind mehrere Antworten richtig.', o: [['tropisches Wechselklima', 1], ['ganzjährig hohe Temperaturen', 1], ['nur 2 bis 3 Monate Regenzeit', 1], ['Dornsavanne mit lückenhafter Bodenbedeckung', 1], ['nomadisierende Viehwirtschaft', 1], ['Regen das ganze Jahr', 0], ['dichter Regenwald', 0]] },
    { type: 'order', q: 'Bringe eine Ursachenkette der Desertifikation in die richtige Reihenfolge.', items: ['Die Bevölkerung wächst.', 'Der Bedarf an Fleisch steigt.', 'Die Herden werden größer.', 'Überweidung: Die Pflanzen werden abgefressen.', 'Wind und Wasser tragen den Boden ab.', 'Die Wüste breitet sich aus.'] },
    { type: 'sort', q: 'Kurzfristige oder langfristige Hilfe?', cats: ['kurzfristig', 'langfristig'], items: [['Lebensmittel', 0], ['Medikamente', 0], ['Zelte', 0], ['Ärzte', 0], ['Aufforstung', 1], ['Familienplanung', 1], ['weniger Vieh', 1], ['Ausbildung von Fachkräften', 1]] },
    { type: 'mc', q: 'Warum sind langfristige Hilfen besser als kurzfristige?', o: ['Sie bekämpfen die Ursachen und machen die Menschen unabhängig.', 'Sie sind immer schneller.', 'Sie bringen sofort Essen.', 'Sie verhindern jeden Regen.'], a: 0 },
    { type: 'match', q: 'Was gehört zusammen?', rows: [['Sahel', 'Ufer'], ['Desertifikation', 'Ausbreitung der Wüste'], ['Überweidung', 'zu viele Tiere auf einer Fläche'], ['Brache', 'Ruhezeit für den Boden'], ['Zaï', 'Pflanzlöcher mit Kompost']], opts: ['Ausbreitung der Wüste', 'Pflanzlöcher mit Kompost', 'Ruhezeit für den Boden', 'Ufer', 'zu viele Tiere auf einer Fläche'] },
    { type: 'gap', lv: 'p', q: 'Erläutere die Ursachen der Desertifikation. Ergänze den Text.', text: 'Weil die {{Bevölkerung}} wächst, werden mehr Nahrung und Holz gebraucht. Die Herden werden größer, es kommt zur {{Überweidung}}. Die Felder bekommen keine {{Brachezeit}} mehr und laugen aus. Bäume und Sträucher werden {{abgeholzt}}. Ohne Pflanzen tragen {{Wind}} und Wasser den Boden ab. So breitet sich die {{Wüste}} aus.' }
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
  b2.onclick = () => { const r = reveal(); fb(card, { ok: false, msg: typeof r === 'string' ? r : card.querySelector('.detimg, canvas, svg') ? 'Hier ist die Lösung. Schau sie dir genau an und probiere es später noch einmal.' : 'Hier ist die Lösung. Lies sie dir gut durch und probiere es später noch einmal.' }); };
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
  match(t, c) {
    c.insertAdjacentHTML('beforeend', `<div class="rows">${t.rows.map(r => `<label class="row"><span class="k txt">${r[0]}</span><select data-a="${r[1]}"><option value="">– wählen –</option>${t.opts.map(o => `<option>${o}</option>`).join('')}</select></label>`).join('')}</div>`);
    selCheck(c);
  },
};
Object.assign(R, R2);
function selCheck(c) {
  const sels = $$('select', c);
  sels.forEach(s => s.onchange = () => s.classList.remove('ok', 'bad'));
  actions(c, () => { let ok = true; sels.forEach(s => { const g = s.value === s.dataset.a; s.classList.toggle('ok', g); s.classList.toggle('bad', !g); ok = ok && g; }); return { ok }; },
    () => sels.forEach(s => { s.value = s.dataset.a; s.classList.remove('bad'); s.classList.add('ok'); }));
}

/* ================= Ansichten ================= */
const app = $('#app');
const NUM = s => s.bonus ? '★' : ST.filter(x => !x.bonus).indexOf(s) + 1;
const STAMP = (big) => `<svg class="stamp ${big ? 'big' : ''}" viewBox="0 0 120 120" aria-label="Erforscht"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="2"/><path id="stp" d="M11,60 a49 49 0 0 1 98 0" fill="none"/><text font-family="Fredoka,Nunito" font-weight="600" font-size="15" fill="currentColor" letter-spacing="1.5"><textPath href="#stp" startOffset="50%" text-anchor="middle">ERFORSCHT</textPath></text><path d="M36,66 l16,16 l32,-32" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const done = s => { const k = stars(s); return k.n > 0 && k.d === k.n; };
const totalStars = () => ST.reduce((a, s) => a + stars(s).k, 0);
function updateNav() {
  const cur = location.hash.slice(1);
  const next = ST.findIndex(s => !done(s));
  $('#chips').innerHTML = ST.map((s, i) => `<a href="#${s.id}" class="${s.id === cur ? 'cur' : ''} ${done(s) ? 'full' : ''}"><b>${NUM(s)}</b>${s.short}</a>`).join('');
  $$('.lv button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === LV));
  const curA = $('#chips a.cur'), ch = $('#chips'); if (curA) ch.scrollLeft = curA.offsetLeft - ch.offsetLeft - (ch.clientWidth - curA.offsetWidth) / 2;
  const hs = $('#herostars'); if (hs) hs.textContent = `${totalStars()} von ${ST.length * 3} Sternen`;
  const sk = $('#skstars'); if (sk) { const s = ST.find(x => x.id === cur); if (s) { const k = stars(s); sk.innerHTML = [1, 2, 3].map(n => STAR(n <= k.k)).join('') + ` <span class="hint">${k.d} von ${k.n} Aufgaben</span>`; showResult(s); } }
}
function showResult(s) {
  const box = $('#result'); if (!box) return;
  if (!s.result && !s.final) { box.className = 'result'; box.innerHTML = done(s) ? `<div class="rtext"><h3>Erforscht!</h3><p>Du hast diese Bonusstation geschafft.</p></div>${STAMP(true)}` : ''; return; }
  if (!done(s)) { box.className = 'result locked'; box.innerHTML = `<div><b>Das hast du herausgefunden</b><span>Löse alle Aufgaben dieser Station – dann erscheint hier dein Ergebnis mit dem Stempel „Erforscht“.</span></div>`; return; }
  if (s.final) {
    const miss = ST.filter(x => !x.final && !x.bonus && !done(x)).map(x => NUM(x));
    if (miss.length) { box.className = 'result locked'; box.innerHTML = `<div><b>Fast geschafft!</b><span>Du hast die Prüfung bestanden. Für dein Sahel-Diplom fehlt dir noch der Stempel „Erforscht“ bei Station ${miss.join(', ')}.</span></div>`; return; }
    box.className = 'result open'; window.lwFertig&&lwFertig(); box.innerHTML = `<div class="finwrap">${diplomHTML()}</div>`; bindDiplom(); return;
  }
  box.className = 'result open'; box.innerHTML = `<div class="rtext"><h3>Das hast du herausgefunden</h3>${s.result}</div>${STAMP(true)}`;
}
function diplomHTML() {
  let name = store.get('name', '');
  const d = new Date(), dat = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  return `<div class="belohn"><img src="img/belohnung.jpg" alt="Grüne Mauer aus jungen Bäumen im Abendlicht" onerror="this.parentNode.classList.add('noimg')"><div class="bl"><span>Geschafft!</span><small>Du bist die ganze Grüne Mauer entlanggereist.</small></div>${[12, 30, 52, 70, 88].map((x, i) => `<i class="lat" style="left:${x}%;animation-delay:${i * .7}s"></i>`).join('')}</div><div class="diplom"><div class="dframe"><p class="dsmall">Klasse 7 · Geografie</p><h3>Sahel-Diplom</h3><p>Hiermit wird bestätigt, dass</p>
  <input id="dname" class="dname" placeholder="Schreibe hier deinen Namen" value="${String(name).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}" aria-label="Dein Name">
  <p>die <b>Sahelzone</b> vom Senegal bis Dschibuti bereist und erforscht hat, warum sich die <b>Wüste</b> ausbreitet und was man dagegen tun kann.</p>
  <div class="dstamps">${ST.filter(s => !s.final).map(s => `<span class="${done(s) ? 'on' : ''} ${s.bonus ? 'bn' : ''}" title="${s.short}">${NUM(s)}</span>`).join('')}</div>
  <p class="dsmall">${totalStars()} von ${ST.length * 3} Sternen · ${dat}</p>${STAMP(true)}</div>
  <div class="acts"><button class="btn" id="dprint">Diplom drucken</button></div></div>`;
}
function bindDiplom() {
  const n = $('#dname'); if (n) n.oninput = () => store.set('name', n.value);
  const p = $('#dprint'); if (p) p.onclick = () => { try { window.print(); } catch (e) { } };
}
function startView() {
  $('#hero').hidden = false;
  const next = ST.findIndex(s => !done(s) && !s.bonus);
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Deine Reise durch den Sahel</h2><p>Du reist als Forscherin oder Forscher entlang der <b>Grünen Mauer</b> quer durch die <b>Sahelzone</b> – vom Senegal bis nach Dschibuti. In vier Ländern zeigen dir <b>Uboro, Abedi, Farida und Tabita</b> ihr Zuhause. Mit jeder erforschten Station wächst auf der Karte ein Stück <b>Grüne Mauer</b>. An jeder Station bekommst du einen <b>Forscherauftrag</b>: Du untersuchst Karten, Fotos und Grafiken und liest im Reisetagebuch. Wenn du alle Aufgaben einer Station gelöst hast, bekommst du den Stempel <b>„Erforscht“</b> – und am Ende dein <b>Sahel-Diplom</b>. Die Bonusstationen mit dem Stern sind freiwillig.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
  <div class="card"><h2 style="font-size:26px">Wähle dein Niveau</h2><div class="lvpick"><button data-lv="basis"><strong>Basis</strong><span>mit Wortspeicher und Hilfen</span></button><button data-lv="plus"><strong>Plus</strong><span>selbst schreiben, mehr Aufgaben</span></button></div><p class="hint" style="margin-bottom:0">Du kannst das Niveau oben jederzeit wechseln.</p></div></div>
  <div class="path">${ST.map((s, i) => { const k = stars(s), st = done(s) ? 'full' : i === next ? 'next' : ''; return `<a class="stop ${st} ${s.final ? 'final' : ''} ${s.bonus ? 'bonus' : ''}" href="#${s.id}"><span class="nr">${NUM(s)}</span><span><small>${s.sub}</small><span class="t">${s.title}</span><span style="display:flex;gap:2px;margin-top:3px">${[1, 2, 3].map(n => STAR(n <= k.k)).join('')}</span></span>${done(s) ? STAMP(false) : ''}</a>`; }).join('')}</div>`;
  $$('.lvpick button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.lv === LV); b.onclick = () => setLV(b.dataset.lv); });
}
function stationView(s) {
  $('#hero').hidden = true;
  const i = ST.indexOf(s);
  app.innerHTML = `<div class="shead"><h2>${s.title}</h2><span class="badge">${s.sub}</span><span id="skstars" style="display:flex;align-items:center;gap:2px"></span></div>
  <div class="auftrag"><b>Forscherauftrag</b><p>${s.auftrag}</p></div>
  ${s.notiz && s.notizFirst ? `<div class="notiz"><b>${s.notizTitel || 'Aus dem Reisetagebuch'}</b>${s.notiz}</div>` : ''}
  ${s.figs.map((_, k) => `<div class="fig" id="fig${k}"><div class="fi"></div><p class="cap"></p></div>`).join('')}
  ${s.notiz && !s.notizFirst ? `<div class="notiz"><b>Aus dem Reisetagebuch · ${s.tag}</b>${s.notiz}</div>` : ''}
  ${s.bx || ''}
  <div id="tasks"></div>
  <div id="result"></div>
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
  if (s && window.QX7) QX7(app);
  updateNav();
}
$$('.lv button').forEach(b => b.onclick = () => setLV(b.dataset.lv));
$('#homeBtn').onclick = () => { location.hash = 'start'; };
window.addEventListener('hashchange', route);
route();
}
