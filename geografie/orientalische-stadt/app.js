{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('ors_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ors_' + k, JSON.stringify(v)); } catch (e) {} }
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


/* ================= Hilfen für Grafiken ================= */
const LB2 = `<style>.lb{font-family:Nunito,sans-serif;font-weight:800;fill:#2a2118;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}.hit{cursor:pointer}.hit:hover{filter:brightness(1.08)}</style>`;
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function infoBox(root, INFO, first) {
  const box = document.createElement('div'); box.className = 'infobox'; root.appendChild(box);
  const show = k => { const x = INFO[k]; if (!x) return; box.innerHTML = `<b>${x[0]}</b><span>${x[1]}</span>`; $$('[data-part]', root).forEach(e => e.classList.toggle('sel', e.dataset.part === k)); };
  root.addEventListener('click', e => { const p = e.target.closest('[data-part]'); if (p) show(p.dataset.part); });
  box.innerHTML = `<span class="hint">${first}</span>`;
  return show;
}

/* ================= Karte des Orients ================= */
function mapOrient(o = {}) {
  const M = window.ORMAP;
  const col = c => c.c === 'o' ? '#e2a043' : c.c === 'de' ? '#2f8f86' : '#f1e8d6';
  const paths = M.c.map(c => `<path data-i="${c.i}" data-n="${c.n || ''}" d="${c.d}" fill="${o.plain ? '#f1e8d6' : col(c)}" stroke="#8a7656" stroke-width=".7" stroke-linejoin="round" class="${o.pick ? 'hit' : ''}"/>`).join('');
  const dot = (x, y, t, a) => `<circle cx="${x}" cy="${y}" r="6" fill="#c0392b" stroke="#fff" stroke-width="2"/>${t ? `<text x="${x + (a === 'end' ? -10 : 10)}" y="${y + 5}" text-anchor="${a || 'start'}" class="lb" font-size="16">${t}</text>` : ''}`;
  return `<svg viewBox="0 0 ${M.w} ${M.h}" role="img" aria-label="Karte: Europa, Nordafrika und Vorderasien">${LB2}
  <rect width="${M.w}" height="${M.h}" fill="#bfe1f2"/>${paths}
  ${o.plain ? '' : dot(254.4, 70.2, 'Deutschland', 'start') + dot(461.6, 244.9, 'Damaskus', 'end')}
  ${o.labels ? `<text x="470" y="430" class="lb" font-size="22" fill="#8a4b10">Orient</text>` : ''}
  <g class="sunlayer"></g></svg>`;
}
function sunScene(m, t) {
  // m: 'auf' (Deutschland, Blick nach Osten) oder 'unter' (Damaskus, Blick nach Westen); t: 0..1 Fortschritt
  const auf = m === 'auf', W = 700, H = 230, hz = 170;
  const sy = auf ? hz + 30 - t * 110 : hz - 80 + t * 110;
  const k = auf ? t : 1 - t; // Helligkeit
  const mix = (a, b, f) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - f) + parseInt(b.substr(i + 1, 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const top = mix('#1b2550', '#6fb3e8', k), low = mix('#e8743b', '#f7c98a', k);
  let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${auf ? 'Sonnenaufgang im Osten' : 'Sonnenuntergang im Westen'}">${LB2}<defs><linearGradient id="sky${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient><clipPath id="cl${m}"><rect width="${W}" height="${hz}"/></clipPath></defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#sky${m})"/>
  <g clip-path="url(#cl${m})"><circle cx="350" cy="${sy}" r="60" fill="#ffd23f" opacity=".3"/><circle cx="350" cy="${sy}" r="36" fill="#ffc21a" stroke="#f08a00" stroke-width="3"/></g>`;
  if (auf) g += `<path d="M0,${hz} q60,-22 130,-8 q70,-30 150,-6 q90,-20 170,0 q80,-24 250,-4 V${H} H0z" fill="#3e6b3a"/>` + [60, 120, 560, 630].map(x => `<path d="M${x},${hz + 6} l14,-40 l14,40z" fill="#2a4d28"/>`).join('') + `<path d="M190,${hz} v-26 l18,-16 l18,16 v26z M470,${hz} v-22 l14,-14 l14,14 v22z" fill="#6b4a32"/>`;
  else g += `<path d="M0,${hz} H${W} V${H} H0z" fill="#8a6a45"/><path d="M80,${hz} v-34 h70 v34z M90,${hz - 34} a25 25 0 0 1 50 0z M500,${hz} v-30 h60 v30z M508,${hz - 30} a22 22 0 0 1 44 0z" fill="#5b4330"/><rect x="190" y="${hz - 80}" width="10" height="80" fill="#5b4330"/><path d="M186,${hz - 80} l9,-14 l9,14z" fill="#5b4330"/><rect x="600" y="${hz - 64}" width="9" height="64" fill="#5b4330"/>`;
  g += `<rect x="0" y="${hz}" width="${W}" height="${H - hz}" fill="#000" opacity=".12"/>
  <g transform="translate(${auf ? 210 : 490},${H - 2})"><circle cy="-62" r="13" fill="#2a2118"/><path d="M-18,0 q0,-44 18,-46 q18,2 18,46z" fill="#2a2118"/></g>
  <g transform="translate(${W - 150},${hz + 30})"><rect x="-24" y="-20" width="172" height="34" rx="8" fill="#fff" opacity=".92"/><text x="62" y="3" text-anchor="middle" font-family="Fredoka,Nunito" font-weight="600" font-size="19" fill="#8a4b10">Blick nach ${auf ? 'Osten' : 'Westen'}</text></g>
  <text x="18" y="30" font-family="Fredoka,Nunito" font-weight="600" font-size="20" fill="#fff">${auf ? 'Morgens in Deutschland' : 'Abends in Damaskus'}</text></svg>`;
  return g;
}
function orientFig(root) {
  root.innerHTML = `<div class="ctrl"><button id="sunbtn">Morgens in Deutschland: Wo geht die Sonne auf?</button><button id="eveb">Abends in Damaskus: Wo geht die Sonne unter?</button></div><div id="sscene" style="margin-bottom:10px"></div><div id="om">${mapOrient({ pick: 1 })}</div><div class="legend"><span><i style="background:#e2a043"></i>Länder des Orients (vereinfacht)</span><span><i style="background:#2f8f86"></i>Deutschland</span><span class="hint">Tippe auf ein Land, um seinen Namen zu sehen.</span></div>`;
  const svg = $('#om svg', root), lay = $('.sunlayer', svg), sc = $('#sscene', root);
  let tip = null;
  svg.addEventListener('click', e => {
    const p = e.target.closest('path[data-n]'); if (!p) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse());
    if (tip) tip.remove();
    tip = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    tip.setAttribute('x', q.x); tip.setAttribute('y', q.y - 8); tip.setAttribute('text-anchor', 'middle'); tip.setAttribute('class', 'lb'); tip.setAttribute('font-size', '17');
    tip.textContent = p.dataset.n; svg.appendChild(tip);
  });
  let cur = null, t = 0;
  ANIMS.push(dt => { if (!cur || t >= 1) return; t = Math.min(1, t + dt * 0.35); sc.innerHTML = sunScene(cur, t); });
  const arrow = (from, to, col, txt, anchor) => `<defs><marker id="oa${col.slice(1)}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="${col}"/></marker></defs><line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" stroke="${col}" stroke-width="6" stroke-linecap="round" marker-end="url(#oa${col.slice(1)})"/><text x="${to[0] + (anchor === 'end' ? -14 : 0)}" y="${to[1] + 34}" text-anchor="${anchor}" class="lb" font-size="18">${txt}</text>`;
  const run = (m, txt) => {
    cur = m; t = 0; sc.innerHTML = sunScene(m, 0);
    $$('.ctrl button', root).forEach(b => b.setAttribute('aria-pressed', (b.id === 'sunbtn') === (m === 'auf')));
    lay.innerHTML = m === 'auf' ? arrow([272, 76], [650, 118], '#f08a00', 'Osten: hier geht die Sonne auf', 'end') : arrow([450, 242], [80, 150], '#c0392b', 'Westen: hier geht die Sonne unter', 'start');
    $('.cap', root.parentNode).textContent = txt;
  };
  $('#sunbtn', root).onclick = () => run('auf', 'Wer in Deutschland morgens nach Osten schaut, sieht die Sonne aufgehen. In dieser Richtung liegt der Orient. Deshalb heißt er auch „Morgenland“ (lateinisch oriens = aufgehende Sonne).');
  $('#eveb', root).onclick = () => run('unter', 'Wer in Damaskus abends nach Westen schaut, sieht die Sonne untergehen. In dieser Richtung liegt Europa. Deshalb nennt man Europa auch „Abendland“.');
  return 'Drücke einen der Knöpfe.';
}

/* ================= Stadtmodell (traditionell) ================= */
const CITY_INFO = {
  moschee: ['Hauptmoschee', 'Sie liegt im Mittelpunkt der Altstadt. Hier treffen sich die Gläubigen zum Gebet – vor allem zum Freitagsgebet.'],
  bazar: ['Bazar (Suq)', 'Rund um die Hauptmoschee liegt der Bazar mit vielen kleinen Läden und Werkstätten. Er ist das Zentrum von Handel und Handwerk und der Treffpunkt der Stadt.'],
  wohn: ['Wohnviertel', 'Zwischen Bazar und Stadtmauer liegen die Wohnviertel. Früher lebten die Menschen hier nach Religion und Herkunft getrennt, zum Beispiel im muslimischen, christlichen oder jüdischen Viertel.'],
  gasse: ['Sackgassen', 'Von den Hauptgassen zweigen enge, verwinkelte Sackgassen ab. Fremde kamen kaum hinein. Das bot Schutz vor Feinden, Privatsphäre – und Schatten gegen die Hitze.'],
  haupt: ['Hauptgassen', 'Die Hauptgassen führen von den Stadttoren direkt zum Bazar. Über sie kamen Händler und Waren in die Stadt.'],
  sub: ['Subzentrum', 'Jedes Wohnviertel hat sein eigenes kleines Zentrum mit Moschee, kleinem Bazar, Bäckerei und öffentlichem Bad (Hammam).'],
  mauer: ['Stadtmauer mit Toren', 'Eine Mauer mit Toren umschloss die Altstadt und schützte sie vor Feinden. Nachts wurden die Tore geschlossen.'],
  zitadelle: ['Zitadelle', 'Die Zitadelle ist eine Festung an der Stadtmauer. Hier saßen früher der Herrscher und seine Soldaten.'],
  friedm: ['Muslimischer Friedhof', 'Die Friedhöfe liegen außerhalb der Stadtmauer vor den Toren – getrennt nach Religion.'],
  friedc: ['Christlicher Friedhof', 'Auch die Christen hatten eigene Friedhöfe vor der Stadtmauer.'],
  markt: ['Ländliche Märkte', 'Vor den Toren lagen Märkte für die Bauern aus dem Umland. Hier wurden Tiere, Getreide, Obst und Gemüse gehandelt.']
};
const CITY_COL = { moschee: '#1f5f8b', bazar: '#f2c14e', wohn: '#e6cb9c', sub: '#8e3b8f', mauer: '#6b4a2b', zitadelle: '#5a4a6e', friedm: '#4f9a6a', friedc: '#a9cf6b', markt: '#8a5a2b' };
function citySVG(o = {}) {
  const C = 300, rnd = rng(7);
  const P = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)];
  const lanes = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2];
  const near = (a, list, d) => list.some(b => Math.abs(((a - b + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) < d);
  let s = `<svg viewBox="0 0 600 600" role="img" aria-label="Modell der traditionellen orientalischen Stadt">${LB2}<rect width="600" height="600" fill="#efdcb3"/>`;
  // Gärten/Oase im Umland
  for (let i = 0; i < 70; i++) { const a = rnd() * 6.283, r = 250 + rnd() * 80; const [x, y] = P(r, a); if (x > 20 && x < 580 && y > 20 && y < 580) s += `<circle cx="${x}" cy="${y}" r="${4 + rnd() * 4}" fill="#9bb86a" opacity=".8"/>`; }
  // Friedhöfe & Märkte
  s += `<g class="hit" data-part="friedm"><rect x="255" y="12" width="90" height="44" rx="10" fill="${CITY_COL.friedm}"/>${[...Array(10)].map((_, i) => `<rect x="${266 + (i % 5) * 15}" y="${20 + Math.floor(i / 5) * 16}" width="6" height="10" rx="3" fill="#e9efe6"/>`).join('')}</g>`;
  s += `<g class="hit" data-part="friedm"><rect x="255" y="544" width="90" height="44" rx="10" fill="${CITY_COL.friedm}"/>${[...Array(10)].map((_, i) => `<rect x="${266 + (i % 5) * 15}" y="${552 + Math.floor(i / 5) * 16}" width="6" height="10" rx="3" fill="#e9efe6"/>`).join('')}</g>`;
  s += `<g class="hit" data-part="friedc"><rect x="545" y="250" width="44" height="100" rx="10" fill="${CITY_COL.friedc}"/>${[...Array(6)].map((_, i) => `<path d="M${557 + (i % 2) * 18},${264 + Math.floor(i / 2) * 26} v14 M${552 + (i % 2) * 18},${269 + Math.floor(i / 2) * 26} h10" stroke="#fff" stroke-width="3"/>`).join('')}</g>`;
  s += `<g class="hit" data-part="markt">${[[500, 470], [530, 500], [495, 515], [470, 545], [525, 545]].map(([x, y]) => `<path d="M${x - 14},${y + 10} L${x},${y - 12} L${x + 14},${y + 10}Z" fill="${CITY_COL.markt}"/><path d="M${x - 14},${y + 10} L${x},${y - 12} L${x},${y + 10}Z" fill="#a8743f"/>`).join('')}</g>`;
  // Wohnviertel
  s += `<g class="hit" data-part="wohn"><circle cx="${C}" cy="${C}" r="226" fill="${CITY_COL.wohn}"/>`;
  for (let i = 0; i < 420; i++) {
    const a = rnd() * 6.283, r = 102 + rnd() * 116;
    if (near(a, lanes, 16 / r) || near(a, lanes.map(x => x + Math.PI / 4), 6 / r)) continue;
    const [x, y] = P(r, a), w = 9 + rnd() * 5;
    s += `<rect x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" fill="#d5ad74" stroke="#b88b53" stroke-width=".8" transform="rotate(${a * 57.3} ${x} ${y})"/><rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="#f4e6c6" transform="rotate(${a * 57.3} ${x} ${y})"/>`;
  }
  // Viertelgrenzen
  lanes.map(x => x + Math.PI / 4).forEach(a => { const [x1, y1] = P(98, a), [x2, y2] = P(226, a); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a7834f" stroke-width="3" stroke-dasharray="2 5"/>`; });
  s += `</g>`;
  // Sackgassen
  s += `<g class="hit" data-part="gasse" fill="none" stroke="#fbf0d8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">`;
  lanes.forEach((a, k) => [-1, 1].forEach(sd => { const pts = [P(150, a), P(150, a + sd * 0.18), P(175, a + sd * 0.22), P(172, a + sd * 0.32)]; const pts2 = [P(205, a), P(205, a + sd * 0.12), P(190, a + sd * 0.2)]; s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}"/><polyline points="${pts2.map(p => p.join(',')).join(' ')}"/>`; }));
  s += `</g>`;
  // Hauptgassen
  s += `<g class="hit" data-part="haupt">${lanes.map(a => { const [x1, y1] = P(96, a), [x2, y2] = P(232, a); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fbf0d8" stroke-width="10" stroke-linecap="round"/>`; }).join('')}</g>`;
  // Subzentren
  s += `<g class="hit" data-part="sub">${lanes.map(x => x + Math.PI / 4).map(a => { const [x, y] = P(160, a); return `<circle cx="${x}" cy="${y}" r="12" fill="#fff" opacity=".7"/><path d="M${x - 8},${y + 6} v-5 a8 8 0 0 1 16 0 v5z" fill="${CITY_COL.sub}"/><rect x="${x + 9}" y="${y - 12}" width="3" height="18" fill="${CITY_COL.sub}"/>`; }).join('')}</g>`;
  // Bazar
  s += `<g class="hit" data-part="bazar"><circle cx="${C}" cy="${C}" r="96" fill="${CITY_COL.bazar}"/>`;
  for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; if (near(a, lanes, 0.09)) continue; const [x1, y1] = P(58, a), [x2, y2] = P(92, a); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d99b2b" stroke-width="2"/>`; }
  for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * 6.283; const [x, y] = P(76, a); s += `<circle cx="${x}" cy="${y}" r="3.5" fill="${['#c0392b', '#2e86c1', '#27ae60', '#8e44ad'][i % 4]}"/>`; }
  s += `</g>`;
  // Hauptmoschee
  s += `<g class="hit" data-part="moschee"><circle cx="${C}" cy="${C}" r="52" fill="#f7ecd2"/><rect x="${C - 34}" y="${C - 24}" width="68" height="48" rx="3" fill="${CITY_COL.moschee}"/><rect x="${C - 26}" y="${C - 4}" width="52" height="22" fill="#cfe3ef"/><circle cx="${C}" cy="${C - 13}" r="9" fill="#7fb3d5"/><rect x="${C + 24}" y="${C - 38}" width="6" height="24" fill="${CITY_COL.moschee}"/><circle cx="${C - 0}" cy="${C + 7}" r="4" fill="#5dade2"/></g>`;
  // Stadtmauer, Türme, Tore
  s += `<g class="hit" data-part="mauer"><circle cx="${C}" cy="${C}" r="230" fill="none" stroke="${CITY_COL.mauer}" stroke-width="10"/>`;
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; if (near(a, lanes, .1)) continue; const [x, y] = P(230, a); s += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="${CITY_COL.mauer}" transform="rotate(${a * 57.3} ${x} ${y})"/>`; }
  lanes.forEach(a => { const [x, y] = P(230, a); s += `<rect x="${x - 14}" y="${y - 12}" width="28" height="24" rx="4" fill="#3d2a18" transform="rotate(${a * 57.3} ${x} ${y})"/><rect x="${x - 6}" y="${y - 7}" width="12" height="14" rx="6" fill="#fbf0d8" transform="rotate(${a * 57.3 + 90} ${x} ${y})"/>`; });
  s += `</g>`;
  // Zitadelle
  s += `<g class="hit" data-part="zitadelle"><path d="M58,236 h46 v-10 h12 v10 h12 v128 h-12 v10 h-12 v-10 h-46z" fill="${CITY_COL.zitadelle}"/>${[0, 1, 2].map(i => `<rect x="${66 + i * 16}" y="${262 + i * 22}" width="10" height="10" fill="#8f7fa8"/>`).join('')}</g>`;
  if (o.marks) {
    const P2 = { moschee: [300, 300], bazar: [300, 220], wohn: [370, 370], gasse: P(172, 0.32), haupt: P(130, Math.PI / 2), sub: P(160, Math.PI / 4 * 7), mauer: P(230, Math.PI / 4 * 5), zitadelle: [86, 300], friedm: [300, 34], friedc: [567, 300], markt: [510, 505] };
    o.marks.forEach(m => { const p = P2[m[2]]; s += MARK(p[0], p[1], m[0]); });
  }
  if (o.dim) s += `<rect width="600" height="600" fill="#fff" opacity="0"/>`;
  return s + '</svg>';
}
function cityFig(root) {
  root.innerHTML = `<div class="split"><div id="cm">${citySVG()}</div><div id="ci"></div></div>`;
  $('#ci', root).innerHTML = `<div class="legend" style="display:grid;gap:6px">${[['moschee', 'Hauptmoschee'], ['bazar', 'Bazar (Suq)'], ['wohn', 'Wohnviertel'], ['sub', 'Subzentrum'], ['mauer', 'Stadtmauer mit Toren'], ['zitadelle', 'Zitadelle'], ['friedm', 'Muslimischer Friedhof'], ['friedc', 'Christlicher Friedhof'], ['markt', 'Ländliche Märkte']].map(([k, n]) => `<button class="lgb" data-part="${k}"><i style="background:${CITY_COL[k]}"></i>${n}</button>`).join('')}</div>`;
  infoBox($('#ci', root), CITY_INFO, 'Tippe auf einen Teil der Stadt oder der Legende – hier erfährst du, was er bedeutet.');
  $('#cm', root).addEventListener('click', e => { const p = e.target.closest('[data-part]'); if (p) { const b = $(`#ci [data-part="${p.dataset.part}"]`, root); (b || $('#ci', root)).dispatchEvent(new MouseEvent('click', { bubbles: true })); if (!b) { const x = CITY_INFO[p.dataset.part]; $('#ci .infobox', root).innerHTML = `<b>${x[0]}</b><span>${x[1]}</span>`; } } });
  return '';
}

/* ================= Bazar ================= */
function bazarSVG() {
  const C = 250;
  let s = `<svg viewBox="0 0 500 500" role="img" aria-label="Zonen im Bazar">${LB2}<rect width="500" height="500" fill="#efdcb3"/>`;
  s += `<circle cx="${C}" cy="${C}" r="230" fill="#e6cb9c"/><circle cx="${C}" cy="${C}" r="230" fill="none" stroke="#6b4a2b" stroke-width="8"/>`;
  s += `<circle cx="${C}" cy="${C}" r="200" fill="#e9b96a"/><circle cx="${C}" cy="${C}" r="140" fill="#f2c14e"/><circle cx="${C}" cy="${C}" r="85" fill="#f8dc8a"/>`;
  s += `<rect x="${C - 30}" y="${C - 22}" width="60" height="44" rx="3" fill="#1f5f8b"/><circle cx="${C}" cy="${C - 6}" r="9" fill="#7fb3d5"/><rect x="${C + 22}" y="${C - 36}" width="6" height="22" fill="#1f5f8b"/>`;
  s += `<rect x="${C - 16}" y="12" width="32" height="26" rx="4" fill="#3d2a18"/>` + T(C, 62, 'Stadttor', { fs: 15 });
  s += T(C, C + 52, '1  nahe der Moschee', { fs: 15 }) + T(C, C + 115, '2  dazwischen', { fs: 15 }) + T(C, C + 175, '3  am Rand, nahe den Toren', { fs: 15 });
  return s + '</svg>';
}
function bazarFig(root) {
  root.innerHTML = `<div class="split"><div style="max-width:440px;margin:auto">${bazarSVG()}</div><div><p><b>So ist ein Bazar geordnet:</b></p><ul><li>Jede Ware hat ihre eigene Gasse: die Gasse der Goldschmiede, die Gasse der Gewürzhändler, die Gasse der Kupferschmiede …</li><li><b>Nahe der Moschee:</b> wertvolle und saubere Waren, die nicht stinken und keinen Lärm machen.</li><li><b>Am Rand, nahe den Toren:</b> laute, schmutzige und stinkende Werkstätten – und Waren, die vom Land in die Stadt kommen.</li></ul><p class="hint">Bazar, Suq und Souk bedeuten dasselbe: Markt. Händler von weit her übernachteten mit ihren Waren in einer Karawanserei, einer großen Herberge mit Innenhof.</p></div></div>`;
  return '';
}

/* ================= Moschee ================= */
const MOS_INFO = {
  minarett: ['Minarett', 'Vom Minarett ruft der Muezzin fünfmal am Tag die Gläubigen zum Gebet – heute oft über Lautsprecher.'],
  kuppel: ['Kuppel', 'Die große Kuppel überspannt den Gebetssaal.'],
  saal: ['Gebetssaal', 'Hier beten die Gläubigen auf Teppichen, alle in Richtung Mekka. Eine Nische in der Wand, der Mihrab, zeigt die Richtung an.'],
  hof: ['Innenhof', 'Der große Innenhof ist ein Ort der Ruhe und Begegnung. Säulengänge (Arkaden) umgeben ihn und spenden Schatten.'],
  brunnen: ['Brunnen', 'Vor dem Gebet waschen sich die Gläubigen am Brunnen Hände, Gesicht und Füße (rituelle Waschung).'],
  tor: ['Eingangstor', 'Vor dem Betreten der Moschee zieht man die Schuhe aus.']
};
function mosqueSVG(o = {}) {
  let s = `<svg viewBox="0 0 900 460" role="img" aria-label="Moschee">${LB2}<defs><linearGradient id="msk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc8f2"/><stop offset="1" stop-color="#e8f4fb"/></linearGradient></defs><rect width="900" height="460" fill="url(#msk)"/>`;
  s += `<rect y="380" width="900" height="80" fill="#e3cfa6"/>`;
  // Gebetssaal + Kuppel
  s += `<g class="hit" data-part="saal"><rect x="520" y="230" width="330" height="150" fill="#d9c3a0" stroke="#a88a5c" stroke-width="2"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${545 + i * 60},380 v-70 a20 20 0 0 1 40 0 v70z" fill="#6f5a3e"/>`).join('')}<rect x="520" y="222" width="330" height="10" fill="#b99c6c"/></g>`;
  s += `<g class="hit" data-part="kuppel"><path d="M610,232 a75 75 0 0 1 150 0z" fill="#3f8fb0"/><path d="M630,232 a55 60 0 0 1 60 -62 a75 75 0 0 0 -60 62z" fill="#68b0cc"/><rect x="682" y="140" width="6" height="22" fill="#d4a017"/><circle cx="685" cy="138" r="6" fill="#d4a017"/></g>`;
  // Innenhof mit Arkaden
  s += `<g class="hit" data-part="hof"><rect x="150" y="300" width="370" height="80" fill="#f4ead8"/><rect x="150" y="250" width="370" height="50" fill="#e8d6b4"/>${[...Array(9)].map((_, i) => `<path d="M${158 + i * 40},300 v-30 a16 16 0 0 1 32 0 v30z" fill="#9c7e52"/>`).join('')}<path d="M150,380 L130,440 H540 L520,380Z" fill="#efe2c8"/>${[0, 1, 2, 3].map(i => `<line x1="${200 + i * 90}" y1="390" x2="${190 + i * 95}" y2="440" stroke="#d8c39c" stroke-width="2"/>`).join('')}</g>`;
  // Brunnen
  s += `<g class="hit" data-part="brunnen"><rect x="300" y="360" width="70" height="40" fill="#cdb48a" stroke="#9c7e52" stroke-width="2"/><path d="M296,360 h78 l-8,-14 h-62z" fill="#3f8fb0"/><path d="M314,346 a21 16 0 0 1 42 0z" fill="#68b0cc"/><ellipse cx="335" cy="412" rx="46" ry="8" fill="#7fc4e0"/>${[0, 1, 2].map(i => `<rect x="${312 + i * 18}" y="372" width="8" height="20" rx="4" fill="#9c7e52"/>`).join('')}</g>`;
  // Minarett
  s += `<g class="hit" data-part="minarett"><rect x="80" y="120" width="44" height="260" fill="#dcc6a2" stroke="#a88a5c" stroke-width="2"/><rect x="72" y="168" width="60" height="10" fill="#b99c6c"/><rect x="88" y="70" width="28" height="52" fill="#dcc6a2" stroke="#a88a5c" stroke-width="2"/><rect x="82" y="112" width="40" height="8" fill="#b99c6c"/><path d="M86,70 L102,30 L118,70Z" fill="#3f8fb0"/><rect x="100" y="16" width="4" height="16" fill="#d4a017"/>${[0, 1, 2].map(i => `<rect x="96" y="${200 + i * 50}" width="12" height="22" rx="6" fill="#6f5a3e"/>`).join('')}</g>`;
  // Tor
  s += `<g class="hit" data-part="tor"><rect x="20" y="300" width="60" height="80" fill="#cdb48a" stroke="#9c7e52" stroke-width="2"/><path d="M34,380 v-42 a16 16 0 0 1 32 0 v42z" fill="#5a4630"/></g>`;
  if (o.marks) { const P = { minarett: [102, 150], kuppel: [685, 200], saal: [790, 300], hof: [240, 330], brunnen: [335, 330], tor: [50, 320] }; o.marks.forEach(m => { const p = P[m[2]]; s += MARK(p[0], p[1], m[0]); }); }
  return s + '</svg>';
}
function mosqueFig(root) {
  root.innerHTML = `<div id="mq">${mosqueSVG()}</div>`;
  infoBox(root, MOS_INFO, 'Tippe auf einen Teil der Moschee.');
  return '';
}

/* ================= Haus mit Innenhof ================= */
const HOUSE_INFO = {
  wand: ['Fensterlose Außenmauer', 'Zur Gasse hin hat das Haus hohe Mauern und kaum Fenster. Von außen wirkt es schlicht und abweisend – niemand soll hineinsehen.'],
  tuer: ['Kleiner Eingang mit Knick', 'Hinter der kleinen Tür macht der Gang einen Knick. So kann man von der Gasse aus nicht in den Innenhof schauen.'],
  hof: ['Innenhof', 'Das Herz des Hauses: Alle Räume öffnen sich zum Innenhof. Hier ist es schattig und kühl, hier spielt das Familienleben.'],
  brunnen: ['Brunnen und Bäume', 'Ein Brunnen und Zitronen- oder Orangenbäume kühlen die Luft im Hof.'],
  dach: ['Flachdach', 'Auf dem flachen Dach trocknet man Wäsche und Früchte. In heißen Nächten schläft man hier oben.'],
  iwan: ['Iwan', 'Eine große, zum Hof offene Halle. Im Sommer sitzt man hier im Schatten.'],
  raum: ['Räume', 'Wohn- und Schlafräume liegen rund um den Hof. Ihre Fenster zeigen nach innen, zum Hof.']
};
function houseSVG(o = {}) {
  let s = `<svg viewBox="0 0 900 470" role="img" aria-label="Querschnitt durch ein Haus mit Innenhof">${LB2}<rect width="900" height="470" fill="#bfe1f2"/><rect y="410" width="900" height="60" fill="#c7a77a"/>`;
  // Gasse links
  s += `<rect x="0" y="120" width="90" height="290" fill="#e9d9b8"/>` + T(45, 400, 'Gasse', { fs: 15 });
  s += `<rect x="40" y="0" width="0" height="0"/>`;
  // Außenmauer
  s += `<g class="hit" data-part="wand"><rect x="90" y="110" width="40" height="300" fill="#c9a679" stroke="#9c7a4c" stroke-width="2"/>${[...Array(12)].map((_, i) => `<line x1="90" y1="${130 + i * 24}" x2="130" y2="${130 + i * 24}" stroke="#b08e60"/>`).join('')}<rect x="103" y="150" width="14" height="10" fill="#6f5a3e"/></g>`;
  s += `<g class="hit" data-part="tuer"><rect x="96" y="345" width="28" height="65" rx="3" fill="#6f4a2a"/><circle cx="117" cy="380" r="2.5" fill="#d4a017"/></g>`;
  // Räume links (2 Etagen)
  s += `<g class="hit" data-part="raum"><rect x="130" y="110" width="170" height="300" fill="#e7cfa6" stroke="#9c7a4c" stroke-width="2"/><line x1="130" y1="260" x2="300" y2="260" stroke="#9c7a4c" stroke-width="4"/>${[0, 1].map(i => `<rect x="${250}" y="${150 + i * 150}" width="30" height="50" rx="12" fill="#5c8fa8"/>`).join('')}<rect x="160" y="300" width="50" height="40" fill="#b55a3c"/><rect x="150" y="215" width="70" height="20" fill="#8e3b5f"/></g>`;
  // Hof
  s += `<g class="hit" data-part="hof"><rect x="300" y="170" width="300" height="240" fill="#fbf2df"/>${[...Array(6)].map((_, i) => `<rect x="${300 + i * 50}" y="400" width="50" height="10" fill="${i % 2 ? '#2a2118' : '#f4ead8'}"/>`).join('')}</g>`;
  s += `<g class="hit" data-part="brunnen"><ellipse cx="450" cy="392" rx="50" ry="12" fill="#5dade2" stroke="#3a7ca5" stroke-width="3"/><rect x="444" y="355" width="12" height="35" fill="#cdb48a"/><path d="M450,352 q-12,-14 -22,6 M450,352 q12,-14 22,6" stroke="#5dade2" stroke-width="3" fill="none"/><rect x="368" y="300" width="8" height="100" fill="#7a5230"/><circle cx="372" cy="292" r="34" fill="#3f8f4a"/>${[[360, 285], [382, 300], [372, 275], [390, 282]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f4c430"/>`).join('')}</g>`;
  // Iwan rechts
  s += `<g class="hit" data-part="iwan"><rect x="600" y="110" width="200" height="300" fill="#e7cfa6" stroke="#9c7a4c" stroke-width="2"/><path d="M610,410 v-150 a90 90 0 0 1 180 0 v150z" fill="#d6b88a"/><rect x="640" y="380" width="120" height="25" fill="#8e3b5f"/></g>`;
  s += `<rect x="800" y="110" width="40" height="300" fill="#c9a679" stroke="#9c7a4c" stroke-width="2"/>`;
  // Dach
  s += `<g class="hit" data-part="dach"><rect x="90" y="98" width="750" height="14" fill="#a8835a"/><rect x="130" y="80" width="170" height="18" fill="#c9a679"/><rect x="600" y="80" width="200" height="18" fill="#c9a679"/><line x1="660" y1="58" x2="760" y2="58" stroke="#6f5a3e" stroke-width="2"/>${[0, 1, 2].map(i => `<rect x="${672 + i * 28}" y="58" width="18" height="22" fill="${['#e74c3c', '#f4d03f', '#5dade2'][i]}"/>`).join('')}</g>`;
  if (o.marks) { const P = { wand: [110, 230], tuer: [110, 330], raum: [190, 185], hof: [520, 230], brunnen: [450, 340], iwan: [700, 230], dach: [215, 70] }; o.marks.forEach(m => { const p = P[m[2]]; s += MARK(p[0], p[1], m[0]); }); }
  return s + '</svg>';
}
function planSVG() {
  // Grundriss mit Knickeingang
  return `<svg viewBox="0 0 420 300" role="img" aria-label="Grundriss mit Knickeingang">${LB2}<rect width="420" height="300" fill="#e9d9b8"/>${T(40, 150, 'Gasse', { fs: 15 })}
  <rect x="90" y="20" width="310" height="260" fill="#c9a679" stroke="#9c7a4c" stroke-width="3"/>
  <rect x="160" y="80" width="180" height="140" fill="#fbf2df"/><circle cx="250" cy="150" r="18" fill="#5dade2"/>${T(250, 205, 'Innenhof', { fs: 14 })}
  <path d="M90,236 h40 v-40 h30" stroke="#fbf2df" stroke-width="20" fill="none" stroke-linejoin="round"/>
  <path d="M70,236 h55 v-40 h28" stroke="#c0392b" stroke-width="3" fill="none" stroke-dasharray="6 5" marker-end="url(#ar)"/>
  <defs><marker id="ar" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6Z" fill="#c0392b"/></marker></defs>
  ${T(250, 52, 'Räume rund um den Hof', { fs: 14 })}${T(215, 268, 'Eingang mit Knick', { fs: 14, fill: '#c0392b' })}</svg>`;
}
function houseFig(root) {
  root.innerHTML = `<div id="hs">${houseSVG()}</div><div class="split" style="margin-top:10px"><div style="max-width:420px">${planSVG()}<p class="hint">Grundriss von oben: Der Weg in den Hof macht einen Knick.</p></div><div id="hinfo"></div></div>`;
  infoBox($('#hinfo', root), HOUSE_INFO, 'Tippe auf einen Teil des Hauses.');
  $('#hs', root).addEventListener('click', e => { const p = e.target.closest('[data-part]'); if (!p) return; const x = HOUSE_INFO[p.dataset.part]; $('#hinfo .infobox', root).innerHTML = `<b>${x[0]}</b><span>${x[1]}</span>`; $$('#hs [data-part]', root).forEach(g => g.classList.toggle('sel', g.dataset.part === p.dataset.part)); });
  return '';
}

/* ================= Sackgassen-Labyrinth ================= */
function makeMaze(cw, ch, seed) {
  const r = rng(seed), W = cw * 2 + 1, H = ch * 2 + 1, g = [...Array(H)].map(() => Array(W).fill(1));
  const st = [[0, 0]]; const seen = new Set(['0,0']); g[1][1] = 0;
  while (st.length) {
    const [x, y] = st[st.length - 1];
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < cw && b < ch && !seen.has(a + ',' + b));
    if (!nb.length) { st.pop(); continue; }
    const [a, b, dx, dy] = nb[Math.floor(r() * nb.length)];
    g[y * 2 + 1 + dy][x * 2 + 1 + dx] = 0; g[b * 2 + 1][a * 2 + 1] = 0; seen.add(a + ',' + b); st.push([a, b]);
  }
  return g;
}
const R2 = {};
R2.maze = function (t, c) {
  const g = makeMaze(t.w || 8, t.h || 6, t.seed || 5), H = g.length, W = g[0].length, S = 40;
  const start = [1, 1], goal = [W - 2, H - 2];
  let pos = start.slice(), steps = 0; const visited = new Set([pos.join()]); const dead = new Set();
  const deg = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => g[y + dy] && g[y + dy][x + dx] === 0).length;
  c.insertAdjacentHTML('beforeend', `<div class="maze"><svg viewBox="0 0 ${W * S} ${H * S}"></svg></div><div class="ctrl mazec"><button data-d="0,-1" aria-label="hoch">▲</button><button data-d="-1,0" aria-label="links">◀</button><button data-d="1,0" aria-label="rechts">▶</button><button data-d="0,1" aria-label="runter">▼</button><span class="hint" id="mz"></span></div><div class="fb" aria-live="polite"></div>`);
  const svg = $('.maze svg', c);
  const rr = rng(t.seed || 5);
  const isW = (x, y) => !g[y] || g[y][x] === undefined || g[y][x] === 1;
  let base = `<defs><pattern id="cob" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f3e2c2"/><circle cx="3" cy="3" r="2.3" fill="#e9d3aa"/><circle cx="9" cy="8" r="2.6" fill="#ead6b0"/><circle cx="9" cy="2" r="1.4" fill="#e3c89a"/><circle cx="3" cy="10" r="1.6" fill="#e6cfa4"/></pattern>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="3" dy="4" stdDeviation="2.5" flood-color="#6b4a2b" flood-opacity=".35"/></filter></defs>
    <rect width="${W * S}" height="${H * S}" fill="url(#cob)"/>`;
  // Dachlandschaft: jede Zelle ein Dach, Gassen werden schmal darübergelegt
  const tones = ['#e3c38f', '#dcb57c', '#e8cd9f', '#d7ae73', '#e6c793', '#dfba82'];
  let roofs = '', courts = '', lanes = '', laneEdge = '';
  g.forEach((row, y) => row.forEach((v, x) => {
    const tone = tones[Math.floor(rr() * tones.length)];
    roofs += `<rect x="${x * S}" y="${y * S}" width="${S}" height="${S}" fill="${tone}" stroke="#c9a46c" stroke-width="1"/>`;
    if (v) {
      const k = rr(), cx = x * S + S / 2, cy = y * S + S / 2;
      if (k < .4) { courts += `<rect x="${cx - 10}" y="${cy - 10}" width="20" height="20" rx="2" fill="#f6ead0" stroke="#c9a46c" stroke-width="1.5"/>` + (rr() < .55 ? `<circle cx="${cx}" cy="${cy}" r="7" fill="#5f9a48"/><circle cx="${cx - 2}" cy="${cy - 2}" r="3.2" fill="#7cb55e"/>` : `<circle cx="${cx}" cy="${cy}" r="5" fill="#6fb6de" stroke="#3f8fb0" stroke-width="1.5"/>`); }
      else if (k < .5) courts += `<line x1="${cx - 11}" y1="${cy - 6}" x2="${cx + 11}" y2="${cy - 6}" stroke="#8a6a44" stroke-width="1"/>${[0, 1, 2].map(i => `<rect x="${cx - 9 + i * 7}" y="${cy - 6}" width="5" height="7" fill="${['#e74c3c', '#f4d03f', '#5dade2'][i]}"/>`).join('')}`;
      else if (k < .58) courts += `<circle cx="${cx}" cy="${cy}" r="8" fill="#7fb3d5"/><circle cx="${cx - 2.5}" cy="${cy - 2.5}" r="3.5" fill="#a9cfe5"/>`;
    }
  }));
  const LW = 18, half = LW / 2;
  g.forEach((row, y) => row.forEach((v, x) => {
    if (v) return;
    const cx = x * S + S / 2, cy = y * S + S / 2;
    const parts = [[cx - half, cy - half, LW, LW]];
    if (!isW(x + 1, y)) parts.push([cx, cy - half, S, LW]);
    if (!isW(x, y + 1)) parts.push([cx - half, cy, LW, S]);
    parts.forEach(([a, b, w, h]) => { laneEdge += `<rect x="${a - 2.5}" y="${b - 2.5}" width="${w + 5}" height="${h + 5}" fill="#a97c45"/>`; lanes += `<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="url(#cob)"/>`; });
  }));
  base += `<g filter="url(#sh)">${roofs}</g>${courts}${laneEdge}${lanes}`;
  // Start: Bazar-Stand mit Markise, Ziel: Haustür
  base += `<g transform="translate(${start[0] * S + S / 2},${start[1] * S + S / 2})"><rect x="-17" y="-6" width="34" height="18" rx="3" fill="#8a5a2b"/><path d="M-19,-6 h38 l-4,-10 h-30z" fill="#c0392b"/>${[0, 1, 2, 3].map(i => `<path d="M${-15 + i * 9},-16 l-2,10 h5 l2,-10z" fill="#fff" opacity=".85"/>`).join('')}<circle cx="-9" cy="3" r="3.5" fill="#f1c40f"/><circle cx="0" cy="3" r="3.5" fill="#e67e22"/><circle cx="9" cy="3" r="3.5" fill="#c0392b"/></g>`;
  base += `<g transform="translate(${goal[0] * S + S / 2},${goal[1] * S + S / 2})"><rect x="-15" y="-15" width="30" height="30" rx="4" fill="#127a80"/><path d="M-8,13 v-12 a8 8 0 0 1 16 0 v12z" fill="#7a4a24"/><circle cx="4" cy="6" r="1.6" fill="#f1c40f"/></g>`;
  base += `<text x="${start[0] * S + S / 2}" y="${start[1] * S - 4}" text-anchor="middle" class="lb" font-size="13">Bazar</text>`;
  const draw = () => {
    let s = base;
    visited.forEach(k => { const [x, y] = k.split(',').map(Number); if ((x !== start[0] || y !== start[1]) && (x !== goal[0] || y !== goal[1])) s += `<g opacity=".45" fill="#a0522d"><ellipse cx="${x * S + S / 2 - 4}" cy="${y * S + S / 2 - 2}" rx="2.2" ry="3.4"/><ellipse cx="${x * S + S / 2 + 4}" cy="${y * S + S / 2 + 3}" rx="2.2" ry="3.4"/></g>`; });
    dead.forEach(k => { const [x, y] = k.split(',').map(Number); s += `<text x="${x * S + S / 2}" y="${y * S + S / 2 + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✕</text>`; });
    s += `<g transform="translate(${pos[0] * S + S / 2},${pos[1] * S + S / 2})"><circle r="15" fill="#fff" opacity=".6"/><path d="M-8,12 q8,-22 16,0z" fill="#c0392b"/><circle cx="0" cy="-6" r="6" fill="#f0c9a0" stroke="#7a4a24" stroke-width="1.2"/><path d="M-6,-8 a6 6 0 0 1 12 0z" fill="#2a2118"/></g>`;
    svg.innerHTML = s;
    $('#mz', c).textContent = `Schritte: ${steps} · Sackgassen entdeckt: ${dead.size}`;
  };
  const move = (dx, dy) => {
    if (c.classList.contains('done')) return;
    const nx = pos[0] + dx, ny = pos[1] + dy;
    if (!g[ny] || g[ny][nx] !== 0) return;
    pos = [nx, ny]; steps++; visited.add(pos.join());
    if (deg(nx, ny) === 1 && !(nx === start[0] && ny === start[1]) && !(nx === goal[0] && ny === goal[1])) dead.add(pos.join());
    draw();
    if (nx === goal[0] && ny === goal[1]) {
      const f = $('.fb', c); f.className = 'fb good'; f.textContent = (dead.size ? `Geschafft – du bist zu Hause! Unterwegs bist du in ${dead.size} Sackgasse${dead.size === 1 ? '' : 'n'} gelandet.` : 'Geschafft – du bist ohne Umweg zu Hause angekommen!') + ' Wer sich nicht auskennt, verläuft sich hier leicht. Genau das war der Sinn der Sackgassen: Schutz und Ruhe für die Bewohner.';
      markDone(c.dataset.sid, +c.dataset.i, c);
    }
  };
  $$('.mazec button', c).forEach(b => b.onclick = () => { const [dx, dy] = b.dataset.d.split(',').map(Number); move(dx, dy); });
  svg.addEventListener('click', e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse()); const x = Math.floor(q.x / S), y = Math.floor(q.y / S); const dx = x - pos[0], dy = y - pos[1]; if (Math.abs(dx) + Math.abs(dy) === 1) move(dx, dy); else if (dx === 0 || dy === 0) { const sx = Math.sign(dx), sy = Math.sign(dy); for (let i = 0; i < Math.abs(dx) + Math.abs(dy); i++) { const before = pos.join(); move(sx, sy); if (pos.join() === before) break; } } });
  c.tabIndex = 0;
  c.addEventListener('keydown', e => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (m) { e.preventDefault(); move(...m); } });
  draw();
};

/* ================= Wandel der Stadt ================= */
const STAGES = [
  { n: 'Klassisches Modell (früher)', leg: [['#1f5f8b', 'Hauptmoschee'], ['#f2c14e', 'Bazar'], ['#e6cb9c', 'Wohnviertel'], ['#8e3b8f', 'Subzentren'], ['#6b4a2b', 'Stadtmauer'], ['#5a4a6e', 'Zitadelle'], ['#4f9a6a', 'Friedhöfe'], ['#8a5a2b', 'Ländliche Märkte vor den Toren']], txt: 'Früher lag alles innerhalb der Stadtmauer: Moschee und Bazar in der Mitte, rundherum die Wohnviertel. Vor den Toren gab es nur Friedhöfe und Märkte für die Bauern.' },
  { n: 'Modell im Übergang', leg: [['#f2c14e', 'Bazar wächst entlang einer Straße bis zum Tor'], ['#7a7a7a', 'neue breite Straße durch die Altstadt'], ['#e67e22', 'Geschäftsstraßen mit Waren aus dem Westen'], ['#8a5a2b', 'Werkstätten, Reparatur, Tankstellen'], ['#cfe0ea', 'neue Wohnviertel vor der Mauer']], txt: 'Mit Autos und Lastwagen kommen breite Straßen. Eine Straße wird durch die Altstadt gebrochen. Vor der Mauer entstehen Geschäftsstraßen, Werkstätten und Tankstellen.' },
  { n: 'Modell heute', leg: [['#e6cb9c', 'Altstadt'], ['#e74c3c', 'Moderne Geschäftsviertel'], ['#5d8fc9', 'Neue Wohnviertel (Hochhäuser)'], ['#7dbb6e', 'Vororte der Mittelschicht'], ['#f7e08a', 'Villenviertel'], ['#8a5a2b', 'Industrie und Gewerbe']], txt: 'Heute ist die Altstadt nur noch ein kleiner Teil der Stadt. Moderne Geschäftsviertel, Hochhäuser, Vororte und Industriegebiete umgeben sie. Wer es sich leisten kann, zieht in die neuen Viertel.' }
];
function stageSVG(k) {
  if (k === 0) return citySVG().replace('viewBox="0 0 600 600"', 'viewBox="0 0 600 600"');
  let s = `<svg viewBox="0 0 600 500" role="img" aria-label="${STAGES[k].n}">${LB2}<rect width="600" height="500" fill="#efdcb3"/>`;
  const old = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e6cb9c" stroke="#6b4a2b" stroke-width="${Math.max(3, r / 22)}"/><circle cx="${cx}" cy="${cy}" r="${r * .42}" fill="#f2c14e"/><rect x="${cx - r * .16}" y="${cy - r * .11}" width="${r * .32}" height="${r * .22}" fill="#1f5f8b"/>`;
  if (k === 0) { s += old(300, 250, 190) + [[300, 40], [300, 460], [510, 250], [90, 250]].map(([x, y]) => `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" fill="#3d2a18" opacity=".0"/>`).join('') + `<g fill="#8a5a2b">${[[470, 420], [500, 445], [455, 455]].map(([x, y]) => `<path d="M${x - 12},${y + 9} L${x},${y - 10} L${x + 12},${y + 9}Z"/>`).join('')}</g>`; }
  if (k === 1) {
    s += `<g fill="#cfe0ea" stroke="#9fb6c4">${[...Array(18)].map((_, i) => `<rect x="${440 + (i % 3) * 45}" y="${60 + Math.floor(i / 3) * 62}" width="36" height="50"/>`).join('')}</g>`;
    s += old(250, 250, 170);
    s += `<rect x="20" y="238" width="560" height="24" fill="#7a7a7a"/><line x1="20" y1="250" x2="580" y2="250" stroke="#fff" stroke-width="2" stroke-dasharray="12 10"/>`;
    s += `<rect x="250" y="243" width="170" height="14" fill="#f2c14e" opacity=".9"/>`;
    s += `<rect x="425" y="215" width="150" height="20" fill="#e67e22"/><rect x="425" y="265" width="150" height="20" fill="#e67e22"/>`;
    s += `<g fill="#8a5a2b"><rect x="440" y="300" width="40" height="30"/><rect x="500" y="300" width="50" height="26"/><rect x="455" y="180" width="40" height="26"/></g>`;
  }
  if (k === 2) {
    s += `<rect width="600" height="500" fill="#7dbb6e"/><path d="M0,0 H600 V110 Q450,150 300,120 T0,130Z" fill="#f7e08a"/><path d="M0,400 H600 V500 H0Z" fill="#8a5a2b"/>`;
    s += `<circle cx="280" cy="270" r="190" fill="#5d8fc9"/>${[...Array(40)].map((_, i) => { const a = i / 40 * 6.283, r = 150; const x = 280 + r * Math.cos(a), y = 270 + r * Math.sin(a); return `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="#3e6fa8"/>`; }).join('')}`;
    s += `<path d="M330,150 h150 v190 h-150 a95 95 0 0 0 0 -190z" fill="#e74c3c"/>${[...Array(6)].map((_, i) => `<rect x="${380 + (i % 3) * 30}" y="${175 + Math.floor(i / 3) * 80}" width="16" height="50" fill="#b83227"/>`).join('')}`;
    s += old(250, 245, 95);
    s += `<circle cx="280" cy="270" r="215" fill="none" stroke="#555" stroke-width="10"/><line x1="0" y1="440" x2="600" y2="440" stroke="#555" stroke-width="10"/>`;
  }
  return s + '</svg>';
}
function wandelFig(root) {
  root.innerHTML = `<div class="ctrl" id="wst">${STAGES.map((x, i) => `<button data-k="${i}">${['Früher', 'Übergang', 'Heute'][i]}</button>`).join('')}<button id="wpl">Nacheinander zeigen</button></div><div class="split"><div id="wsv" style="max-width:520px"></div><div id="wlg"></div></div>`;
  let k = 0, playing = false, acc = 0;
  const show = i => { k = i; $('#wsv', root).innerHTML = stageSVG(i); $('#wlg', root).innerHTML = `<h3 style="font-size:22px;margin-bottom:8px">${STAGES[i].n}</h3><div class="legend" style="display:grid;gap:6px">${STAGES[i].leg.map(l => `<span><i style="background:${l[0]}"></i>${l[1]}</span>`).join('')}</div>`; $('.cap', root.parentNode).textContent = STAGES[i].txt; $$('#wst button[data-k]', root).forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === i)); };
  $$('#wst button[data-k]', root).forEach(b => b.onclick = () => { playing = false; $('#wpl', root).textContent = 'Nacheinander zeigen'; show(+b.dataset.k); });
  $('#wpl', root).onclick = () => { playing = !playing; acc = 0; $('#wpl', root).textContent = playing ? 'Anhalten' : 'Nacheinander zeigen'; if (playing) show(0); };
  ANIMS.push(dt => { if (!playing) return; acc += dt; if (acc > 5) { acc = 0; if (k < 2) show(k + 1); else { playing = false; $('#wpl', root).textContent = 'Nacheinander zeigen'; } } });
  setTimeout(() => show(0), 0);
  return ' ';
}

/* ================= Fünf Säulen ================= */
const SAEULEN = [
  ['Glaubensbekenntnis', 'Schahada', 'Muslime bekennen: Es gibt keinen Gott außer Gott (arabisch: Allah), und Mohammed ist sein Gesandter.', 'bek'],
  ['Gebet', 'Salat', 'Gläubige Muslime beten fünfmal am Tag, alle in Richtung Mekka – zu Hause, bei der Arbeit oder in der Moschee.', 'geb'],
  ['Abgabe für Arme', 'Zakat', 'Wer genug besitzt, gibt jedes Jahr einen Teil davon an Arme und Bedürftige ab.', 'zak'],
  ['Fasten im Ramadan', 'Saum', 'Im Fastenmonat Ramadan essen und trinken Erwachsene von der Morgendämmerung bis zum Sonnenuntergang nichts. Abends wird gemeinsam das Fasten gebrochen. Kinder müssen noch nicht fasten.', 'fas'],
  ['Pilgerfahrt nach Mekka', 'Haddsch', 'Einmal im Leben soll jeder Muslim nach Mekka pilgern – wenn er gesund ist und es sich leisten kann.', 'pil']
];
function saeuleIcon(k, x, y) {
  const g = s => `<g transform="translate(${x},${y})">${s}</g>`;
  if (k === 'bek') return g(`<path d="M-16,-12 h32 a6 6 0 0 1 6 6 v14 a6 6 0 0 1 -6 6 h-18 l-9,8 v-8 h-5 a6 6 0 0 1 -6 -6 v-14 a6 6 0 0 1 6 -6z" fill="#fff"/><circle cx="-8" cy="1" r="2.5" fill="#127a80"/><circle cx="0" cy="1" r="2.5" fill="#127a80"/><circle cx="8" cy="1" r="2.5" fill="#127a80"/>`);
  if (k === 'geb') return g(`<rect x="-12" y="-18" width="24" height="36" rx="3" fill="#c0392b"/><rect x="-8" y="-14" width="16" height="28" rx="2" fill="none" stroke="#f4d03f" stroke-width="2"/><path d="M-6,-6 a6 6 0 0 1 12 0 v8 h-12z" fill="#f4d03f"/>`);
  if (k === 'zak') return g(`<path d="M-18,6 q8,-6 18,0 l14,-4 q4,0 2,4 l-14,10 h-20z" fill="#f0c9a0"/><circle cx="2" cy="-10" r="8" fill="#f1c40f" stroke="#b7950b" stroke-width="2"/>`);
  if (k === 'fas') return g(`<path d="M6,-18 a16 16 0 1 0 6 26 a13 13 0 1 1 -6 -26z" fill="#f4d03f"/><path d="M-16,14 h28 a14 6 0 0 1 -28 0z" fill="#fff"/>`);
  if (k === 'pil') return g(`<path d="M-14,-6 l14,-8 l14,8 v18 l-14,8 l-14,-8z" fill="#2a2118"/><path d="M-14,-6 l14,8 l14,-8" fill="none" stroke="#d4a017" stroke-width="3"/><path d="M0,2 v18" stroke="#3d3228" stroke-width="1"/>`);
  return '';
}
function saeulenFig(root) {
  const W = 900, H = 470;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Die fünf Säulen des Islam">${LB2}<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d9a8"/><stop offset="1" stop-color="#fbeed6"/></linearGradient><pattern id="tile" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#127a80"/><path d="M12,2 L22,12 L12,22 L2,12Z" fill="#1f9aa0"/><circle cx="12" cy="12" r="3" fill="#f4d03f"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#sbg)" rx="12"/>`;
  s += `<path d="M90,120 L450,30 L810,120 Z" fill="#c97b4a"/><rect x="80" y="118" width="740" height="44" fill="url(#tile)"/><rect x="80" y="160" width="740" height="8" fill="#8a4b2a"/>`;
  s += `<text x="450" y="100" text-anchor="middle" font-family="Fredoka,Nunito" font-weight="600" font-size="34" fill="#fff">Islam</text>`;
  s += `<rect x="70" y="408" width="760" height="18" fill="#8a4b2a"/><rect x="50" y="424" width="800" height="22" fill="#c97b4a"/>`;
  SAEULEN.forEach((p, i) => {
    const x = 150 + i * 150;
    s += `<g class="hit" data-part="s${i}"><rect x="${x - 38}" y="168" width="76" height="16" fill="#e8d6b4"/><rect x="${x - 30}" y="184" width="60" height="208" fill="#f6ead0"/>${[0, 1, 2, 3].map(k => `<line x1="${x - 18 + k * 12}" y1="190" x2="${x - 18 + k * 12}" y2="388" stroke="#e2cfaa" stroke-width="3"/>`).join('')}<rect x="${x - 38}" y="392" width="76" height="16" fill="#e8d6b4"/>
      <circle cx="${x}" cy="246" r="28" fill="#127a80"/>${saeuleIcon(p[3], x, 246)}<text x="${x}" y="320" text-anchor="middle" font-family="Fredoka,Nunito" font-weight="600" font-size="22" fill="#8a4b2a">${i + 1}</text></g>`;
  });
  root.innerHTML = `<div id="sl">${s}</svg></div>`;
  const INFO = {}; SAEULEN.forEach((p, i) => INFO['s' + i] = [`${i + 1}. ${p[0]} (${p[1]})`, p[2]]);
  infoBox(root, INFO, 'Die fünf Säulen tragen den Islam wie Säulen ein Dach. Tippe eine Säule an!');
  return '';
}

/* ================= Tagesablauf Lina und Mia ================= */
const TAG = {
  schule: [
    ['6:00', 'Lina steht auf. Ihr Vater hat schon das Morgengebet gesprochen – es ist das erste der fünf Gebete, noch vor Sonnenaufgang.', 'Mia schläft noch.'],
    ['6:30', 'Frühstück mit Fladenbrot, Oliven, Käse und Tee.', 'Mia steht auf und frühstückt Müsli.'],
    ['7:30', 'Die Schule beginnt. Lina hat Arabisch, Mathe, Englisch und Religion. Ihre Schulwoche geht von Sonntag bis Donnerstag.', 'Die Schule beginnt. Ihre Schulwoche geht von Montag bis Freitag. Vor den Ferien, zum Beispiel vor Weihnachten und Ostern, feiert Mias evangelische Schule eine Andacht.'],
    ['13:00', 'Schulschluss – mittags ist es heiß. Auf dem Heimweg hört Lina den Muezzin zum Mittagsgebet rufen.', 'Mia isst in der Schule zu Mittag.'],
    ['14:30', 'Mittagessen mit der ganzen Familie – die wichtigste Mahlzeit des Tages.', 'Mia macht Hausaufgaben.'],
    ['16:00', 'Lina macht Hausaufgaben im kühlen Innenhof.', 'Mia geht zum Sport in den Verein.'],
    ['18:00', 'Lina spielt mit ihren Cousinen in der Gasse und geht mit ihrer Mutter im Suq einkaufen.', 'Abendessen mit der Familie.'],
    ['20:30', 'Leichtes Abendessen. Oft kommen Verwandte zu Besuch.', 'Mia liest noch und geht dann ins Bett.'],
    ['22:00', 'Lina geht schlafen.', 'Mia schläft schon.']
  ],
  wochenende: [
    ['Morgens', 'Freitag ist frei! Lina schläft aus.', 'Sonntag ist frei! Mia schläft aus.'],
    ['Mittags', 'Lina geht mit ihrem Vater zum Freitagsgebet in die große Moschee. Frauen und Mädchen beten dort in einem eigenen Bereich.', 'Mias Familie geht in den Gottesdienst in die Kirche. Viele andere Familien bleiben zu Hause.'],
    ['Nachmittags', 'Großes Familienessen bei den Großeltern.', 'Mittagessen bei Oma und Opa, danach ein Spaziergang.'],
    ['Und der andere freie Tag?', 'Auch Samstag ist frei. Am Sonntag geht die Schule wieder los.', 'Auch Samstag ist frei. Am Montag geht die Schule wieder los.']
  ]
};
function tagFig(root) {
  root.innerHTML = `<div class="ctrl"><button data-m="schule" aria-pressed="true">Ein Schultag</button><button data-m="wochenende">Das Wochenende</button></div><div class="tagh"><span></span><b>Lina, 12, Damaskus</b><b>Mia, 12, Thüringen</b></div><div class="tag" id="tagl"></div><p class="hint">So könnte ein Tag aussehen – jede Familie lebt anders.</p>`;
  const show = m => { $('#tagl', root).innerHTML = TAG[m].map(r => `<div class="tr"><span class="tt">${r[0]}</span><div class="tl">${r[1]}</div><div class="tm">${r[2]}</div></div>`).join(''); $$('.ctrl button', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); };
  $$('.ctrl button', root).forEach(b => b.onclick = () => show(b.dataset.m));
  show('schule');
  return '';
}

/* ================= Bilder-Detektiv (Suchbild mit Gemälde) ================= */
// Fundstellen in Prozent des Bildes: [Schlüssel, Name, Erklärung, x1, y1, x2, y2, Markierung x, y]
const DET_SPOTS = [
  ['minarett', 'Minarett', 'Der schlanke Turm gehört zu einer Moschee. Von hier ruft der Muezzin zum Gebet.', 45, 0, 53, 42, 49, 18],
  ['kuppel', 'Kuppel einer Moschee', 'Große Kuppeln überwölben die Gebetssäle der Moscheen.', 53.5, 17, 65, 34, 59, 26],
  ['stand', 'Bazar-Stände', 'Viele kleine Läden dicht an dicht: Gewürze, Teppiche, Kupferkannen – das ist der Bazar.', 71, 35, 100, 100, 84, 70],
  ['gasse', 'Enge Gasse ohne Autos', 'Die Gasse ist so schmal, dass kein Auto hindurchpasst. Hier geht man zu Fuß.', 29, 66, 55, 100, 42, 84],
  ['dach', 'Flachdach mit Wäsche', 'Die Häuser haben flache Dächer. Oben trocknet die Wäsche, im Sommer schläft man manchmal dort.', 66, 2, 89, 20, 78, 11],
  ['mauer', 'Hohe Mauer mit kleiner Tür', 'Zur Gasse hin haben die Häuser hohe Mauern und kaum Fenster. Hinter der kleinen Tür liegt ein Innenhof.', 0, 22, 28, 100, 12, 66]
];
function detektivFig() { return ''; }
R2.detektiv = function (t, c) {
  c.insertAdjacentHTML('beforeend', `<div class="detimg"><img src="img/gasse.jpg" alt="Gasse in einer orientalischen Altstadt mit Bazar und Moschee" draggable="false"><div class="detmarks"></div></div>
  <div class="det-list">${DET_SPOTS.map(d => `<span data-k="${d[0]}">?</span>`).join('')}</div><div class="infobox"><span class="hint">Tippe ins Bild!</span></div>`);
  const box = $('.detimg', c), marks = $('.detmarks', c), found = new Set(DET_SPOTS.filter(d => DONE[key(c.dataset.sid, +c.dataset.i)]).map(d => d[0]));
  const mark = d => { marks.insertAdjacentHTML('beforeend', `<span class="dm" style="left:${d[7]}%;top:${d[8]}%"><i></i><b>${d[1]}</b></span>`); const ch = $(`.det-list [data-k="${d[0]}"]`, c); ch.textContent = d[1]; ch.classList.add('ok'); };
  found.forEach(k => mark(DET_SPOTS.find(d => d[0] === k)));
  box.addEventListener('click', e => {
    const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    const d = DET_SPOTS.find(s => x >= s[3] && x <= s[5] && y >= s[4] && y <= s[6]);
    const ib = $('.infobox', c);
    if (!d) { ib.innerHTML = '<span class="hint">Hier ist nichts Besonderes. Schau dir Türme, Dächer, Wände, den Boden und die Läden genau an.</span>'; return; }
    ib.innerHTML = `<b>${d[1]}</b><span>${d[2]}</span>`;
    if (found.has(d[0])) return;
    found.add(d[0]); mark(d);
    const f = $('.fb', c) || c.appendChild(Object.assign(document.createElement('div'), { className: 'fb' }));
    if (found.size === DET_SPOTS.length) { f.className = 'fb good'; f.textContent = 'Super – alle sechs Merkmale gefunden!'; markDone(c.dataset.sid, +c.dataset.i, c); }
    else { f.className = 'fb'; f.textContent = `${found.size} von ${DET_SPOTS.length} gefunden.`; }
  });
};

/* ================= Stadtplaner ================= */
const PL_ZONES = { center: 'Mitte', inner: 'Bazar – innen', middle: 'Bazar – außen', outer: 'Wohnviertel', wall: 'Stadtmauer', outside: 'vor der Mauer' };
const PL_PIECES = [['moschee', 'Hauptmoschee', 1], ['gold', 'Goldschmied', 1], ['gewuerz', 'Gewürzhändler', 1], ['gerberei', 'Gerberei', 1], ['schmiede', 'Schmiede', 1], ['wohn', 'Wohnviertel', 4], ['zitadelle', 'Zitadelle', 1], ['friedhof', 'Friedhof', 1], ['markt', 'Ländlicher Markt', 1]];
const PL_RULES = [
  ['Die Hauptmoschee steht in der Mitte der Stadt.', p => p.moschee.every(z => z === 'center')],
  ['Wertvolle, saubere Waren wie Gold und Gewürze liegen im Bazar nahe der Moschee.', p => [...p.gold, ...p.gewuerz].every(z => z === 'inner')],
  ['Laute und stinkende Werkstätten wie Gerberei und Schmiede liegen am äußeren Rand des Bazars.', p => [...p.gerberei, ...p.schmiede].every(z => z === 'middle')],
  ['Die Wohnviertel liegen zwischen Bazar und Stadtmauer.', p => p.wohn.every(z => z === 'outer')],
  ['Die Zitadelle steht an der Stadtmauer.', p => p.zitadelle.every(z => z === 'wall')],
  ['Der Friedhof liegt vor der Stadtmauer.', p => p.friedhof.every(z => z === 'outside')],
  ['Der ländliche Markt liegt vor den Toren.', p => p.markt.every(z => z === 'outside')]
];
function plIcon(k, x, y) {
  const g = s => `<g transform="translate(${x},${y})">${s}</g>`;
  if (k === 'moschee') return g(`<path d="M-16,12 v-10 a16 16 0 0 1 32 0 v10z" fill="#1f5f8b"/><rect x="14" y="-22" width="5" height="34" fill="#1f5f8b"/><path d="M13,-22 l3.5,-8 3.5,8z" fill="#1f5f8b"/>`);
  if (k === 'gold') return g(`<circle r="11" fill="none" stroke="#d4a017" stroke-width="6"/><circle cx="0" cy="-12" r="5" fill="#5dade2"/>`);
  if (k === 'gewuerz') return g(`<path d="M-14,14 q-4,-18 6,-24 h16 q10,6 6,24z" fill="#c0702b"/><ellipse cx="0" cy="-10" rx="11" ry="4" fill="#e74c3c"/>`);
  if (k === 'gerberei') return g(`<path d="M-14,-12 q14,6 28,0 q-6,12 0,24 q-14,-6 -28,0 q6,-12 0,-24z" fill="#a0522d"/><path d="M-6,-20 q3,-6 0,-10 M4,-20 q3,-6 0,-10" stroke="#7a9a3a" stroke-width="2.5" fill="none"/>`);
  if (k === 'schmiede') return g(`<path d="M-15,8 h30 v5 h-30z M-9,0 h18 v8 h-18z" fill="#555"/><rect x="-3" y="-20" width="5" height="18" fill="#8a5a2b" transform="rotate(-35)"/><rect x="-9" y="-24" width="16" height="7" fill="#777" transform="rotate(-35)"/>`);
  if (k === 'wohn') return g(`<rect x="-15" y="-13" width="30" height="26" fill="#d5ad74" stroke="#9c7a4c" stroke-width="2"/><rect x="-6" y="-5" width="12" height="10" fill="#f4e6c6"/><circle cx="0" cy="0" r="2.5" fill="#5dade2"/>`);
  if (k === 'zitadelle') return g(`<path d="M-15,14 v-24 h6 v5 h6 v-5 h6 v5 h6 v-5 h6 v24z" fill="#5a4a6e"/><rect x="-3" y="4" width="6" height="10" fill="#2a2118"/>`);
  if (k === 'friedhof') return g(`${[-10, 0, 10].map(i => `<rect x="${i - 3}" y="-8" width="7" height="16" rx="3.5" fill="#e9efe6" stroke="#4f9a6a" stroke-width="2"/>`).join('')}`);
  if (k === 'markt') return g(`<path d="M-17,12 L-3,-12 L11,12Z" fill="#8a5a2b"/><path d="M0,12 L10,-4 L20,12Z" fill="#a8743f"/>`);
  return '';
}
R2.planer = function (t, c) {
  const C = 350, slots = [];
  const add = (zone, r, angs) => angs.forEach(a => slots.push({ zone, x: C + r * Math.cos(a * Math.PI / 180), y: C + r * Math.sin(a * Math.PI / 180) }));
  add('center', 0, [0]); add('inner', 90, [45, 135, 225, 315]); add('middle', 158, [0, 90, 180, 270]); add('outer', 228, [30, 90, 150, 210, 270, 330]); add('wall', 270, [135, 315]); add('outside', 318, [0, 90, 180, 270]);
  const order = shuffle(slots.map((_, i) => i)); // Plätze nicht vorsortiert
  const place = {}; let sel = null;
  const plus = LV === 'plus';
  c.insertAdjacentHTML('beforeend', `${plus ? '' : `<details class="bauplan" open><summary>Bauplan-Hinweise des Stadtrats</summary><ul>${PL_RULES.map(r => `<li>${r[0]}</li>`).join('')}</ul></details>`}
  <div class="split"><div class="plmap"><svg viewBox="0 0 700 700"></svg></div><div><div class="pltray"></div><div class="acts"><button class="btn go" id="plcheck">Stadtrat prüfen lassen</button><button class="btn" id="plreset">Neu anfangen</button></div><ul class="plres"></ul><div class="fb" aria-live="polite"></div></div></div>`);
  const svg = $('.plmap svg', c);
  const left = k => PL_PIECES.find(p => p[0] === k)[2] - Object.values(place).filter(v => v === k).length;
  const draw = () => {
    let s = `${LB2}<rect width="700" height="700" fill="#efdcb3"/>`;
    s += `<circle cx="${C}" cy="${C}" r="262" fill="#e6cb9c"/><circle cx="${C}" cy="${C}" r="190" fill="#f2c14e"/><circle cx="${C}" cy="${C}" r="125" fill="#f8dc8a"/><circle cx="${C}" cy="${C}" r="55" fill="#f7ecd2"/>`;
    s += `<circle cx="${C}" cy="${C}" r="270" fill="none" stroke="#6b4a2b" stroke-width="14"/>`;
    [0, 90, 180, 270].forEach(a => { const x = C + 270 * Math.cos(a * Math.PI / 180), y = C + 270 * Math.sin(a * Math.PI / 180); s += `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="5" fill="#3d2a18" transform="rotate(${a} ${x} ${y})"/><rect x="${x - 7}" y="${y - 9}" width="14" height="18" rx="7" fill="#efdcb3" transform="rotate(${a + 90} ${x} ${y})"/>`; });
    if (!plus) s += T(C, C + 112, 'Bazar innen', { fs: 13 }) + T(C + 112, C + 116, 'Bazar außen', { fs: 13 }) + T(C + 114, C + 202, 'Wohnviertel', { fs: 13 }) + T(C - 150, C - 240, 'Mauer', { fs: 13 }) + T(20, 30, 'vor der Mauer', { a: 'start', fs: 14 });
    slots.forEach((sl, i) => {
      const k = place[i];
      s += `<g class="slot" data-s="${i}" style="cursor:pointer"><circle cx="${sl.x}" cy="${sl.y}" r="30" fill="${k ? '#fffaf0' : 'rgba(255,255,255,.55)'}" stroke="${k ? '#6b4a2b' : '#8a7656'}" stroke-width="${k ? 3 : 2}" stroke-dasharray="${k ? '' : '5 5'}"/>${k ? plIcon(k, sl.x, sl.y) : ''}</g>`;
    });
    svg.innerHTML = s;
    $('.pltray', c).innerHTML = PL_PIECES.map(([k, n]) => { const l = left(k); return `<button class="plp ${sel === k ? 'sel' : ''}" data-k="${k}" ${l ? '' : 'disabled'}><svg viewBox="-24 -24 48 48" width="40" height="40">${plIcon(k, 0, 0)}</svg><span>${n}${PL_PIECES.find(p => p[0] === k)[2] > 1 ? ` (${l})` : ''}</span></button>`; }).join('');
    $$('.plp', c).forEach(b => b.onclick = () => { sel = sel === b.dataset.k ? null : b.dataset.k; draw(); });
  };
  svg.addEventListener('click', e => {
    const g = e.target.closest('.slot'); if (!g) return; const i = +g.dataset.s;
    if (place[i]) { const k = place[i]; delete place[i]; sel = k; }
    else if (sel && left(sel) > 0) { place[i] = sel; if (!left(sel)) sel = null; }
    $('.plres', c).innerHTML = ''; draw();
  });
  $('#plreset', c).onclick = () => { Object.keys(place).forEach(k => delete place[k]); sel = null; $('.plres', c).innerHTML = ''; $('.fb', c).textContent = ''; draw(); };
  $('#plcheck', c).onclick = () => {
    const f = $('.fb', c);
    if (PL_PIECES.some(([k]) => left(k) > 0)) { f.className = 'fb no'; f.textContent = 'Setze zuerst alle Gebäude in die Stadt.'; return; }
    const p = {}; PL_PIECES.forEach(([k]) => p[k] = []); Object.entries(place).forEach(([i, k]) => p[k].push(slots[i].zone));
    const res = PL_RULES.map(r => [r[0], r[1](p)]);
    const ok = res.every(r => r[1]);
    $('.plres', c).innerHTML = res.filter(r => ok || !r[1] || !plus).map(r => `<li class="${r[1] ? 'ok' : 'bad'}">${r[1] ? '✓' : '✗'} ${r[0]}</li>`).join('');
    f.className = 'fb ' + (ok ? 'good' : 'no');
    f.textContent = ok ? 'Der Stadtrat ist begeistert: Deine Stadt ist eine echte orientalische Stadt!' : (plus ? 'Der Stadtrat hat Einwände (siehe oben). Ändere deinen Plan und lass ihn nochmal prüfen.' : 'Bei den rot markierten Hinweisen stimmt dein Plan noch nicht. Ändere ihn und lass nochmal prüfen.');
    if (ok) markDone(c.dataset.sid, +c.dataset.i, c);
  };
  draw();
};

/* ================= Weitere Aufgabentypen ================= */
R2.multi = function (t, c) {
  const o = shuffle(t.o.map((x, i) => [...x, i]));
  c.insertAdjacentHTML('beforeend', `<div class="opts">${o.map(([x, v]) => `<button class="opt" data-v="${v}" aria-pressed="false">${x}</button>`).join('')}</div>`);
  $$('.opt', c).forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); $$('.opt', c).forEach(x => x.classList.remove('ok', 'bad')); });
  actions(c, () => {
    let ok = true; $$('.opt', c).forEach(b => { const on = b.getAttribute('aria-pressed') === 'true', v = b.dataset.v === '1'; if (on || v) { b.classList.toggle('ok', on === v); b.classList.toggle('bad', on !== v); } ok = ok && on === v; });
    return { ok, msg: ok ? 'Richtig – alle passenden Antworten gefunden! ' + (t.why || '') : 'Noch nicht ganz. Rot heißt: falsch angetippt oder eine richtige Antwort fehlt.' };
  }, () => $$('.opt', c).forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === '1'); b.classList.remove('bad'); if (b.dataset.v === '1') b.classList.add('ok'); }));
};
R2.findmap = function (t, c) {
  const list = t.find.filter(f => !f[2] || f[2] === LV[0]);
  let k = 0, wrong = 0;
  c.insertAdjacentHTML('beforeend', `<div class="findq"></div><div class="fig" style="margin:6px 0;padding:6px">${mapOrient({ plain: 1, pick: 1 })}</div><div class="fb" aria-live="polite"></div>`);
  const svg = $('svg', c);
  const ask = () => { $('.findq', c).innerHTML = k < list.length ? `Finde: <b>${list[k][1]}</b> <span class="hint">(${k + 1} von ${list.length})</span>` : '<b>Alle Länder gefunden!</b>'; };
  svg.addEventListener('click', e => {
    if (k >= list.length) return;
    const p = e.target.closest('path[data-i]'); if (!p) return;
    const f = $('.fb', c);
    if (p.dataset.i === list[k][0]) {
      $$(`path[data-i="${p.dataset.i}"]`, svg).forEach(x => x.setAttribute('fill', '#e2a043'));
      f.className = 'fb good'; f.textContent = `Richtig – das ist ${p.dataset.n}!`; k++;
      if (k === list.length) { f.textContent = wrong ? 'Geschafft! Alle Länder gefunden.' : 'Perfekt – alle Länder auf Anhieb gefunden!'; markDone(c.dataset.sid, +c.dataset.i, c); }
      ask();
    } else { wrong++; f.className = 'fb no'; f.textContent = p.dataset.n ? `Das ist ${p.dataset.n}. Versuch es noch einmal!` : 'Das ist nicht das gesuchte Land.'; p.setAttribute('fill', '#f3c9c2'); setTimeout(() => p.setAttribute('fill', '#f1e8d6'), 900); }
  });
  ask();
};
R2.label = function (t, c) {
  const ms = t.marks.filter(m => !m[3] || m[3] === LV[0]);
  const marks = ms.map(m => [m[0], 0, m[2]]);
  const fig = t.fig === 'city' ? citySVG({ marks }) : t.fig === 'mosque' ? mosqueSVG({ marks }) : houseSVG({ marks });
  const opts = [...new Set(ms.map(m => m[1]))].sort((a, b) => a.localeCompare(b, 'de'));
  c.insertAdjacentHTML('beforeend', `<div class="split"><div class="fig" style="margin:0;padding:6px">${fig}</div><div class="rows">${ms.map(m => `<label class="row"><span class="k">${m[0]}</span><select data-a="${m[1]}"><option value="">– wählen –</option>${opts.map(o => `<option>${o}</option>`).join('')}</select></label>`).join('')}</div></div>`);
  selCheck(c);
};

/* ================= Erkundungsbilder (Gemälde zum Antippen) ================= */
// Fundstellen: [Name, Erklärung, x1, y1, x2, y2, Markierung x, y] in Prozent – Reihenfolge = Prüfreihenfolge
const PH = {
  bazar: { src: 'img/bazar.jpg', alt: 'Überdachte Bazar-Gasse in Damaskus', spots: [
    ['Moschee am Ende der Gasse', 'Am Ende des Bazars siehst du Minarett und Kuppel der Hauptmoschee. Der Bazar liegt rund um die Moschee.', 53, 33, 62.5, 53, 57.5, 43],
    ['Goldschmied', 'Gold und Schmuck sind wertvoll und sauber – deshalb liegen die Goldschmiede nahe der Moschee.', 1, 10, 23, 96, 12, 46],
    ['Gewürzhändler', 'Gewürze duften gut und sind kostbar. Auch sie liegen oft nahe der Moschee.', 70, 62, 100, 100, 86, 76],
    ['Teppiche und Stoffe', 'Stoffe, Kissen und Teppiche findest du im mittleren Teil des Bazars.', 26, 33, 43, 92, 34, 56],
    ['Überdachte Gasse', 'Der Bazar ist überdacht. Durch kleine Öffnungen fällt Licht herein – unten bleibt es schattig und kühl.', 33, 0, 75, 32, 57, 13]
  ] },
  moschee: { src: 'img/moschee.jpg', alt: 'Innenhof einer Moschee mit Brunnen, Minarett und Kuppel', spots: [
    ['Schuhe vor dem Eingang', 'Bevor man den Gebetssaal betritt, zieht man die Schuhe aus.', 81, 73, 100, 85, 91, 79],
    ['Minarett', 'Vom Minarett ruft der Muezzin fünfmal am Tag zum Gebet – heute oft über Lautsprecher.', 19, 0, 27.5, 47, 23, 22],
    ['Kuppel', 'Die große Kuppel überspannt den Gebetssaal.', 66, 6, 97, 28, 81, 17],
    ['Brunnen für die Waschung', 'Am Brunnen waschen sich die Gläubigen vor dem Gebet Hände, Gesicht und Füße.', 27, 20, 56, 90, 41, 56],
    ['Eingang zum Gebetssaal', 'Im Gebetssaal beten die Gläubigen auf Teppichen, alle in Richtung Mekka. Eine Nische in der Wand, der Mihrab, zeigt die Richtung an.', 71, 33, 92, 73, 82, 55],
    ['Säulengänge (Arkaden)', 'Säulengänge umgeben den Innenhof und spenden Schatten.', 0, 28, 19.5, 78, 8, 50],
    ['Innenhof', 'Der große, offene Innenhof aus Marmor ist ein Ort der Ruhe und Begegnung.', 0, 84, 100, 100, 18, 91]
  ] },
  haus: { src: 'img/haus.jpg', alt: 'Innenhof eines traditionellen Hauses in Damaskus', spots: [
    ['Brunnen', 'Der Brunnen in der Mitte kühlt die Luft. Das Plätschern übertönt den Lärm der Stadt.', 46, 50, 73, 87, 59, 64],
    ['Dachterrasse', 'Vom Hof aus geht es hinauf aufs flache Dach. Im Sommer schläft man manchmal dort oben.', 54, 7, 66, 22, 60, 13],
    ['Zitronenbaum', 'Bäume spenden Schatten und Früchte. Im Hof ist es kühler als in der Gasse.', 0, 0, 25, 52, 12, 25],
    ['Iwan', 'Eine große, zum Hof offene Halle mit hohem Bogen. Im Sommer sitzt man hier im Schatten.', 68, 10, 98, 64, 84, 38],
    ['Fenster zum Hof', 'Alle Fenster und Türen zeigen zum Innenhof – nicht zur Gasse.', 25, 3, 54, 55, 40, 30],
    ['Familienleben im Hof', 'Hier trinkt die Familie Tee, die Kinder spielen. Von der Gasse aus kann niemand hineinsehen.', 4, 43, 42, 100, 22, 72],
    ['Steinboden mit Muster', 'Helle und dunkle Steine bilden ein Muster. Auch die Wände haben solche Streifen – typisch für Damaskus.', 42, 85, 100, 100, 80, 92]
  ] },
  quer: { src: 'img/haus_quer.jpg', alt: 'Querschnitt durch ein traditionelles Haus in Damaskus', spots: [
    ['Gasse', 'Die Gasse ist schmal und schattig. Von hier sieht man nur Mauern.', 0, 45, 11, 100, 6, 80],
    ['Fast fensterlose Außenmauer', 'Zur Gasse hin hat das Haus eine hohe Mauer mit nur einem winzigen Fenster weit oben. Niemand kann hineinschauen.', 11, 14, 22, 62, 16, 30],
    ['Eingang', 'Eine schlichte Holztür. Dahinter führt der Weg um eine Ecke in den Hof – so sieht niemand von der Gasse direkt hinein.', 16.5, 64, 21, 96, 18.7, 80],
    ['Wohnzimmer', 'Im Erdgeschoss empfängt die Familie Gäste mit Tee. Das Zimmer öffnet sich zum Hof.', 23, 57, 37, 93, 30, 75],
    ['Schlafzimmer', 'Im Obergeschoss liegen die Schlafzimmer. Ihre Fenster zeigen zum Innenhof.', 23, 20, 37, 53, 30, 40],
    ['Innenhof mit Brunnen', 'Das Herz des Hauses: Der Brunnen kühlt die Luft, der Zitronenbaum spendet Schatten.', 41, 50, 66, 93, 56, 78],
    ['Dachterrasse', 'Auf dem flachen Dach trocknet die Wäsche. Im Sommer sitzt oder schläft man hier oben.', 45, 2, 70, 18, 55, 12],
    ['Iwan', 'Eine große, zum Hof offene Halle mit hohem Bogen. Im Sommer sitzt man hier im Schatten.', 76, 42, 98, 92, 87, 62]
  ] }
};
function planFig(root) { root.innerHTML = `<div style="max-width:460px;margin:auto">${planSVG()}</div>`; return 'Grundriss von oben: Der Weg von der Tür in den Hof macht einen Knick.'; }
function photoExplore(name) {
  return root => {
    const P = PH[name], found = new Set();
    root.innerHTML = `<p style="margin:0 4px 8px;font-weight:700">Tippe ins Bild und entdecke ${P.spots.length} Dinge.</p><div class="detimg"><img src="${P.src}" alt="${P.alt}" draggable="false"><div class="detmarks"></div></div><div class="infobox"><span class="hint">Noch nichts entdeckt.</span></div>`;
    const box = $('.detimg', root), marks = $('.detmarks', root);
    box.addEventListener('click', e => {
      const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
      const d = P.spots.find(s => x >= s[2] && x <= s[4] && y >= s[3] && y <= s[5]);
      const ib = $('.infobox', root);
      if (!d) { ib.innerHTML = '<span class="hint">Hier gibt es nichts Neues. Probiere eine andere Stelle!</span>'; return; }
      ib.innerHTML = `<b>${d[0]}</b><span>${d[1]}</span>`;
      if (found.has(d[0])) return; found.add(d[0]);
      marks.insertAdjacentHTML('beforeend', `<span class="dm" style="left:${d[6]}%;top:${d[7]}%"><i></i><b>${d[0]}</b></span>`);
      $('.cap', root.parentNode).textContent = found.size === P.spots.length ? 'Alles entdeckt!' : `${found.size} von ${P.spots.length} entdeckt.`;
    });
    return `0 von ${P.spots.length} entdeckt.`;
  };
}
// Beschriftung direkt auf dem Gemälde
const PHOTO_MARKS = { house: { wand: [16, 32], tuer: [18.7, 80], hof: [56, 80], dach: [55, 12], iwan: [87, 62] }, moschee: { minarett: [23, 22], kuppel: [81, 17], hof: [18, 91], brunnen: [41, 56], saal: [82, 55] } };
const _label = R2.label;
R2.label = function (t, c) {
  if (t.fig !== 'mosque' && t.fig !== 'house') return _label(t, c);
  const PM = PHOTO_MARKS[t.fig === 'house' ? 'house' : 'moschee'], SRC = t.fig === 'house' ? 'img/haus_quer.jpg' : 'img/moschee.jpg';
  const ms = t.marks.filter(m => !m[3] || m[3] === LV[0]);
  const opts = [...new Set(ms.map(m => m[1]))].sort((a, b) => a.localeCompare(b, 'de'));
  c.insertAdjacentHTML('beforeend', `<div class="split"><div class="detimg" style="cursor:default"><img src="${SRC}" alt="Bild mit Nummern zum Beschriften"><div class="detmarks">${ms.map(m => { const p = PM[m[2]]; return `<span class="pm" style="left:${p[0]}%;top:${p[1]}%">${m[0]}</span>`; }).join('')}</div></div><div class="rows">${ms.map(m => `<label class="row"><span class="k">${m[0]}</span><select data-a="${m[1]}"><option value="">– wählen –</option>${opts.map(o => `<option>${o}</option>`).join('')}</select></label>`).join('')}</div></div>`);
  selCheck(c);
};

/* ================= Bilder ================= */
function picFig(src, alt, cap) { return root => { root.innerHTML = `<img class="pic" src="${src}" alt="${alt}">`; return cap; }; }
function wandelBilder(root) {
  root.innerHTML = `<div class="vn" id="vn"><img src="img/heute.jpg" alt="Damaskus heute (gemalt)"><div class="vnf"><img src="img/frueher.jpg" alt="Damaskus um 1900 (gemalt)"></div><span class="vnl vl">um 1900</span><span class="vnl vr">heute</span><div class="vnh"><i>◀ ▶</i></div></div><input type="range" id="vns" min="0" max="100" value="50" aria-label="Zwischen früher und heute wechseln" style="width:100%">`;
  const f = $('.vnf', root), h = $('.vnh', root), sl = $('#vns', root);
  const set = v => { f.style.clipPath = `inset(0 ${100 - v}% 0 0)`; h.style.left = v + '%'; };
  sl.oninput = () => set(+sl.value);
  const box = $('#vn', root); let drag = false;
  const mv = e => { const r = box.getBoundingClientRect(); const v = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)); sl.value = v; set(v); };
  box.addEventListener('pointerdown', e => { drag = true; box.setPointerCapture(e.pointerId); mv(e); });
  box.addEventListener('pointermove', e => { if (drag) mv(e); });
  box.addEventListener('pointerup', () => drag = false);
  set(50);
  return 'Schiebe den Regler: Damaskus um 1900 und heute, vom gleichen Hügel aus gemalt. Was ist gleich geblieben? Was ist neu? (So sieht die Stadt an einem friedlichen Tag aus.)';
}

/* ================= Stationen ================= */
const BX = {"station-4": "<div class=\"bx rekord\"><b>Rekord</b>Der größte Bazar von Damaskus, der Suq al-Hamidiyya, ist eine überdachte Einkaufsstraße von rund 600 m Länge.</div>", "station-5": "<div class=\"bx besser\"><b>Besserwisser</b>Die große Umayyaden-Moschee in Damaskus wurde vor über 1300 Jahren gebaut. Sie gehört zu den ältesten großen Moscheen der Welt.</div>", "station-6": "<div class=\"bx tipp\"><b>Tipp</b>Warum ist es im Innenhof kühler? Die hohen Mauern spenden Schatten, und das Wasser im Brunnen verdunstet. Beides kühlt die Luft.</div>"};
const ST = [
 { id: 'station-1', short: 'Wo liegt der Orient?', title: 'Wo liegt der Orient?', sub: 'Morgenland und Abendland',
   auftrag: 'Untersuche die Karte: Drücke die beiden Sonnen-Knöpfe und tippe Länder an. Lies dann den ersten Eintrag im Reisetagebuch. Finde heraus, warum der Orient „Morgenland“ heißt und welche Länder dazugehören.',
   notiz: `<p><b>Tag 1.</b> Gelandet in Damaskus! Auf dem Flug habe ich nachgelesen, woher das Wort <i>Orient</i> kommt. Schon die alten Römer nannten alle Länder östlich von Rom so. <i>Oriens</i> ist Latein und bedeutet „aufgehende Sonne“. Weil die Sonne im Osten aufgeht, heißt der Orient auch <b>Morgenland</b>. Europa liegt dagegen im Westen, wo die Sonne untergeht – das <b>Abendland</b>.</p>
   <p>Zum Orient zählt man heute Nordafrika von Marokko bis Ägypten mit der Sahara, den Nahen Osten mit Syrien, dem Libanon, Jordanien, Israel und Palästina, die Arabische Halbinsel, die Türkei, den Irak, den Iran und Afghanistan. So verschieden diese Länder sind: Sie haben eine ähnliche <b>Kultur</b>, und die meisten Menschen gehören derselben <b>Religion</b> an – dem <b>Islam</b>.</p>
   <p>Damaskus ist die Hauptstadt Syriens und etwa 5000 Jahre alt – eine der ältesten Städte der Welt. Sie liegt in einer trockenen Gegend am Fuß eines Berges. Ein Fluss, der Barada, bewässert eine große Oase, die Ghuta. Ohne dieses Wasser gäbe es die Stadt nicht.</p>`,
   result: `<ul><li><b>Orient</b> kommt vom lateinischen <i>oriens</i> = aufgehende Sonne. Er heißt auch <b>Morgenland</b>, Europa heißt <b>Abendland</b>.</li><li>Zum Orient gehören Nordafrika, der Nahe Osten, die Arabische Halbinsel, die Türkei, der Irak, der Iran und Afghanistan.</li><li>Die Länder haben eine ähnliche Kultur. Die meisten Menschen sind Muslime (Religion: Islam).</li><li><b>Damaskus</b>, die Hauptstadt Syriens, ist eine der ältesten Städte der Welt.</li></ul>`,
   figs: [orientFig],
   tasks: [
    { type: 'gap', q: 'Was hast du herausgefunden? Ergänze.', text: 'Der Orient ist das Land der {{aufgehenden}} Sonne. Weil von uns aus gesehen dort morgens die Sonne aufgeht, nennen wir den Orient auch {{Morgenland}}. Wir dagegen leben im {{Abendland}}. Die Länder des Orients haben eine ähnliche {{Kultur}}. Die meisten Menschen dort gehören derselben {{Religion}} an, dem {{Islam}}.', extra: ['untergehenden'] },
    { type: 'findmap', q: 'Finde die Länder auf der Karte. Tippe das richtige Land an.', find: [['SYR', 'Syrien – hier liegt Damaskus'], ['EGY', 'Ägypten'], ['SAU', 'Saudi-Arabien'], ['MAR', 'Marokko'], ['IRN', 'Iran', 'p'], ['TUR', 'Türkei', 'p']] },
    { type: 'sort', q: 'Gehört das Land zum Orient?', cats: ['gehört zum Orient', 'gehört nicht zum Orient'], items: [['Syrien', 0], ['Ägypten', 0], ['Marokko', 0], ['Saudi-Arabien', 0], ['Deutschland', 1], ['Spanien', 1], ['Italien', 1], ['Polen', 1]] },
    { type: 'mc', q: 'Warum gibt es Damaskus schon so lange an genau dieser Stelle?', o: ['Ein Fluss bewässert eine große Oase – dort gibt es Wasser mitten in einer trockenen Gegend.', 'Weil dort besonders viel Schnee fällt.', 'Weil Damaskus direkt am Meer liegt.', 'Weil dort niemand anders wohnen wollte.'], a: 0 },
    { type: 'mc', lv: 'p', q: 'Warum nennt man Europa auch „Abendland“?', o: ['Von Damaskus aus gesehen geht die Sonne im Westen unter – dort liegt Europa.', 'Weil es in Europa früher dunkel wird.', 'Weil man in Europa abends isst.', 'Weil Europa im Osten liegt.'], a: 0 }
   ] },
 { id: 'station-2', short: 'Bilder-Detektiv', title: 'Woran erkennst du eine orientalische Stadt?', sub: 'Ein Blick in die Gasse',
   auftrag: 'Du stehst mitten in einer Gasse der Altstadt. Suche im Bild nach Dingen, an denen du erkennst, dass du nicht in einer deutschen Stadt bist. Tippe sie an – zu jedem Fund erfährst du etwas.',
   result: `<ul><li><b>Moscheen</b> mit <b>Minarett</b> (Turm) und <b>Kuppel</b> prägen das Stadtbild.</li><li>Im <b>Bazar</b> reihen sich viele kleine Läden in engen Gassen.</li><li>Die <b>Gassen</b> sind eng und verwinkelt – Autos passen kaum hindurch.</li><li>Die Häuser haben <b>Flachdächer</b>. Zur Gasse hin zeigen sie hohe Mauern mit wenigen Fenstern.</li></ul>`,
   figs: [],
   tasks: [
    { type: 'detektiv', q: 'Finde alle sechs Merkmale im Bild oben.' },
    { type: 'sort', q: 'Typisch für eine Altstadt im Orient – oder für eine Altstadt bei uns in Deutschland?', cats: ['Altstadt im Orient', 'Altstadt in Deutschland'], items: [['Minarett', 0], ['Kirchturm mit Glocken', 1], ['Bazar mit vielen kleinen Läden', 0], ['Marktplatz mit Rathaus', 1], ['Flachdächer', 0], ['spitze Ziegeldächer', 1], ['Häuser mit Innenhof', 0], ['Fachwerkhäuser mit Fenstern zur Straße', 1]] },
    { type: 'mc', q: 'Warum sind die Gassen in der Altstadt so eng?', o: ['Sie wurden lange vor dem Auto gebaut – für Fußgänger, Esel und Kamele.', 'Weil man Baumaterial sparen wollte.', 'Damit die Autos langsam fahren.', 'Weil es ein Gesetz gegen breite Straßen gibt.'], a: 0 }
   ] },
 { id: 'station-3', short: 'Die Altstadt', title: 'Die Altstadt von oben', sub: 'Das Modell der orientalischen Stadt',
   auftrag: 'Stell dir vor, du schwebst mit einem Ballon über der Altstadt. Tippe nacheinander alle Teile der Stadt an und lies, was du dort entdeckst. Finde heraus: Was liegt in der Mitte? Was liegt am Rand? Was liegt vor der Mauer?',
   result: `<ul><li>Im <b>Mittelpunkt</b> liegt die <b>Hauptmoschee</b>. Rund um sie liegt der <b>Bazar</b> – das Zentrum von Handel und Handwerk.</li><li>Darum herum liegen die <b>Wohnviertel</b> mit engen <b>Sackgassen</b>. Jedes Viertel hat ein <b>Subzentrum</b> mit Moschee, kleinem Bazar und Bad. Die Menschen lebten getrennt nach Religion und Herkunft.</li><li>Eine <b>Stadtmauer</b> mit Toren schützte die Stadt. An der Mauer liegt die <b>Zitadelle</b>.</li><li><b>Vor den Toren</b>: Friedhöfe (getrennt nach Religion) und ländliche Märkte.</li></ul>`,
   figs: [picFig('img/altstadt.jpg', 'Die Altstadt von Damaskus von oben (gemalt)', 'So könnte die Altstadt von oben aussehen: Moschee, überdachter Bazar, Häuser mit Innenhöfen, enge Gassen und die Stadtmauer. Findest du alles wieder?'), cityFig],
   tasks: [
    { type: 'label', q: 'Wie heißen die Teile der Stadt? Ordne zu.', fig: 'city', marks: [[1, 'Hauptmoschee', 'moschee'], [2, 'Bazar', 'bazar'], [3, 'Wohnviertel', 'wohn'], [4, 'Stadtmauer mit Toren', 'mauer'], [5, 'Zitadelle', 'zitadelle'], [6, 'Subzentrum', 'sub', 'p'], [7, 'Friedhof', 'friedm', 'p'], [8, 'Ländliche Märkte', 'markt', 'p']] },
    { type: 'mc', q: 'Was liegt im Mittelpunkt der traditionellen orientalischen Stadt?', o: ['die Hauptmoschee mit dem Bazar', 'das Rathaus', 'die Zitadelle', 'ein großer Park'], a: 0 },
    { type: 'mc', q: 'Wie lebten die Menschen in den Wohnvierteln der Altstadt?', o: ['getrennt nach ihrer Religion und Herkunft', 'getrennt nach ihrem Alter', 'getrennt nach ihrem Beruf als Lehrer oder Arzt', 'alle durcheinander'], a: 0 },
    { type: 'multi', q: 'Wozu dienten die engen, verwinkelten Gassen? Es sind mehrere Antworten richtig.', o: [['Schutz vor Feinden', 1], ['Schatten und Schutz vor der Hitze', 1], ['Platz für Autos und Busse', 0], ['Schutz vor Überschwemmungen', 0]] },
    { type: 'gap', lv: 'p', q: 'Ergänze.', text: 'Im Zentrum der Stadt liegt die {{Hauptmoschee}}. Rund um sie liegt der {{Bazar|Suq|Souk}}. Die Wohnviertel haben viele {{Sackgassen|Sackgasse}}. Jedes Viertel hat ein eigenes {{Subzentrum}} mit kleiner Moschee und Bad. Die Stadt ist von einer {{Stadtmauer|Mauer}} umgeben. Die Friedhöfe liegen {{außerhalb|vor der Stadtmauer|vor den Toren}} der Stadtmauer.' }
   ] },
 { id: 'station-4', bx: BX['station-4'], short: 'Im Bazar', title: 'Unterwegs im Bazar', sub: 'Handel und Handwerk',
   auftrag: 'Spaziere durch den Bazar: Tippe ins Bild und entdecke, was es hier gibt. Lies dann den Tagebucheintrag und schau dir den Plan an. Finde heraus, nach welcher Regel die Läden angeordnet sind.',
   notiz: `<p><b>Tag 2.</b> Heute habe ich mich im Bazar verlaufen – und es war wunderbar! Die Leute hier sagen <i>Suq</i> dazu, manche schreiben <i>Souk</i>. Es ist ein Gewirr aus überdachten Gassen, und jede Gasse hat ihr eigenes Handwerk: In der einen glitzert Goldschmuck, in der nächsten duftet es nach Zimt und Weihrauch, dann kommen die Stoffhändler.</p>
   <p>Mir fällt eine Ordnung auf: Je näher ich der großen Moschee komme, desto wertvoller und sauberer sind die Waren – Gold, Bücher, Duftstoffe. Ganz am Rand, bei den Stadttoren, hämmern die Schmiede, und es stinkt nach den Gerbereien, wo Tierhäute zu Leder verarbeitet werden. Auch die Färbereien mit ihren Farbbottichen liegen dort.</p>
   <p>Ein Händler erklärt mir: „Zur Moschee kommen jeden Tag viele Menschen. Wer zum Gebet geht, kauft unterwegs ein. Deshalb liegt der Bazar mitten in der Stadt.“ Händler von weit her übernachteten früher mit ihren Tieren und Waren in einer <b>Karawanserei</b>, einer großen Herberge mit Innenhof.</p>`,
   result: `<ul><li>Der <b>Bazar</b> (Suq, Souk) ist der Markt der Altstadt – das Zentrum von Handel und Handwerk.</li><li>Jede Ware hat ihre eigene Gasse. Wertvolle, saubere Waren liegen <b>nahe der Moschee</b>; laute und stinkende Werkstätten wie <b>Gerbereien</b>, <b>Färbereien</b> und <b>Schmieden</b> liegen am <b>Rand</b>.</li><li>Fremde Händler übernachteten in der <b>Karawanserei</b>.</li></ul>`,
   figs: [photoExplore('bazar'), bazarFig],
   tasks: [
    { type: 'sort', lv: 'b', q: 'Wo im Bazar findest du diese Läden und Werkstätten?', cats: ['nahe der Moschee', 'am Rand, nahe den Toren'], items: [['Goldschmuck', 0], ['Bücher', 0], ['Duftstoffe und Weihrauch', 0], ['Gerberei (Leder wird bearbeitet – es stinkt)', 1], ['Färberei (Stoffe werden gefärbt)', 1], ['Schmiede (laut!)', 1]] },
    { type: 'sort', lv: 'p', q: 'Ordne die Läden und Werkstätten den drei Zonen des Bazars zu.', cats: ['1 nahe der Moschee', '2 dazwischen', '3 am Rand, nahe den Toren'], items: [['Goldschmuck', 0], ['Bücher', 0], ['Duftstoffe und Weihrauch', 0], ['Stoffe und Kleidung', 1], ['Teppiche', 1], ['Haushaltswaren', 1], ['Gerberei', 2], ['Färberei', 2], ['Schmiede', 2]] },
    { type: 'mc', q: 'Welche Regel hast du entdeckt?', o: ['Je wertvoller und sauberer die Ware, desto näher liegt sie an der Moschee.', 'Die billigsten Waren liegen in der Mitte.', 'Die Läden sind nach dem Alphabet geordnet.', 'Die Läden stehen ganz zufällig.'], a: 0 },
    { type: 'mc', q: 'Welches Wort bedeutet NICHT „Markt“?', o: ['Karawanserei', 'Bazar', 'Suq', 'Souk'], a: 0, why: 'Eine Karawanserei ist eine Herberge für Händler und ihre Tiere.' },
    { type: 'mc', lv: 'p', q: 'Warum liegt der Bazar mitten in der Stadt, rund um die Hauptmoschee?', o: ['Zur Moschee kommen täglich viele Menschen – das sind viele Kunden.', 'Weil dort am meisten Platz war.', 'Weil die Moschee den Bazar bewacht.', 'Weil dort keine Menschen wohnen wollten.'], a: 0 }
   ] },
 { id: 'station-5', bx: BX['station-5'], short: 'Die Moschee', title: 'Die Moschee', sub: 'Glaube im Alltag',
   auftrag: 'Du stehst im Innenhof einer Moschee. Tippe ins Bild und finde heraus, wozu die einzelnen Teile dienen. Lies danach den Tagebucheintrag: Wer ruft zum Gebet, und welcher Tag ist der wichtigste der Woche?',
   notiz: `<p><b>Tag 3, Freitag.</b> Kurz vor Mittag wird es in der Altstadt plötzlich still – viele Läden im Bazar schließen. Vom Minarett ertönt der Gebetsruf des <b>Muezzins</b>. Das passiert fünfmal am Tag, aber heute ist es besonders voll: Freitag ist für Muslime der wichtigste Tag der Woche. Mittags treffen sich viele Gläubige zum <b>Freitagsgebet</b> in der Hauptmoschee.</p>
   <p>Bevor ich den Innenhof betreten darf, ziehe ich meine Schuhe aus. Am Brunnen waschen sich die Gläubigen vor dem Gebet. Gleich neben der Moschee entdecke ich ein altes Gebäude mit Innenhof: eine <b>Medrese</b> – eine islamische Schule, in der früher der Koran und andere Fächer gelehrt wurden.</p>`,
   result: `<ul><li>Die <b>Moschee</b> ist das Gebetshaus der Muslime. Typisch sind <b>Minarett</b>, <b>Kuppel</b> über dem Gebetssaal, großer <b>Innenhof</b> und <b>Brunnen</b> für die Waschung vor dem Gebet.</li><li>Der <b>Muezzin</b> ruft fünfmal am Tag zum Gebet.</li><li>Der wichtigste Tag der Woche ist der <b>Freitag</b> mit dem Freitagsgebet.</li><li>Neben großen Moscheen gibt es oft eine <b>Medrese</b>, eine islamische Schule.</li></ul>`,
   figs: [photoExplore('moschee')],
   tasks: [
    { type: 'label', q: 'Beschrifte die Moschee.', fig: 'mosque', marks: [[1, 'Minarett', 'minarett'], [2, 'Kuppel', 'kuppel'], [3, 'Innenhof', 'hof'], [4, 'Brunnen für die Waschung', 'brunnen'], [5, 'Gebetssaal', 'saal', 'p']] },
    { type: 'mc', q: 'Wer ruft die Gläubigen zum Gebet?', o: ['der Muezzin', 'die Medina', 'der Minarettin', 'der Muslim'], a: 0 },
    { type: 'mc', q: 'Welcher Tag ist für Muslime der wichtigste Tag der Woche?', o: ['Freitag', 'Samstag', 'Sonntag', 'Montag'], a: 0, why: 'Am Freitagmittag ist das gemeinsame Freitagsgebet.' },
    { type: 'multi', q: 'Was gehört typisch zu einer Moschee? Es sind mehrere Antworten richtig.', o: [['Minarett', 1], ['Innenhof', 1], ['Brunnen für die Waschung', 1], ['Glockenturm', 0]] },
    { type: 'mc', lv: 'p', q: 'Wie heißt die islamische Schule, die oft neben einer großen Moschee liegt?', o: ['Medrese', 'Karawanserei', 'Zitadelle', 'Hammam'], a: 0 }
   ] },
 { id: 'glaube', short: 'Glaube und Alltag', title: 'Glaube und Alltag', sub: 'Die fünf Säulen und ein Tag mit Lina', notizTitel: 'Ein Brief von Lina', notizFirst: 1,
   auftrag: 'Lina aus Damaskus hat dir einen Brief geschrieben. Lies ihn und erkunde die fünf Säulen. Vergleiche dann Linas Tag mit dem Tag von Mia aus Thüringen. Finde heraus: Was ist anders – und was ist gleich?',
   notiz: `<p>Hallo! Ich heiße Lina, bin 12 Jahre alt und wohne mit meiner Familie in der Altstadt von Damaskus. Wir sind Muslime. Unser Glaube hat fünf wichtige Regeln, die <b>fünf Säulen des Islam</b>. Sie tragen den Glauben wie Säulen ein Dach: das <b>Glaubensbekenntnis</b>, das <b>Gebet</b> fünfmal am Tag, die <b>Abgabe für Arme</b>, das <b>Fasten im Ramadan</b> und die <b>Pilgerfahrt nach Mekka</b>. Im Ramadan fasten die Erwachsenen einen Monat lang tagsüber. Abends essen wir alle zusammen – das ist jeden Abend wie ein kleines Fest. Ich muss noch nicht fasten, aber manchmal probiere ich es einen Tag lang.</p>
   <p>Unser heiliges Buch ist der <b>Koran</b>. „Allah“ ist übrigens einfach das arabische Wort für Gott – auch die Christen hier in Damaskus sagen Allah. In meiner Klasse ist auch ein christliches Mädchen. Wir haben herausgefunden, dass wir viel gemeinsam haben: Christen und Muslime glauben beide an einen einzigen Gott, beide beten, beide sollen armen Menschen helfen, und beide erzählen von Abraham. Jesus ist bei uns ein wichtiger Prophet. Für Christen ist er Gottes Sohn. Ihr feiert Weihnachten und Ostern, wir das Zuckerfest am Ende des Ramadan und das Opferfest.</p>
   <p>Schreib mir, wie dein Tag aussieht! Deine Lina</p>`,
   result: `<ul><li>Die <b>fünf Säulen des Islam</b>: Glaubensbekenntnis, Gebet (fünfmal am Tag), Abgabe für Arme, Fasten im Ramadan, Pilgerfahrt nach Mekka.</li><li><b>Islam und Christentum</b> haben viel gemeinsam: Beide glauben an einen einzigen Gott, beten, helfen Armen und erzählen von Abraham.</li><li><b>Unterschiede</b>: Koran und Moschee, Freitagsgebet, Ramadan – Bibel und Kirche, Sonntagsgottesdienst, Fastenzeit vor Ostern. Für Christen ist Jesus Gottes Sohn, für Muslime ein Prophet.</li><li>In Syrien sind Freitag und Samstag frei, bei uns Samstag und Sonntag.</li></ul>`,
   figs: [picFig('img/lina_mia.jpg', 'Lina in Damaskus schreibt einen Brief, Mia in Thüringen liest ihn (gemalt)', 'Lina in Damaskus und Mia in Thüringen schreiben sich Briefe.'), saeulenFig, tagFig],
   tasks: [
    { type: 'match', lv: 'b', q: 'Was bedeuten die fünf Säulen? Ordne zu.', rows: [['Glaubensbekenntnis', 'Es gibt keinen Gott außer Gott, und Mohammed ist sein Gesandter.'], ['Gebet', 'fünfmal am Tag, in Richtung Mekka'], ['Abgabe für Arme', 'Wer genug hat, gibt einen Teil ab.'], ['Fasten im Ramadan', 'tagsüber nichts essen und trinken'], ['Pilgerfahrt', 'einmal im Leben nach Mekka reisen']], opts: ['Es gibt keinen Gott außer Gott, und Mohammed ist sein Gesandter.', 'fünfmal am Tag, in Richtung Mekka', 'Wer genug hat, gibt einen Teil ab.', 'tagsüber nichts essen und trinken', 'einmal im Leben nach Mekka reisen'] },
    { type: 'match', lv: 'p', q: 'Die fünf Säulen haben arabische Namen. Ordne zu.', rows: [['Schahada', 'Glaubensbekenntnis'], ['Salat', 'Gebet'], ['Zakat', 'Abgabe für Arme'], ['Saum', 'Fasten im Ramadan'], ['Haddsch', 'Pilgerfahrt nach Mekka']], opts: ['Glaubensbekenntnis', 'Gebet', 'Abgabe für Arme', 'Fasten im Ramadan', 'Pilgerfahrt nach Mekka'] },
    { type: 'sort', lv: 'b', q: 'Islam, Christentum oder beide?', cats: ['Islam', 'Christentum', 'beide'], items: [['Koran', 0], ['Bibel', 1], ['Moschee', 0], ['Kirche', 1], ['Fasten im Ramadan', 0], ['Weihnachten und Ostern', 1], ['glauben an einen einzigen Gott', 2], ['beten', 2]] },
    { type: 'sort', lv: 'p', q: 'Islam, Christentum oder beide?', cats: ['Islam', 'Christentum', 'beide'], items: [['Koran', 0], ['Bibel', 1], ['Muezzin ruft zum Gebet', 0], ['Glocken läuten', 1], ['Freitagsgebet', 0], ['Sonntagsgottesdienst', 1], ['Jesus ist Gottes Sohn', 1], ['Mohammed ist der Gesandte Gottes', 0], ['Zuckerfest', 0], ['glauben an einen einzigen Gott', 2], ['Armen helfen', 2], ['erzählen von Abraham', 2]] },
    { type: 'mc', q: 'Was bedeutet das Wort „Allah“?', o: ['Es ist das arabische Wort für Gott.', 'Es ist der Name eines Propheten.', 'Es ist der Name einer Moschee.', 'Es heißt „Gebet“.'], a: 0, why: 'Auch arabische Christen sagen „Allah“, wenn sie Gott meinen.' },
    { type: 'sort', q: 'Lina, Mia oder beide?', cats: ['Lina (Damaskus)', 'Mia (Thüringen)', 'beide'], items: [['Schule von Sonntag bis Donnerstag', 0], ['Schule von Montag bis Freitag', 1], ['Freitag ist frei.', 0], ['Sonntag ist frei.', 1], ['Mittagessen am Nachmittag ist die wichtigste Mahlzeit mit der ganzen Familie.', 0], ['geht zur Schule und macht Hausaufgaben', 2], ['besucht am Wochenende die Großeltern', 2]] },
    { type: 'gap', lv: 'p', q: 'Ergänze ohne Hilfe.', text: 'Die fünf Säulen des Islam sind: das {{Glaubensbekenntnis}}, das {{Gebet}} fünfmal am Tag, die Abgabe für {{Arme|Bedürftige}}, das {{Fasten}} im Monat Ramadan und die {{Pilgerfahrt}} nach Mekka.' }
   ] },
 { id: 'station-6', bx: BX['station-6'], short: 'Wohnen', title: 'Wohnen in der Altstadt', sub: 'Häuser mit Innenhof und Sackgassen',
   auftrag: 'Eine Familie lädt dich zum Tee in ihren Innenhof ein! Tippe ins Bild und entdecke, wie sie wohnt. Schau dir dann im Querschnitt an, wie das Haus von der Gasse aus aussieht. Überlege: Warum ist es so gebaut?',
   notiz: `<p><b>Tag 4.</b> Von der Gasse aus sah das Haus fast unfreundlich aus: eine hohe Mauer, kaum Fenster, eine kleine Holztür. Hinter der Tür ging es um eine Ecke – und plötzlich stand ich in einem Paradies! Ein Innenhof mit Brunnen, Zitronenbaum und bunten Fliesen, rundherum die Zimmer. Es war viel kühler als draußen. Die Familie erzählt: „Unser Leben findet im Hof statt. Von der Gasse soll niemand hineinsehen können.“</p>
   <p>Auf dem Weg dorthin bin ich zweimal in einer Sackgasse gelandet. Die Gassen gehören fast nur den Familien, die dort wohnen – Fremde verirren sich kaum hinein.</p>`,
   result: `<ul><li>Die Häuser sind nach <b>innen</b> gebaut: Alle Räume öffnen sich zu einem schattigen <b>Innenhof</b> mit Brunnen und Bäumen.</li><li>Zur Gasse hin zeigen sie hohe, fast <b>fensterlose Mauern</b> – sie wirken <b>abweisend</b>. Ein Eingang mit <b>Knick</b> verhindert Blicke ins Haus.</li><li>Die Wohnviertel haben viele <b>Sackgassen</b>. Sie schützen Ruhe und Privatsphäre der Bewohner.</li></ul>`,
   figs: [photoExplore('haus'), photoExplore('quer'), planFig],
   tasks: [
    { type: 'maze', q: 'Finde vom Bazar den Weg nach Hause durch die Sackgassen! Tippe auf eine Stelle in deiner Gasse oder benutze die Pfeile.', w: 8, h: 6, seed: 5 },
    { type: 'sort', q: 'Passt das zu einem traditionellen Haus in der orientalischen Altstadt?', cats: ['passt', 'passt nicht'], items: [['Innenhof mit Brunnen', 0], ['hohe, fast fensterlose Mauern zur Gasse', 0], ['Flachdach', 0], ['Eingang mit Knick', 0], ['prunkvolle Fassade mit großen Fenstern', 1], ['Vorgarten zur Straße', 1]] },
    { type: 'mc', q: 'Warum wirken die Häuser von außen so abweisend?', o: ['Das Familienleben soll vor fremden Blicken geschützt sein.', 'Weil den Menschen Fenster zu teuer waren.', 'Weil die Häuser noch nicht fertig gebaut sind.', 'Weil im Haus niemand wohnt.'], a: 0 },
    { type: 'multi', q: 'Wodurch sind die Wohnviertel geprägt? Es sind mehrere Antworten richtig.', o: [['Sackgassen', 1], ['eigene kleine Zentren (Subzentren)', 1], ['Viertel getrennt nach Religion und Herkunft', 1], ['breite Durchgangsstraßen', 0]] },
    { type: 'label', lv: 'p', q: 'Beschrifte den Querschnitt durch das Haus.', fig: 'house', marks: [[1, 'fensterlose Außenmauer', 'wand'], [2, 'Eingang', 'tuer'], [3, 'Innenhof', 'hof'], [4, 'Flachdach', 'dach'], [5, 'Iwan', 'iwan']] }
   ] },
 { id: 'station-7', short: 'Wandel', title: 'Die Stadt verändert sich', sub: 'Vom klassischen Modell bis heute',
   auftrag: 'Vergleiche die drei Stadtpläne: früher, im Übergang und heute. Lies den Tagebucheintrag. Finde heraus, was sich verändert hat und warum.',
   notiz: `<p><b>Tag 5.</b> Heute bin ich mit dem Taxi aus der Altstadt hinausgefahren – und war in einer anderen Welt: breite Straßen, Stau, Hochhäuser, Einkaufszentren. Ein Lehrer erklärt mir die Geschichte: „Früher endete die Stadt an der Mauer. Waren kamen auf Eseln und Kamelen. Als Autos und Lastwagen kamen, brauchte man breite Straßen. Eine wurde sogar mitten durch die Altstadt gebaut.“</p>
   <p>Vor der Mauer entstanden Geschäftsstraßen mit Waren aus Europa, Werkstätten und Tankstellen, später moderne Geschäftsviertel, neue Wohnviertel, Villen und Industriegebiete. „Wer mehr Geld hat, möchte modern wohnen“, sagt er. „Und viele Menschen ziehen vom Land in die Stadt, weil sie hier Arbeit suchen. Das nennt man <b>Landflucht</b>. Deshalb wächst die Stadt immer weiter – und der Verkehr auch.“ Die Altstadt aber ist geblieben: Seit 1979 gehört sie zum Weltkulturerbe.</p>
   <p>Der Lehrer wird kurz still. „Seit 2011 gab es in Syrien viele Jahre Krieg. Viele Menschen mussten fliehen, auch nach Deutschland. Unsere Altstadt hatte Glück: Sie ist größtenteils erhalten geblieben. Andere Teile des Landes sind stark zerstört.“</p>`,
   result: `<ul><li>Die <b>Altstadt</b> bleibt innerhalb der Mauern weitgehend erhalten.</li><li>Außerhalb entstehen <b>moderne Geschäftsviertel</b>, <b>neue Wohnviertel</b>, <b>Villenviertel</b> und <b>Industriegebiete</b>.</li><li><b>Gründe:</b> Autos und Lastwagen brauchen breite Straßen; westliche Lebensweise, mehr Wohlstand, höhere Ansprüche ans Wohnen.</li><li><b>Probleme heute:</b> viel Verkehr und <b>Landflucht</b>.</li></ul>`,
   figs: [wandelBilder, wandelFig],
   tasks: [
    { type: 'order', q: 'Bringe die Entwicklung der Stadt in die richtige Reihenfolge.', items: ['Alles liegt innerhalb der Stadtmauer: Moschee, Bazar, Wohnviertel.', 'Eine breite Straße wird durch die Altstadt gebaut. Vor der Mauer entstehen Geschäftsstraßen und Tankstellen.', 'Die Altstadt ist nur noch ein kleiner Teil. Rundherum liegen Geschäftsviertel, Hochhäuser, Vororte und Industrie.'] },
    { type: 'sort', q: 'Früher oder heute?', cats: ['früher', 'heute'], items: [['Waren werden mit Eseln und Kamelen transportiert.', 0], ['Lastwagen bringen die Waren.', 1], ['Die Stadt endet an der Stadtmauer.', 0], ['Die Stadt wächst weit über die Mauer hinaus.', 1], ['Bauern verkaufen auf Märkten vor den Toren.', 0], ['Moderne Geschäfte und Einkaufszentren außerhalb der Altstadt', 1]] },
    { type: 'multi', q: 'Warum hat sich die Stadt verändert? Es sind mehrere Antworten richtig.', o: [['Autos und Lastwagen brauchen breite Straßen.', 1], ['Einfluss der westlichen Lebensweise', 1], ['Mehr Wohlstand – höhere Ansprüche ans Wohnen', 1], ['Die Moscheen wurden abgerissen.', 0]] },
    { type: 'multi', lv: 'p', q: 'Mit welchen Problemen kämpfen viele Städte im Orient heute? Es sind mehrere Antworten richtig.', o: [['Verkehr', 1], ['Landflucht', 1], ['Stadtflucht', 0], ['Überalterung', 0]], why: 'Landflucht: Viele Menschen ziehen vom Land in die Stadt, weil sie dort Arbeit suchen.' }
   ] },
 { id: 'station-8', short: 'Stadtplaner', title: 'Baue deine orientalische Stadt', sub: 'Jetzt bist du der Stadtplaner',
   auftrag: 'Der Stadtrat von Damaskus braucht deine Hilfe: Plane eine traditionelle orientalische Stadt! Setze alle Gebäude auf die richtigen Plätze. Dann prüft der Stadtrat deinen Plan.',
   result: `<p>Du hast eine traditionelle orientalische Stadt geplant: <b>Hauptmoschee</b> in der Mitte, rundherum der <b>Bazar</b> – wertvolle Waren innen, laute und stinkende Werkstätten außen –, dann die <b>Wohnviertel</b>, die <b>Stadtmauer</b> mit der <b>Zitadelle</b> und vor den Toren <b>Friedhof</b> und <b>ländlicher Markt</b>.</p>`,
   figs: [],
   tasks: [
    { type: 'planer', q: 'Tippe zuerst ein Gebäude an, dann einen freien Platz. Tippe ein gesetztes Gebäude an, um es wieder wegzunehmen.' }
   ] },
 { id: 'station-9', short: 'Forscher-Prüfung', title: 'Die Forscher-Prüfung', sub: 'Dein Weg zum Diplom', final: 1,
   auftrag: 'Zeig, was du auf deiner Forschungsreise herausgefunden hast. Wenn du alle Fragen richtig beantwortet hast, bekommst du dein Forscher-Diplom!',
   result: '',
   figs: [],
   tasks: [
    { type: 'mc', q: 'Wie oft am Tag beten gläubige Muslime?', o: ['fünfmal', 'einmal', 'dreimal', 'siebenmal'], a: 0 },
    { type: 'mc', q: 'Welche Religion bestimmt das Leben in einer orientalischen Stadt besonders stark?', o: ['der Islam', 'das Christentum', 'das Judentum', 'der Buddhismus'], a: 0 },
    { type: 'multi', q: 'Wodurch sind orientalische Städte seit alters her geprägt? Es sind mehrere Antworten richtig.', o: [['Handel', 1], ['Islam', 1], ['heißes Klima', 1], ['Schneereichtum', 0]] },
    { type: 'mc', q: 'Wie wirken die Wohnhäuser in der Altstadt von außen?', o: ['eher abweisend', 'besonders prächtig', 'offen und einladend', 'bunt bemalt'], a: 0 },
    { type: 'multi', q: 'Was gehört zum Haus in der Altstadt? Es sind mehrere Antworten richtig.', o: [['Innenhof', 1], ['abweisende Mauern zur Gasse', 1], ['prunkvolle Fassade', 0], ['großer Vorgarten', 0]] },
    { type: 'mc', q: 'Was ist mit den traditionellen Städten passiert?', o: ['Sie wurden durch moderne Stadtteile ergänzt.', 'Sie sind verschwunden.', 'Sie wurden alle abgerissen.', 'Sie sind unverändert geblieben.'], a: 0 },
    { type: 'mc', lv: 'p', q: 'Was ist ein Subzentrum?', o: ['das kleine Zentrum eines Wohnviertels mit Moschee, kleinem Bazar und Bad', 'eine U-Bahn-Station', 'der Teil der Zitadelle, in dem der Herrscher wohnt', 'ein Friedhof vor der Stadt'], a: 0 },
    { type: 'gap', lv: 'p', q: 'Kannst du es ohne Hilfe? Ergänze.', text: 'Der Turm einer Moschee heißt {{Minarett}}. Von dort ruft der {{Muezzin}} zum Gebet. Der Markt heißt {{Bazar|Suq|Souk}}. Händler übernachteten in einer {{Karawanserei}}.' }
   ] }
];

/* ================= Aufgaben-Engine ================= */
const key = (sid, i) => sid + ':' + LV + ':' + i;
function markDone(sid, i, card) { DONE[key(sid, i)] = 1; store.set('done', DONE); card.classList.add('done'); updateNav(); }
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
const STAMP = (big) => `<svg class="stamp ${big ? 'big' : ''}" viewBox="0 0 120 120" aria-label="Erforscht"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="2"/><path id="stp" d="M11,60 a49 49 0 0 1 98 0" fill="none"/><text font-family="Fredoka,Nunito" font-weight="600" font-size="15" fill="currentColor" letter-spacing="1.5"><textPath href="#stp" startOffset="50%" text-anchor="middle">ERFORSCHT</textPath></text><path d="M36,66 l16,16 l32,-32" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const done = s => { const k = stars(s); return k.n > 0 && k.d === k.n; };
const totalStars = () => ST.reduce((a, s) => a + stars(s).k, 0);
function updateNav() {
  const cur = location.hash.slice(1);
  const next = ST.findIndex(s => !done(s));
  $('#chips').innerHTML = ST.map((s, i) => `<a href="#${s.id}" class="${s.id === cur ? 'cur' : ''} ${done(s) ? 'full' : ''}"><b>${i + 1}</b>${s.short}</a>`).join('');
  $$('.lv button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === LV));
  const curA = $('#chips a.cur'), ch = $('#chips'); if (curA) ch.scrollLeft = curA.offsetLeft - ch.offsetLeft - (ch.clientWidth - curA.offsetWidth) / 2;
  const hs = $('#herostars'); if (hs) hs.textContent = `${totalStars()} von ${ST.length * 3} Sternen`;
  const sk = $('#skstars'); if (sk) { const s = ST.find(x => x.id === cur); if (s) { const k = stars(s); sk.innerHTML = [1, 2, 3].map(n => STAR(n <= k.k)).join('') + ` <span class="hint">${k.d} von ${k.n} Aufgaben</span>`; showResult(s); } }
}
function showResult(s) {
  const box = $('#result'); if (!box) return;
  if (!done(s)) { box.className = 'result locked'; box.innerHTML = `<div><b>Das hast du herausgefunden</b><span>Löse alle Aufgaben dieser Station – dann erscheint hier dein Ergebnis mit dem Stempel „Erforscht“.</span></div>`; return; }
  if (s.final) {
    const miss = ST.filter(x => !x.final && !done(x)).map(x => ST.indexOf(x) + 1);
    if (miss.length) { box.className = 'result locked'; box.innerHTML = `<div><b>Fast geschafft!</b><span>Du hast die Prüfung bestanden. Für dein Forscher-Diplom fehlt dir noch der Stempel „Erforscht“ bei Station ${miss.join(', ')}.</span></div>`; return; }
    box.className = 'result open'; window.lwFertig&&lwFertig(); box.innerHTML = `<div class="finwrap">${diplomHTML()}</div>`; bindDiplom(); return;
  }
  box.className = 'result open'; box.innerHTML = `<div class="rtext"><h3>Das hast du herausgefunden</h3>${s.result}</div>${STAMP(true)}`;
}
function diplomHTML() {
  let name = store.get('name', '');
  const d = new Date(), dat = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  return `<div class="belohn"><img src="img/belohnung.jpg" alt="Dachterrasse in Damaskus bei Sonnenuntergang mit Karte, Fernglas und Reisetagebuch"><div class="bl"><span>Geschafft!</span><small>Deine Forschungsreise nach Damaskus ist abgeschlossen.</small></div>${[12, 30, 52, 70, 88].map((x, i) => `<i class="lat" style="left:${x}%;animation-delay:${i * .7}s"></i>`).join('')}</div><div class="diplom"><div class="dframe"><p class="dsmall">Klasse 7 · Geografie</p><h3>Forscher-Diplom</h3><p>Hiermit wird bestätigt, dass</p>
  <input id="dname" class="dname" placeholder="Schreibe hier deinen Namen" value="${String(name).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}" aria-label="Dein Name">
  <p>die <b>orientalische Stadt</b> am Beispiel von <b>Damaskus</b> erforscht hat.</p>
  <div class="dstamps">${ST.slice(0, -1).map((s, i) => `<span class="${done(s) ? 'on' : ''}" title="${s.short}">${i + 1}</span>`).join('')}</div>
  <p class="dsmall">${totalStars()} von ${ST.length * 3} Sternen · ${dat}</p>${STAMP(true)}</div>
  <div class="acts"><button class="btn" id="dprint">Diplom drucken</button></div></div>`;
}
function bindDiplom() {
  const n = $('#dname'); if (n) n.oninput = () => store.set('name', n.value);
  const p = $('#dprint'); if (p) p.onclick = () => { try { window.print(); } catch (e) { } };
}
function startView() {
  $('#hero').hidden = false;
  const next = ST.findIndex(s => !done(s));
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Deine Forschungsreise</h2><p>Du reist als Forscherin oder Forscher nach <b>Damaskus</b>, eine der ältesten Städte der Welt. An jeder Station bekommst du einen <b>Forscherauftrag</b>: Du untersuchst Karten, Bilder und Pläne und liest im Reisetagebuch. Die Antworten findest du selbst heraus! Wenn du alle Aufgaben einer Station gelöst hast, bekommst du den Stempel <b>„Erforscht“</b> – und am Ende dein <b>Forscher-Diplom</b>.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
  <div class="card"><h2 style="font-size:26px">Wähle dein Niveau</h2><div class="lvpick"><button data-lv="basis"><strong>Basis</strong><span>mit Wortspeicher und Hilfen</span></button><button data-lv="plus"><strong>Plus</strong><span>selbst schreiben, mehr Aufgaben</span></button></div><p class="hint" style="margin-bottom:0">Du kannst das Niveau oben jederzeit wechseln.</p></div></div>
  <div class="path">${ST.map((s, i) => { const k = stars(s), st = done(s) ? 'full' : i === next ? 'next' : ''; return `<a class="stop ${st} ${s.final ? 'final' : ''}" href="#${s.id}"><span class="nr">${i + 1}</span><span><small>${s.sub}</small><span class="t">${s.title}</span><span style="display:flex;gap:2px;margin-top:3px">${[1, 2, 3].map(n => STAR(n <= k.k)).join('')}</span></span>${done(s) ? STAMP(false) : ''}</a>`; }).join('')}</div>`;
  $$('.lvpick button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.lv === LV); b.onclick = () => setLV(b.dataset.lv); });
}
function stationView(s) {
  $('#hero').hidden = true;
  const i = ST.indexOf(s);
  app.innerHTML = `<div class="shead"><h2>${s.title}</h2><span class="badge">${s.sub}</span><span id="skstars" style="display:flex;align-items:center;gap:2px"></span></div>
  <div class="auftrag"><b>Forscherauftrag</b><p>${s.auftrag}</p></div>
  ${s.notiz && s.notizFirst ? `<div class="notiz"><b>${s.notizTitel || 'Aus dem Reisetagebuch'}</b>${s.notiz}</div>` : ''}
  ${s.figs.map((_, k) => `<div class="fig" id="fig${k}"><div class="fi"></div><p class="cap"></p></div>`).join('')}
  ${s.notiz && !s.notizFirst ? `<div class="notiz"><b>${s.notizTitel || 'Aus dem Reisetagebuch'}</b>${s.notiz}</div>` : ''}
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
