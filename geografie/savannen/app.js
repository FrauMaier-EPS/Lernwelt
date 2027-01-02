{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('sav_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sav_' + k, JSON.stringify(v)); } catch (e) {} }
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
const CREDIT = { ki: 'KI-Bild' };
const credit = c => c ? `<span class="credit">${CREDIT[c] || c}</span>` : '';
const IMGERR = `onerror="this.parentNode.classList.add('noimg')"`;
function picFig(src, alt, cap, cr) { return root => { root.innerHTML = `<div class="picw"><img class="pic" src="${src}" alt="${alt}" ${IMGERR}><span class="ph">Bild folgt</span>${credit(cr)}</div>`; return cap; }; }
function tabsFig(items, intro) {
  return root => {
    root.innerHTML = `<div class="ctrl">${items.map((it, i) => `<button data-i="${i}">${it.t}</button>`).join('')}</div><div class="picw"><img class="pic" alt="" ${IMGERR}><span class="ph">Bild folgt</span><span class="credit"></span></div><div class="infobox"></div>`;
    const show = i => { const it = items[i], w = $('.picw', root); w.classList.remove('noimg'); $('img', root).src = it.src; $('img', root).alt = it.alt; $('.credit', root).textContent = CREDIT[it.cr] || ''; $('.infobox', root).innerHTML = `<b>${it.h}</b><span>${it.x}</span>`; $$('.ctrl button', root).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
    $$('.ctrl button', root).forEach(b => b.onclick = () => show(+b.dataset.i));
    show(0);
    return intro;
  };
}
function cardFig(title, rows) { return root => { root.innerHTML = `<div class="steck"><b>${title}</b>${rows.map(([k, v]) => `<div><span>${k}</span><span>${v}</span></div>`).join('')}</div>`; return ''; }; }

/* ================= Rangerin ================= */
const RANGER = 'Amara';
function rangerFig(txt) { return root => { root.innerHTML = `<div class="kidcard"><span class="kid big"><b>A</b><img src="img/rangerin.jpg" alt="" onerror="this.remove()"></span><div><b>Rangerin ${RANGER}</b><span>deine Reisebegleiterin</span><p>${txt}</p></div></div>`; return ''; }; }

/* ================= Afrika-Karte ================= */
const ROUTE = ['Timbuktu', 'Navrongo', 'Bouaké', 'Serengeti'];
const STAATEN = [[1, 'Mauretanien', 'MRT'], [2, 'Senegal', 'SEN'], [3, 'Mali', 'MLI'], [4, 'Elfenbeinküste', 'CIV'], [5, 'Niger', 'NER'], [6, 'Nigeria', 'NGA'], [7, 'Tschad', 'TCD'], [8, 'Sudan', 'SDN'], [9, 'Äthiopien', 'ETH'], [10, 'Kenia', 'KEN'], [11, 'Tansania', 'TZA'], [12, 'Sambia', 'ZMB'], [13, 'Angola', 'AGO'], [14, 'Namibia', 'NAM'], [15, 'Botswana', 'BWA']];
const BASIS_STAATEN = [1, 2, 3, 5, 7, 8, 10, 11];
function afrikaSVG(o = {}) {
  const M = window.AMAP, pl = M.pl;
  const lines = `<line x1="0" x2="${M.w}" y1="${M.eq}" y2="${M.eq}" stroke="#2f7fd8" stroke-width="1.6" stroke-dasharray="8 6"/><line x1="0" x2="${M.w}" y1="${M.tn}" y2="${M.tn}" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="8 6"/><line x1="0" x2="${M.w}" y1="${M.ts}" y2="${M.ts}" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="8 6"/>
  <text x="8" y="${M.eq - 6}" class="ml" style="fill:#2f7fd8">Äquator</text><text x="8" y="${M.tn - 6}" class="ml" style="fill:#c0392b">nördlicher Wendekreis</text><text x="8" y="${M.ts - 6}" class="ml" style="fill:#c0392b">südlicher Wendekreis</text>`;
  let marks = '';
  if (o.nums) marks = STAATEN.filter(s => o.nums.includes(s[0])).map(([n, , i]) => { const c = M.c.find(x => x.i === i); return c ? MARK2(c.lx[0], c.lx[1], n) : ''; }).join('');
  let route = '';
  if (o.route != null) {
    const pts = ROUTE.map(n => pl[n]);
    route = `<polyline points="${pts.slice(0, 3).join(' ')}" fill="none" stroke="#7b4a1a" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/><path d="M${pts[2]} Q${(pts[2][0] + pts[3][0]) / 2},${pts[2][1] - 120} ${pts[3]}" fill="none" stroke="#7b4a1a" stroke-width="3" stroke-dasharray="10 8"/>
    <text x="${(pts[2][0] + pts[3][0]) / 2}" y="${pts[2][1] - 70}" class="ml" text-anchor="middle" style="fill:#7b4a1a">✈ Flug nach Ostafrika</text>`;
    route += ROUTE.map((n, i) => { const p = pl[n], d = typeof done === 'function' && o.doneIdx && o.doneIdx[i] && done(ST.find(s => s.id === o.doneIdx[i])); return `<g transform="translate(${p})">${d ? `<circle r="12" fill="#3f7d3a" stroke="#fff" stroke-width="3"/><path d="M-6,0 l4,4 l8,-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` : `<circle r="9" fill="#fff" stroke="#7b4a1a" stroke-width="3"/>`}</g><text x="${p[0] + 15}" y="${p[1] + 5}" class="ml">${n}</text>`; }).join('');
    if (pl[ROUTE[o.route]]) route += `<circle cx="${pl[ROUTE[o.route]][0]}" cy="${pl[ROUTE[o.route]][1]}" r="20" fill="none" stroke="#b3261e" stroke-width="4" class="kpulse"/>`;
  }
  if (o.agadez) route += `<g transform="translate(${pl.Agadez})"><circle r="8" fill="#d9822b" stroke="#fff" stroke-width="3"/></g><text x="${pl.Agadez[0] + 13}" y="${pl.Agadez[1] + 5}" class="ml">Agadez</text>`;
  return `<svg viewBox="0 0 ${M.w} ${M.h}" class="amap" role="img" aria-label="Karte von Afrika">
  <rect width="${M.w}" height="${M.h}" fill="#a9d3ea"/>
  ${M.c.map(c => `<path d="${c.d}" fill="${c.af ? (o.hl && o.hl.includes(c.i) ? '#f2c46a' : '#f3e8c8') : '#e6e0d0'}" stroke="#a08a66" stroke-width="1"/>`).join('')}
  <path d="${M.riv}" fill="none" stroke="#3b82c4" stroke-width="1.8"/><path d="${M.lakes}" fill="#3b82c4"/>
  ${lines}${marks}${route}</svg>`;
}
const MARK2 = (x, y, n) => `<g><circle cx="${x}" cy="${y}" r="14" fill="#2a2118" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Nunito">${n}</text></g>`;
const DONE_IDX = ['st4', 'st5', 'st6', 'st8'];
function routeFig(i, txt) { return root => { root.innerHTML = `<div class="mapwrap mapsm">${afrikaSVG({ route: i, doneIdx: DONE_IDX })}</div>`; return txt; }; }
function agadezFig(root) { root.innerHTML = `<div class="mapwrap mapsm">${afrikaSVG({ agadez: 1 })}</div>`; return 'Agadez liegt im Niger, am Südrand der Sahara.'; }
R2.staaten = function (t, c) {
  const nums = LV[0] === 'p' ? STAATEN.map(s => s[0]) : BASIS_STAATEN;
  const ms = STAATEN.filter(s => nums.includes(s[0]));
  const opts = ms.map(m => m[1]).sort((a, b) => a.localeCompare(b, 'de'));
  c.insertAdjacentHTML('beforeend', `<div class="plstack"><div class="mapwrap">${afrikaSVG({ nums, hl: ms.map(m => m[2]) })}</div><div class="rows">${ms.map(m => `<label class="row"><span class="k">${m[0]}</span><select data-a="${m[1]}"><option value="">– wählen –</option>${opts.map(o => `<option>${o}</option>`).join('')}</select></label>`).join('')}</div></div>`);
  selCheck(c);
};

/* ================= Profil von der Wüste zum Regenwald ================= */
const ZONEN = [
  ['wueste', 'Wüste', '#f4d58d', 'Kaum Niederschlag, fast keine Pflanzen.'],
  ['dorn', 'Dornstrauchsavanne', '#d9c46a', 'Regenzeit 2 bis 4,5 Monate, 200 bis 500 mm. Kniehohes Gras, Dornsträucher und vereinzelt Bäume.'],
  ['trocken', 'Trockensavanne', '#b9c25a', 'Regenzeit 4,5 bis 7 Monate, 500 bis 1000 mm. Brusthohes Gras, Schirmakazien und Affenbrotbäume.'],
  ['feucht', 'Feuchtsavanne', '#86b24c', 'Regenzeit 7 bis 9,5 Monate, 1000 bis 2000 mm. Übermannshohes Gras, lichte Wälder, Galeriewälder an den Flüssen.'],
  ['regen', 'Tropischer Regenwald', '#3f8a3a', 'Am Äquator: Es regnet fast das ganze Jahr.']
];
function profilFig(root) {
  const W = 1600, H = 533, X = [0, .161, .376, .587, .793, 1];
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Von der Wüste über die drei Savannen zum Regenwald" style="border-radius:12px;display:block"><image href="img/profil.jpg" width="${W}" height="${H}"/>
  ${ZONEN.map((z, i) => `<g data-part="${z[0]}" class="hit zhit"><rect x="${X[i] * W + 3}" y="3" width="${(X[i + 1] - X[i]) * W - 6}" height="${H - 6}" rx="10"/></g>`).join('')}</svg></div>
  <style>.zhit{cursor:pointer}.zhit rect{fill:transparent;stroke:transparent;stroke-width:6}.zhit:hover rect{stroke:rgba(255,255,255,.7)}.zhit.sel rect{stroke:#e07b1f;fill:rgba(255,255,255,.12)}</style>`;
  const INFO = {}; ZONEN.forEach(z => INFO[z[0]] = [z[1], z[3]]);
  infoBox(root, INFO, 'Tippe auf eine Zone und lies, wie es dort aussieht.');
  return 'Je näher am Äquator, desto länger die Regenzeit und desto mehr Niederschlag – und desto höher und dichter die Pflanzen.';
}

/* ================= Klimadiagramme (Werte aus den Diagrammen der PowerPoint abgelesen, gerundet) ================= */
const KLIMA = {
  timbuktu: { n: 'Timbuktu', land: 'Mali', hm: 259, lage: '16° N / 3° W', T: 28.6, N: 208, t: [21.5, 23, 26, 30, 33, 34, 33, 31.5, 31, 31, 27, 22], p: [0, 0, 1, 1, 4, 21, 66, 79, 34, 3, 0, 0] },
  navrongo: { n: 'Navrongo', land: 'Ghana', hm: 201, lage: '11° N / 1° W', T: 28.3, N: 1093, t: [26, 29, 32, 32.5, 31, 29, 27, 26, 26.5, 28, 28.5, 26.5], p: [0, 2, 32, 37, 105, 136, 218, 252, 246, 58, 3, 1] },
  bouake: { n: 'Bouaké', land: 'Elfenbeinküste', hm: 365, lage: '7° N / 5° W', T: 26.6, N: 1210, t: [26, 27.5, 28, 28, 27.5, 26, 25, 24.5, 25.5, 26, 26.5, 26], p: [13, 44, 91, 135, 153, 133, 98, 107, 222, 136, 36, 21] },
  agadez: { n: 'Agadez', land: 'Niger', hm: 520, lage: '17° N / 8° O', T: 28, N: 164, t: [20, 23, 27, 31, 33, 33, 31, 30, 31, 29, 24, 21], p: [0, 0, 0, 1, 6, 8, 49, 78, 20, 1, 0, 0] }
};
const MO = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const ky = n => n <= 100 ? n / 2 : 50 + (n - 100) / 10; // über 100 mm: 1 Kästchen = 100 mm
function klimaSVG(k, o = {}) {
  const K = KLIMA[k], x0 = 60, cw = 36, s = 6.2, top = o.top || (K.p.some(v => v > 100) ? 70 : 40), y0 = 72 + top * s;
  let g = '';
  for (let v = 0; v <= top; v += 10) { const lab = v <= 50 ? v * 2 : 100 + (v - 50) * 10; g += `<line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0 - v * s}" y2="${y0 - v * s}" stroke="${v === 50 && top > 40 ? '#555' : '#ddd'}"/>${v <= 40 ? `<text x="${x0 - 8}" y="${y0 - v * s + 6}" text-anchor="end" class="ka r">${v}</text>` : ''}<text x="${x0 + 12 * cw + 8}" y="${y0 - v * s + 6}" class="ka b">${lab}</text>`; }
  const bars = K.p.map((n, i) => n ? `<rect x="${x0 + i * cw + 6}" y="${y0 - ky(n) * s}" width="${cw - 12}" height="${ky(n) * s}" fill="${n > 100 ? '#1f5fa8' : '#2f7fd8'}"/>` : '').join('');
  const line = K.t.map((t, i) => `${x0 + i * cw + cw / 2},${y0 - t * s}`).join(' ');
  return `<svg viewBox="0 0 600 ${y0 + 40}" class="klima" role="img" aria-label="Klimadiagramm ${K.n}: Jahresmitteltemperatur ${String(K.T).replace('.', ',')} °C, Jahresniederschlag ${K.N} mm"><style>.ka{font-family:Nunito,sans-serif;font-weight:800;font-size:15px}.ka.r{fill:#c0392b}.ka.b{fill:#2f7fd8}</style>
  <rect width="600" height="${y0 + 40}" fill="#fff"/>
  <text x="${x0}" y="24" font-family="Fredoka,Nunito" font-weight="600" font-size="21" fill="#2a2118">${K.n} (${K.land})</text>
  <text x="${x0}" y="44" font-family="Nunito" font-weight="700" font-size="14" fill="#6d5d47">${K.hm} m ü. M. · ${K.lage}</text>
  <text x="${x0 + 12 * cw}" y="24" text-anchor="end" class="ka r">T = ${String(K.T).replace('.', ',')} °C</text><text x="${x0 + 12 * cw}" y="44" text-anchor="end" class="ka b">N = ${K.N} mm</text>
  ${g}${bars}<polyline points="${line}" fill="none" stroke="#c0392b" stroke-width="3.5"/>
  <line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0}" y2="${y0}" stroke="#2a2118" stroke-width="2"/>
  ${MO.map((m, i) => `<text x="${x0 + i * cw + cw / 2}" y="${y0 + 24}" text-anchor="middle" class="ka" fill="#2a2118">${m}</text>`).join('')}</svg>`;
}
function klimaFig(k, txt) { return root => { root.innerHTML = `<div class="svgw">${klimaSVG(k)}</div>`; return txt || 'Rote Linie: Temperatur in °C. Blaue Säulen: Niederschlag in mm. Dunkelblau: über 100 mm, hier ist der Maßstab zusammengedrückt.'; }; }
function vergleichFig(root) {
  const ks = ['timbuktu', 'navrongo', 'bouake'], top = ks.some(k => KLIMA[k].p.some(v => v > 100)) ? 70 : 40;
  root.innerHTML = `<div class="kvgl">${ks.map(k => `<div class="svgw">${klimaSVG(k, { small: 1, top })}</div>`).join('')}</div>`;
  return 'Die drei Klimastationen von Norden nach Süden: Timbuktu (16° N), Navrongo (11° N) und Bouaké (7° N).';
}

/* ================= Klimadiagramm selbst zeichnen (Agadez) ================= */
R2.zeichnen = function (t, c) {
  const K = KLIMA.agadez, plus = LV[0] === 'p';
  const x0 = 60, y0 = 330, cw = 38, s = 7;
  const val = { p: Array(12).fill(0), t: plus ? Array(12).fill(null) : K.t.slice() };
  let mode = 'p', down = false;
  c.insertAdjacentHTML('beforeend', `<div class="tabelle"><table><tr><th></th>${MO.map(m => `<th>${m}</th>`).join('')}</tr><tr><th style="color:#c0392b">°C</th>${K.t.map(v => `<td>${v}</td>`).join('')}</tr><tr><th style="color:#2f7fd8">mm</th>${K.p.map(v => `<td>${v}</td>`).join('')}</tr></table></div>
  ${plus ? `<div class="ctrl zmode"><button data-m="p" aria-pressed="true">Niederschlag (Säulen)</button><button data-m="t" aria-pressed="false">Temperatur (Punkte)</button></div>` : '<p class="hint">Die Temperaturkurve ist schon eingezeichnet. Zeichne die Niederschlagssäulen: Tippe oder ziehe in jedem Monat auf die richtige Höhe.</p>'}
  <div class="svgw zbox"></div>`);
  const draw = (chk) => {
    let g = '';
    for (let v = 0; v <= 40; v += 5) g += `<line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0 - v * s}" y2="${y0 - v * s}" stroke="${v % 10 ? '#f0f0f0' : '#d8d8d8'}"/>${v % 10 ? '' : `<text x="${x0 - 8}" y="${y0 - v * s + 6}" text-anchor="end" class="ka r">${v}</text><text x="${x0 + 12 * cw + 8}" y="${y0 - v * s + 6}" class="ka b">${v * 2}</text>`}`;
    const okP = i => Math.abs(val.p[i] - K.p[i]) <= Math.max(3, K.p[i] * .1), okT = i => val.t[i] != null && Math.abs(val.t[i] - K.t[i]) <= 1.5;
    const bars = val.p.map((n, i) => `<rect x="${x0 + i * cw + 7}" y="${y0 - n / 2 * s}" width="${cw - 14}" height="${n / 2 * s}" fill="#2f7fd8" ${chk ? `stroke="${okP(i) ? '#1f8a4c' : '#c8362c'}" stroke-width="4"` : ''}/>${n ? `<text x="${x0 + i * cw + cw / 2}" y="${y0 - n / 2 * s - 6}" text-anchor="middle" class="ka b" style="font-size:12px">${n}</text>` : ''}`).join('');
    const pts = val.t.map((v, i) => v == null ? null : [x0 + i * cw + cw / 2, y0 - v * s]);
    const line = pts.filter(Boolean).length > 1 ? `<polyline points="${pts.filter(Boolean).join(' ')}" fill="none" stroke="#c0392b" stroke-width="3"/>` : '';
    const dots = plus ? pts.map((p, i) => p ? `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#c0392b" ${chk ? `stroke="${okT(i) ? '#1f8a4c' : '#2a2118'}" stroke-width="3"` : ''}/>` : '').join('') : '';
    $('.zbox', c).innerHTML = `<svg viewBox="0 0 600 370" class="klima zsvg" role="img" aria-label="Leeres Klimadiagramm Agadez zum Zeichnen"><style>.ka{font-family:Nunito,sans-serif;font-weight:800;font-size:15px}.ka.r{fill:#c0392b}.ka.b{fill:#2f7fd8}</style><rect width="600" height="370" fill="#fff"/>
    <text x="${x0}" y="24" font-family="Fredoka,Nunito" font-weight="600" font-size="21" fill="#2a2118">Agadez (Niger), 520 m</text>
    ${g}${bars}${line}${dots}<line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0}" y2="${y0}" stroke="#2a2118" stroke-width="2"/>
    ${MO.map((m, i) => `<text x="${x0 + i * cw + cw / 2}" y="${y0 + 24}" text-anchor="middle" class="ka" fill="#2a2118">${m}</text>`).join('')}
    <text x="${x0 - 8}" y="${y0 - 40 * s - 12}" text-anchor="end" class="ka r">°C</text><text x="${x0 + 12 * cw + 8}" y="${y0 - 40 * s - 12}" class="ka b">mm</text>
    <rect x="${x0}" y="${y0 - 40 * s}" width="${12 * cw}" height="${40 * s + 10}" fill="transparent" class="zhit" style="cursor:crosshair;touch-action:none"/></svg>`;
    const hit = $('.zhit', c), svg = $('.zsvg', c);
    const set = e => {
      const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 600, y = (e.clientY - r.top) / r.height * 370;
      const i = Math.floor((x - x0) / cw); if (i < 0 || i > 11) return;
      const v = Math.max(0, Math.min(40, (y0 - y) / s));
      if (mode === 'p') val.p[i] = Math.round(v * 2); else val.t[i] = Math.round(v * 2) / 2;
      draw(false);
    };
    hit.onpointerdown = e => { down = true; set(e); };
    svg.onpointermove = e => { if (down) set(e); };
    window.onpointerup = () => { down = false; };
  };
  if (plus) $$('.zmode button', c).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('.zmode button', c).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  draw(false);
  actions(c, () => {
    const okP = val.p.every((n, i) => Math.abs(n - K.p[i]) <= Math.max(3, K.p[i] * .1));
    const okT = val.t.every((v, i) => v != null && Math.abs(v - K.t[i]) <= 1.5);
    draw(true);
    const ok = okP && okT;
    return { ok, msg: ok ? 'Super – dein Klimadiagramm stimmt!' : `Noch nicht ganz. Rot umrandet: Diese Säulen passen noch nicht${plus ? ', schwarz umrandete Punkte ebenso' : ''}. Schau in die Tabelle.` };
  }, () => { val.p = K.p.slice(); val.t = K.t.slice(); draw(true); return 'So sieht das richtige Klimadiagramm aus. Schau es dir genau an.'; });
};

/* ================= Savanne heute ================= */
function nashornFig(root) {
  const D = [['1960', 100000, 'über 100 000'], ['1995', 2300, 'nur noch etwa 2 300'], ['2024', 6788, '6 788']];
  const x0 = 140, w = 400;
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 640 230" role="img" aria-label="Spitzmaulnashörner in Afrika: 1960 über 100 000, Mitte der 1990er-Jahre etwa 2 300, Ende 2024 6 788">${LB2}<rect width="640" height="230" fill="#fff"/>
  <text x="20" y="30" class="lb" font-size="18">Spitzmaulnashörner in Afrika</text>
  ${D.map((d, i) => `<text x="${x0 - 14}" y="${78 + i * 52}" class="lb" text-anchor="end" font-size="17">${d[0]}</text><rect x="${x0}" y="${56 + i * 52}" width="${Math.max(6, d[1] / 100000 * w)}" height="32" rx="5" fill="${i === 2 ? '#3f7d3a' : '#8a6a4a'}"/><text x="${x0 + Math.max(6, d[1] / 100000 * w) + 10}" y="${78 + i * 52}" class="lb" font-size="16">${d[2]}</text>`).join('')}
  </svg></div>`;
  return 'Nach Zahlen der Weltnaturschutzunion (IUCN) und der International Rhino Foundation. Breitmaulnashörner gab es Ende 2024 noch 15 752.';
}
function feuerFig(root) {
  root.innerHTML = `<div class="bigstat"><b>70 %</b><span>der Fläche, die jedes Jahr auf der Erde brennt, liegt in Afrika – vor allem in den Savannen.</span></div>`;
  return 'Quelle: NASA. Die meisten Feuer legen Menschen, ein kleinerer Teil entsteht durch Blitze.';
}
function buschFig(root) {
  root.innerHTML = `<div class="ctrl"><button data-s="0">Offene Savanne</button><button data-s="1">Verbuschte Savanne</button></div><div class="picw"><img class="pic" alt="" ${IMGERR}><span class="ph">Bild folgt</span></div><div class="infobox"></div>`;
  const TX = [['Offene Savanne', 'Viel Gras und nur einzelne Bäume: Hier finden Zebras, Gnus und Rinder genug Futter.', 'Gemalte offene Savanne mit hohem goldgelbem Gras und einzelnen Schirmakazien'], ['Verbuschte Savanne', 'Immer mehr Büsche und Bäume verdrängen das Gras. Grasfresser finden weniger Futter, und Weideland für das Vieh geht verloren.', 'Gemalte verbuschte Savanne mit vielen dichten Büschen und nur wenig Gras']];
  const draw = k => {
    const im = $('.pic', root); $('.picw', root).classList.remove('noimg'); im.src = k ? 'img/savanne_verbuscht.jpg' : 'img/savanne_offen.jpg'; im.alt = TX[k][2];
    $('.infobox', root).innerHTML = `<b>${TX[k][0]}</b><span>${TX[k][1]}</span>`;
    $$('.ctrl button', root).forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === k));
  };
  $$('.ctrl button', root).forEach(b => b.onclick = () => draw(+b.dataset.s));
  draw(0);
  return 'Schalte zwischen den beiden Bildern um und vergleiche.';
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

/* ================= Bericht schreiben (Kababish) ================= */
const BER = [['Wohnort', ['dornsavanne', 'sudan']], ['ohne festen Wohnort', ['nomad', 'wohnort', 'umher', 'unterwegs', 'wander', 'ziehen', 'ziehe']], ['Zelt', ['zelt']], ['Tiere', ['kamel', 'rind', 'ziege', 'schaf']], ['Regenzeit im Norden', ['norden', 'regenzeit']], ['Trockenzeit im Süden', ['süden', 'trockenzeit']], ['Kleidung', ['gewand', 'kleid', 'kleidung']], ['Schule', ['schule']]];
R2.bericht = function (t, c) {
  c.insertAdjacentHTML('beforeend', `<p class="hint">Schreibe mindestens 6 Sätze. Denke an: ${BER.map(b => b[0]).join(' · ')}</p><textarea class="ber" rows="9" placeholder="Ich heiße … und gehöre zu den Kababish. …"></textarea><div class="berlist">${BER.map((b, i) => `<span data-i="${i}">${b[0]}</span>`).join('')}</div>`);
  const ta = $('.ber', c);
  try { ta.value = store.get('bericht', ''); } catch (e) { }
  const upd = () => { const v = ta.value.toLowerCase(); $$('.berlist span', c).forEach(s => s.classList.toggle('on', BER[+s.dataset.i][1].some(w => v.includes(w)))); store.set('bericht', ta.value); };
  ta.oninput = upd; upd();
  actions(c, () => {
    upd(); const n = $$('.berlist span.on', c).length, sentences = (ta.value.match(/[.!?](\s|$)/g) || []).length;
    const ok = n >= 6 && sentences >= 6;
    return { ok, msg: ok ? 'Toller Bericht! Lies ihn noch einmal durch – vielleicht möchtest du ihn auch deiner Lehrerin zeigen.' : `Noch nicht fertig: Du hast ${sentences} Sätze und ${n} von 8 Themen. Schreibe mindestens 6 Sätze zu mindestens 6 Themen.` };
  }, () => 'Hier gibt es keine fertige Lösung. Schau dir die Infokarte zu den Kababish an: Dort steht alles, was du für deinen Bericht brauchst.');
};

/* ================= Quiz mit Besserwisser-Fakten (allgemein) ================= */
// [Aussage, richtig?, Erklärung, Besserwisser?, falsches Wort, richtiges Wort, weitere Auswahl]
R2.quiz = function (t, c) {
  const D = window[t.data], plus = LV[0] === 'p', need = t.need, Nn = D.length, I = t.icons;
  let order, k, pts, res;
  const start = () => { order = shuffle(D.map((_, i) => i)); k = 0; pts = 0; res = []; ask(); };
  c.insertAdjacentHTML('beforeend', `<div class="fmhead"><div class="fmwater"><i></i><span></span></div><div class="fmrow"></div></div><div class="fmq"></div>`);
  const head = () => {
    $('.fmwater i', c).style.width = (pts / Nn * 100) + '%';
    $('.fmwater span', c).textContent = `${t.unit}: ${pts} von ${Nn} · Ziel: mindestens ${need}`;
    $('.fmrow', c).innerHTML = D.map((_, i) => `<b class="${res[i] === 1 ? 'ok' : res[i] === 0 ? 'no' : ''}">${res[i] === 1 ? I[0] : res[i] === 0 ? I[1] : '·'}</b>`).join('');
  };
  const after = (ok, f, extra = '') => {
    res.push(ok ? 1 : 0); if (ok) pts++; head();
    $('.fmq', c).innerHTML = `<div class="fmres ${ok ? 'ok' : 'no'}"><b>${ok ? t.okTxt : t.noTxt}</b><p><b class="fmis">${f[1] ? 'Die Aussage ist richtig.' : 'Die Aussage ist falsch.'}</b> ${extra}${f[3] ? '<span class="bw">💡 Besserwisser-Fakt</span> ' : ''}${f[2]}</p><button class="btn go">${k + 1 < Nn ? 'Weiter' : 'Zum Ergebnis'}</button></div>`;
    $('.fmq .go', c).onclick = () => { k++; k < Nn ? ask() : end(); };
  };
  const ask = () => {
    head(); const f = D[order[k]];
    $('.fmq', c).innerHTML = `<div class="fmnr">Aussage ${k + 1} von ${Nn}</div><p class="fmtxt">${f[0]}</p><div class="ctrl"><button data-a="1">${I[0]} stimmt</button><button data-a="0">${I[1]} stimmt nicht</button></div><p class="hint">Du hast nur einen Versuch!</p>`;
    $$('.fmq button', c).forEach(b => b.onclick = () => {
      const ok = +b.dataset.a === f[1];
      if (!ok || f[1] || !plus) return after(ok, f);
      const opts = shuffle([f[5], ...f[6]]);
      $('.fmq', c).innerHTML = `<div class="fmnr">Gut erkannt – die Aussage ist falsch!</div><p class="fmtxt">Welches Wort ist falsch? Tippe es an.</p><p class="fmtxt fmwords"></p>`;
      const box = $('.fmwords', c);
      box.innerHTML = f[0].split(/(\s+)/).map(w => /\s/.test(w) ? w : `<span class="fmw">${w}</span>`).join('');
      const wrongWords = f[4].split(' ');
      $$('.fmw', c).forEach(sp => sp.onclick = () => {
        const clean = sp.textContent.replace(/[.,„“()]/g, '');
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
    $('.fmq', c).innerHTML = `<div class="fmres ${won ? 'ok' : 'no'}"><b>${won ? t.winTxt.replace('#', pts) : t.loseTxt.replace('#', pts)}</b><p>${won ? 'Du bist ein echter Savannen-Besserwisser!' : `Du brauchst mindestens ${need}. Lies dir die Erklärungen gut durch und versuch es noch einmal.`}</p><button class="btn go">Noch einmal spielen</button></div>`;
    $('.fmq .go', c).onclick = start;
    if (won) fb(c, { ok: true, msg: 'Super gemacht!' });
  };
  actions(c, () => ({ ok: false, msg: 'Beantworte alle Aussagen.' }), () => 'Bei dieser Station gibt es keine Lösung zum Anschauen – aber nach jeder Antwort steht die Erklärung.');
  $('.acts', c).style.display = 'none';
  start();
};

/* ================= Quiz-Daten ================= */
const SP = [
  ['Savanne bedeutet „weite Ebene“.', 1, 'So nennt man die Grasländer mit einzeln stehenden Bäumen und Sträuchern im tropischen Wechselklima.', 0],
  ['In den Savannen Afrikas wechseln sich Regenzeit und Sommer ab.', 0, 'Es gibt nur zwei „Jahreszeiten“: die Regenzeit und die Trockenzeit.', 0, 'Sommer', 'Trockenzeit', ['Winter', 'Frühling']],
  ['Je weiter man sich vom Äquator entfernt, desto kürzer ist die Regenzeit.', 1, 'In Ostafrika gilt diese Regel nicht, weil die Gebirge das Klima beeinflussen.', 0],
  ['Savannen bedecken etwa die Hälfte der Festlandfläche der Erde.', 0, 'Savannen nehmen etwa 15 Prozent der Festlandfläche ein.', 1, 'die Hälfte', '15 Prozent', ['ein Drittel', 'zwei Prozent']],
  ['Große Savannen gibt es in Afrika, Australien und Südamerika.', 1, 'Kleinere Savannengebiete gibt es auch in Asien, zum Beispiel in Indien.', 1],
  ['Die Feuchtsavanne hat die kürzeste Regenzeit.', 0, 'Die Feuchtsavanne liegt am nächsten am Äquator und hat die längste Regenzeit: 7 bis 9,5 Monate.', 0, 'kürzeste', 'längste', ['trockenste', 'kälteste']],
  ['In der Dornstrauchsavanne fallen 200 bis 500 mm Niederschlag im Jahr.', 1, 'Zum Vergleich: In Deutschland fallen im Durchschnitt etwa 800 mm im Jahr.', 0],
  ['Elefantengras kann bis zu sechs Meter hoch werden.', 1, 'Es wächst in der Feuchtsavanne – und ist damit höher als ein Elefant!', 1],
  ['Galeriewälder sind dichte Wälder entlang von Straßen.', 0, 'Galeriewälder wachsen in der Feuchtsavanne entlang der Flüsse. Dort gibt es auch in der Trockenzeit Wasser.', 0, 'Straßen', 'Flüssen', ['Dörfern', 'Bergen']],
  ['Der Affenbrotbaum speichert in seinem dicken Stamm Wasser.', 1, 'In der Trockenzeit wirft er außerdem seine Blätter ab, damit er weniger Wasser verliert.', 0],
  ['Nach einer Sage hat Gott den Affenbrotbaum verkehrt herum in die Erde gesteckt.', 1, 'Deshalb sehen seine kahlen Äste aus wie Wurzeln, die in den Himmel ragen.', 1],
  ['Die Früchte des Affenbrotbaums enthalten viel Vitamin C.', 1, 'Das Fruchtpulver wird heute sogar in Europa verkauft.', 1],
  ['Viele Bäume der Savanne werfen in der Regenzeit ihr Laub ab.', 0, 'Sie werfen ihr Laub in der Trockenzeit ab, um Wasser zu sparen.', 0, 'Regenzeit', 'Trockenzeit', ['Nacht', 'Kälte']],
  ['Zu den Big Five gehören Elefant, Nashorn, Büffel, Löwe und Leopard.', 1, 'Der Name stammt von Großwildjägern: Diese fünf Tiere galten als besonders gefährlich zu jagen.', 1],
  ['Die Giraffe gehört zu den Big Five.', 0, 'Die Big Five sind Elefant, Nashorn, Büffel, Löwe und Leopard.', 0, 'Giraffe', 'Leopard', ['Zebra', 'Hyäne']],
  ['Das Spitzmaulnashorn frisst vor allem Gras.', 0, 'Es frisst Blätter und Zweige von Büschen. Das Breitmaulnashorn mit seinem breiten Maul frisst dagegen Gras.', 1, 'Gras', 'Blätter', ['Fleisch', 'Fisch']],
  ['Ende 2024 lebten in Afrika weniger als 7000 Spitzmaulnashörner.', 1, 'Es waren 6 788. Um 1960 waren es noch über 100 000.', 1],
  ['Die Wilderei von Nashörnern war 2024 so niedrig wie seit 2011 nicht mehr.', 1, 'Trotzdem wurde in Afrika etwa alle 15 Stunden ein Nashorn gewildert.', 1],
  ['Nashörner werden vor allem wegen ihres Fleisches gewildert.', 0, 'Sie werden wegen ihres Horns gewildert, das illegal sehr teuer verkauft wird.', 0, 'Fleisches', 'Horns', ['Felles', 'Schwanzes']],
  ['Elefanten werden wegen ihrer Stoßzähne aus Elfenbein gewildert.', 1, 'Der internationale Handel mit Elfenbein ist verboten.', 0],
  ['Etwa 70 Prozent der Fläche, die jedes Jahr auf der Erde brennt, liegen in Afrika.', 1, 'Afrika wird deshalb auch „Feuerkontinent“ genannt.', 1],
  ['Die meisten Buschfeuer in Afrika entstehen durch Blitze.', 0, 'Die meisten legen Menschen, zum Beispiel um Weideland für ihr Vieh oder neue Felder zu schaffen.', 0, 'Blitze', 'Menschen', ['Vulkane', 'Sonnenstrahlen']],
  ['Feuer gehören zur Savanne: Sie verhindern, dass zu viele Büsche wachsen.', 1, 'Nach dem Feuer treibt frisches Gras aus, das die Tiere gern fressen.', 0],
  ['Verbuschung bedeutet, dass Büsche und Bäume das Gras verdrängen.', 1, 'Ein Grund ist mehr Kohlendioxid in der Luft: Davon profitieren Bäume und Büsche stärker als Gräser.', 1],
  ['Das Streifenmuster ist bei jedem Zebra gleich.', 0, 'Jedes Zebra hat ein einzigartiges Streifenmuster – wie ein Fingerabdruck.', 1, 'gleich', 'anders', ['schwarz', 'gestreift']],
  ['Die Kababish ziehen in der Regenzeit mit ihren Herden nach Süden.', 0, 'In der Regenzeit im Juli und August ziehen sie nach Norden, in der Trockenzeit nach Süden.', 0, 'Süden', 'Norden', ['Westen', 'Osten']],
  ['Bei der großen Tierwanderung in der Serengeti ziehen über eine Million Gnus durch die Savanne.', 1, 'Sie folgen dem Regen und dem frischen Gras.', 1],
  ['Der Gepard ist das schnellste Landtier der Erde.', 1, 'Für kurze Zeit kann er über 100 km/h schnell rennen.', 1],
  ['In der Trockensavanne gibt es nur eine Ernte im Jahr.', 1, 'In der Feuchtsavanne sind zwei Ernten möglich, weil die Regenzeit länger dauert.', 0],
  ['In der Dornstrauchsavanne leben die Menschen vor allem vom Fischfang.', 0, 'Sie leben vor allem von der Viehhaltung. Ackerbau ist nur sehr eingeschränkt möglich, zum Beispiel mit dürreresistenter Hirse.', 0, 'Fischfang', 'Viehhaltung', ['Tourismus', 'Bergbau']]
];
window.SP = SP;

/* ================= Stationen ================= */
const BX = {"st5": "<div class=\"bx rekord\"><b>Rekord</b>Affenbrotbäume werden sehr alt: Viele sind mehrere hundert Jahre alt, einige sogar über 1000 Jahre.</div>", "st8": "<div class=\"bx besser\"><b>Besserwisser</b>Von den Big Five ist der <b>Leopard</b> am schwersten zu entdecken. Er jagt vor allem nachts und ruht tagsüber gut versteckt, oft hoch oben in einem Baum.</div>"};
const ST = [
 { id: 'st1', short: 'Grasländer der Tropen', title: 'Grasländer der Tropen', sub: 'Was sind Savannen?', tag: 'Vor der Reise',
   auftrag: 'Rangerin Amara bereitet dich auf die Reise vor. Finde heraus, was Savannen sind, wo es sie gibt und wie sie sich zwischen Wüste und Regenwald verändern.',
   notiz: `<p>Amara breitet eine große Karte aus. „Savanne bedeutet <b>‚weite Ebene‘</b>“, erklärt sie. „So nennt man die <b>Grasländer mit einzeln stehenden Bäumen und Sträuchern</b> im Gebiet des <b>tropischen Wechselklimas</b>.“ Savannen nehmen etwa <b>15 Prozent</b> der Festlandfläche der Erde ein. Besonders große Gebiete gibt es in <b>Afrika, Australien und Südamerika</b>.</p>
   <p>„Bei uns gibt es keine vier Jahreszeiten wie in Deutschland“, sagt Amara. „Es gibt nur zwei: die <b>Regenzeit</b> und die <b>Trockenzeit</b>. In der Trockenzeit vertrocknen die Gräser, viele Bäume werfen ihre Blätter ab, für einige Monate wird die Savanne gelb. Wenn der Regen kommt, oft mit heftigen Gewittern, erwacht alles zu neuem Leben.“ Weil die Regenzeit unterschiedlich lange dauert, gibt es drei Savannenarten: <b>Dornstrauchsavanne, Trockensavanne und Feuchtsavanne</b>.</p>`,
   result: `<ul><li><b>Savannen</b> („weite Ebenen“) sind Grasländer mit einzeln stehenden Bäumen und Sträuchern im tropischen Wechselklima.</li><li>Sie bedecken etwa <b>15 %</b> der Festlandfläche, vor allem in <b>Afrika, Australien und Südamerika</b>.</li><li>Es gibt nur <b>Regenzeit</b> und <b>Trockenzeit</b>.</li><li>Von der Wüste zum Äquator: <b>Dornstrauchsavanne – Trockensavanne – Feuchtsavanne</b>, danach der tropische Regenwald.</li></ul>`,
   figs: [rangerFig('Hallo, ich bin Amara! Ich arbeite als Rangerin in einem Nationalpark. Auf unserer Reise zeige ich dir alle drei Savannenarten – und am Ende die Big Five.'), profilFig],
   tasks: [
    { type: 'mc', q: 'Was bedeutet das Wort „Savanne“?', o: ['weite Ebene', 'dichter Wald', 'trockene Wüste', 'hohes Gebirge'], a: 0 },
    { type: 'multi', q: 'Auf welchen Kontinenten gibt es große Savannengebiete? Es sind mehrere Antworten richtig.', o: [['Afrika', 1], ['Australien', 1], ['Südamerika', 1], ['Europa', 0], ['Antarktis', 0]] },
    { type: 'order', q: 'Ordne von der Wüste bis zum Äquator.', items: ['Wüste', 'Dornstrauchsavanne', 'Trockensavanne', 'Feuchtsavanne', 'Tropischer Regenwald'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['In den Savannen gibt es Regenzeit und Trockenzeit.', true], ['Savannen bedecken etwa 15 % der Festlandfläche.', true], ['In der Trockenzeit wird die Savanne grün.', false], ['In den Savannen gibt es vier Jahreszeiten wie bei uns.', false]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, was eine Savanne ist. Ergänze den Text.', text: 'Savannen sind {{Grasländer}} mit einzeln stehenden Bäumen und {{Sträuchern}}. Sie liegen im Gebiet des {{tropischen Wechselklimas}}. Es gibt dort nur zwei Jahreszeiten: die {{Regenzeit}} und die {{Trockenzeit}}.' }
   ] },
 { id: 'st2', short: 'Savannen in Afrika', title: 'Savannen in Afrika', sub: 'Lage und Staaten', tag: 'Vor der Reise',
   auftrag: 'Wo genau liegen die Savannen in Afrika? Schau dir die Karte an und benenne die markierten Staaten. Ein Atlas hilft dir dabei.',
   notiz: `<p>„Die Savannen liegen wie ein riesiges Hufeisen um den Regenwald herum“, sagt Amara und fährt mit dem Finger über die Karte. „<b>Nördlich des Äquators</b> ziehen sie sich als breites Band von Senegal bis nach Äthiopien. <b>Südlich des Äquators</b> reichen sie von Angola bis nach Mosambik und Botswana.“</p>
   <p>Je weiter man sich <b>vom Äquator entfernt</b>, desto <b>kürzer</b> wird die Regenzeit. Deshalb folgen auf beiden Seiten des Äquators die Feuchtsavanne, dann die Trockensavanne und am Rand der Wüste die Dornstrauchsavanne. In <b>Ostafrika</b> gilt diese Regel aber nicht, weil die <b>Gebirge</b> das Klima beeinflussen.</p>`,
   result: `<ul><li>Die Savannen liegen <b>nördlich und südlich</b> des tropischen Regenwaldes, zwischen Äquator und Wendekreisen.</li><li>Je weiter vom Äquator entfernt, desto kürzer die Regenzeit: Feuchtsavanne → Trockensavanne → Dornstrauchsavanne.</li><li>In <b>Ostafrika</b> beeinflussen die Gebirge das Klima, dort gilt diese Regel nicht.</li></ul>`,
   figs: [],
   tasks: [
    { type: 'staaten', q: 'Schreibe die Namen der markierten Staaten auf: Wähle für jede Nummer den richtigen Staat.' },
    { type: 'mc', q: 'Wo liegen die Savannen in Afrika?', o: ['nördlich und südlich des tropischen Regenwaldes', 'nur am Mittelmeer', 'nur in der Sahara', 'nur auf Madagaskar'], a: 0 },
    { type: 'mc', q: 'Warum gilt die Regel „Je weiter vom Äquator, desto kürzer die Regenzeit“ in Ostafrika nicht?', o: ['Die Gebirge beeinflussen dort das Klima.', 'Dort gibt es keinen Äquator.', 'Dort regnet es nie.', 'Dort liegt das Meer zu weit weg.'], a: 0 }
   ] },
 { id: 'st3', short: 'Regenzeit, Trockenzeit', title: 'Regenzeit und Trockenzeit', sub: 'Klimadiagramme lesen und zeichnen', tag: 'Agadez · Niger',
   auftrag: 'Bevor es losgeht, zeigt dir Amara, wie man ein Klimadiagramm liest. Zeichne selbst das Klimadiagramm von Agadez – die Werte stehen in der Tabelle.',
   notiz: `<p>Unser erster Halt ist Agadez im Niger, am Rand der Sahara. „Hier siehst du gut, wie das Jahr in der Savanne abläuft“, sagt Amara und zeigt auf eine Tabelle mit Messwerten. „Es ist <b>das ganze Jahr warm bis heiß</b>. Aber es regnet nur ein paar Monate im Sommer. Wenn die <b>Niederschlagssäule unter die Temperaturkurve</b> sinkt, ist der Monat trocken.“</p>
   <p>„Merke dir: Im Klimadiagramm entsprechen <b>10 °C</b> auf der linken Seite <b>20 mm</b> Niederschlag auf der rechten Seite.“</p>`,
   result: `<ul><li>In der Savanne ist es <b>ganzjährig warm bis heiß</b>.</li><li>Es regnet nur in der <b>Regenzeit</b>. In Agadez fällt im Januar kein Regen, im Juli und August fällt der meiste Regen.</li><li>Im Klimadiagramm entsprechen <b>10 °C</b> genau <b>20 mm</b>. Liegt die Niederschlagssäule unter der Temperaturkurve, ist der Monat <b>trocken</b>.</li></ul>`,
   figs: [agadezFig],
   tasks: [
    { type: 'zeichnen', q: 'Zeichne das Klimadiagramm von Agadez.' },
    { type: 'match', q: 'Beschreibe Temperatur und Niederschlag in Agadez. Welches Wort passt?', rows: [['Temperatur im Januar (20 °C)', 'warm'], ['Temperatur im Juli (31 °C)', 'heiß'], ['Niederschlag im Januar (0 mm)', 'trocken'], ['Niederschlag im August (78 mm)', 'feucht']], opts: ['feucht', 'heiß', 'kalt', 'trocken', 'warm'] },
    { type: 'mc', q: 'Wie viel Niederschlag fällt in Agadez im ganzen Jahr?', o: ['164 mm', '28 mm', '1093 mm', '800 mm'], a: 0 },
    { type: 'mc', lv: 'p', q: 'Wann ist ein Monat im Klimadiagramm trocken?', o: ['wenn die Niederschlagssäule unter der Temperaturkurve liegt', 'wenn die Temperatur über 30 °C liegt', 'wenn es weniger als 100 mm regnet', 'nur im Winter'], a: 0 }
   ] },
 { id: 'st4', short: 'Dornstrauchsavanne', title: 'Die Dornstrauchsavanne', sub: 'Am Rand der Wüste', tag: 'Timbuktu · Mali',
   auftrag: 'Die Reise beginnt in Timbuktu. Untersuche das Klimadiagramm und lies im Reisetagebuch, welche Pflanzen hier wachsen und wie die Menschen leben.',
   notiz: `<p>Timbuktu liegt im Norden von Mali, nicht weit von der Sahara. „Hier, in der <b>Dornstrauchsavanne</b>, fallen die <b>geringsten Niederschläge</b> aller Savannen“, erklärt Amara. „Die Regenzeit dauert nur <b>2 bis 4,5 Monate</b>, im Jahr fallen <b>200 bis 500 mm</b>.“</p>
   <p>Die Grasdecke ist <b>kniehoch</b> und mehr oder weniger geschlossen, es gibt nur <b>vereinzelt Bäume</b>, dazu <b>Dorngehölze, Dornsträucher</b> und <b>Sukkulenten</b>, die Wasser speichern. Nach den niedrigen, dornigen Büschen wie den Akazien hat diese Savanne ihren Namen. Die Pflanzen sind perfekt an die lange Trockenzeit angepasst. Die <b>Landwirtschaft ist sehr eingeschränkt</b>: Nur trocken- und dürreresistente <b>Hirse</b> wächst. Die meisten Menschen leben von der <b>Viehhaltung</b> mit großen Schaf-, Ziegen- und Rinderherden.</p>`,
   result: `<ul><li><b>Dornstrauchsavanne:</b> Regenzeit 2 bis 4,5 Monate, 200 bis 500 mm Niederschlag im Jahr.</li><li><b>Vegetation:</b> kniehohe Grasdecke, vereinzelte Bäume, Dornsträucher (z. B. Akazien) und Sukkulenten.</li><li><b>Landnutzung:</b> Ackerbau kaum möglich, nur dürreresistente Hirse; vor allem Viehhaltung.</li></ul>`,
   figs: [routeFig(0, 'Station 4: Timbuktu in Mali – der Start der Reise nach Süden.'), klimaFig('timbuktu'), picFig('img/dornstrauch.jpg', 'Dornstrauchsavanne mit niedrigen Dornbüschen und vereinzelten Akazien', 'Dornstrauchsavanne: kniehohes Gras, Dornsträucher und vereinzelt Bäume.', 'ki')],
   tasks: [
    { type: 'tf', q: 'Lies das Klimadiagramm von Timbuktu. Richtig oder falsch?', items: [['Im ganzen Jahr fallen 208 mm Niederschlag.', true], ['Der meiste Regen fällt im August.', true], ['Von November bis Februar fällt kein Regen.', true], ['Es ist das ganze Jahr unter 20 °C.', false]] },
    { type: 'multi', q: 'Was wächst in der Dornstrauchsavanne? Es sind mehrere Antworten richtig.', o: [['kniehohes Gras', 1], ['Dornsträucher', 1], ['vereinzelte Bäume', 1], ['Sukkulenten', 1], ['sechs Meter hohes Elefantengras', 0], ['dichte Galeriewälder', 0]] },
    { type: 'mc', q: 'Wovon leben die meisten Menschen in der Dornstrauchsavanne?', o: ['von der Viehhaltung mit Schafen, Ziegen und Rindern', 'vom Anbau von Bananen', 'vom Fischfang', 'von zwei Ernten im Jahr'], a: 0 },
    { type: 'gap', lv: 'p', q: 'Begründe, warum Ackerbau hier kaum möglich ist.', text: 'In der Dornstrauchsavanne fallen nur {{200}} bis 500 mm Niederschlag. Die {{Regenzeit}} ist sehr kurz. Deshalb wächst nur {{dürreresistente|trockenresistente}} Hirse. Die Menschen leben vor allem von der {{Viehhaltung}}.' }
   ] },
 { id: 'st5', bx: BX['st5'], short: 'Trockensavanne', title: 'Die Trockensavanne', sub: 'Schirmakazien und Affenbrotbäume', tag: 'Navrongo · Ghana',
   auftrag: 'Weiter geht es nach Süden bis Navrongo in Ghana. Vergleiche das Klima mit Timbuktu und finde heraus, wie der Affenbrotbaum an die Trockenheit angepasst ist.',
   notiz: `<p>Je weiter wir nach Süden fahren, desto höher wird das Gras. In der <b>Trockensavanne</b> dauert die Regenzeit <b>4,5 bis 7 Monate</b>, es fallen <b>500 bis 1000 mm</b> im Jahr. Das Gras ist <b>brusthoch</b>, es gibt einen <b>lichten Baumbestand</b> mit <b>Schirmakazien</b> und <b>Affenbrotbäumen</b>. Die Pflanzen sind an die Trockenheit angepasst: <b>Kleine, lederartige, harte Blätter</b> schützen vor zu viel Verdunstung, manche Bäume speichern Wasser im Stamm oder in der Wurzel. Trotzdem ist die Gefahr von <b>Dürren</b> hoch. Die Bauern haben <b>eine Ernte</b> im Jahr: Hirse, Mais, Bohnen und Maniok.</p>
   <p>Am Abend sitzen wir unter einem riesigen <b>Affenbrotbaum</b>. Amara klopft an den dicken Stamm: „Er ist wie ein Wasserspeicher. In der Regenzeit saugt er sich voll, und in der Trockenzeit lebt er von seinen Vorräten. Außerdem wirft er in der Trockenzeit seine Blätter ab, damit er kaum Wasser verliert.“ Dann erzählt sie eine Sage: „Als Gott die Welt erschuf, beschwerte sich der Affenbrotbaum. Er wollte unbedingt größer und schöner sein als alle anderen Bäume. Gott war zornig über das Gemecker, riss ihn aus dem Boden und steckte ihn verkehrt herum wieder in die Erde – sodass seine Wurzeln in den Himmel ragten.“</p>`,
   result: `<ul><li><b>Trockensavanne:</b> Regenzeit 4,5 bis 7 Monate, 500 bis 1000 mm.</li><li><b>Vegetation:</b> brusthohes Gras, lichter Baumbestand mit Affenbrotbäumen und Schirmakazien; kleine, harte Blätter gegen Verdunstung.</li><li>Der <b>Affenbrotbaum</b> speichert Wasser im dicken Stamm und wirft in der Trockenzeit seine Blätter ab.</li><li><b>Landnutzung:</b> eine Ernte (Hirse, Mais, Bohnen, Maniok), hohe Dürregefahr.</li></ul>`,
   figs: [routeFig(1, 'Station 5: Navrongo in Ghana.'), klimaFig('navrongo'), tabsFig([
     { t: 'Trockensavanne', src: 'img/trocken.jpg', cr: 'ki', alt: 'Trockensavanne mit brusthohem Gras und Schirmakazien', h: 'Trockensavanne', x: 'Brusthohes Gras und ein lichter Baumbestand mit Schirmakazien.' },
     { t: 'Affenbrotbaum', src: 'img/affenbrotbaum.jpg', cr: 'ki', alt: 'Großer Affenbrotbaum mit dickem Stamm in der Trockenzeit ohne Blätter', h: 'Der Affenbrotbaum', x: 'Sein dicker Stamm speichert Wasser. In der Trockenzeit wirft er seine Blätter ab – dann sehen die Äste aus wie Wurzeln.' }
   ], 'Typische Bäume der Trockensavanne.')],
   tasks: [
    { type: 'mc', q: 'Vergleiche Navrongo mit Timbuktu: Was fällt dir auf?', o: ['In Navrongo fällt viel mehr Regen und die Regenzeit dauert länger.', 'In Navrongo fällt weniger Regen.', 'In beiden Orten regnet es gleich viel.', 'In Navrongo ist es viel kälter.'], a: 0, why: 'Navrongo: 1093 mm, Timbuktu: 208 mm.' },
    { type: 'multi', q: 'Wie ist der Affenbrotbaum an die Trockenheit angepasst? Es sind mehrere Antworten richtig.', o: [['Er speichert Wasser in seinem dicken Stamm.', 1], ['Er wirft in der Trockenzeit seine Blätter ab.', 1], ['Er hat riesige, weiche Blätter.', 0], ['Er braucht jeden Tag Regen.', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['In der Trockensavanne wächst brusthohes Gras.', true], ['Kleine, harte Blätter schützen vor zu viel Verdunstung.', true], ['In der Trockensavanne gibt es zwei Ernten im Jahr.', false], ['Schirmakazien sind typische Bäume der Trockensavanne.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre: Der Affenbrotbaum ist hervorragend an die Trockenheit angepasst.', text: 'Der Affenbrotbaum kann in seinem dicken {{Stamm}} viel {{Wasser}} speichern. In der {{Trockenzeit}} wirft er seine {{Blätter}} ab, damit er weniger Wasser {{verdunstet|verliert}}.' }
   ] },
 { id: 'st6', short: 'Feuchtsavanne', title: 'Die Feuchtsavanne', sub: 'Elefantengras und Galeriewälder', tag: 'Bouaké · Elfenbeinküste',
   auftrag: 'Letzte Etappe in Westafrika: Bouaké in der Elfenbeinküste. Untersuche das Klimadiagramm und finde heraus, warum hier alles so üppig wächst.',
   notiz: `<p>In der <b>Feuchtsavanne</b> wird es richtig grün. Hier fallen die <b>größten Niederschlagsmengen</b>: <b>1000 bis 2000 mm</b> in einer Regenzeit, die <b>7 bis 9,5 Monate</b> dauert. Es wachsen ausgedehnte Grasländer und lichte Wälder. Das <b>Elefantengras</b> wird bis zu <b>sechs Meter</b> hoch – also übermannshoch! Die Bäume stehen in einzelnen Gruppen und verlieren in der kurzen Trockenzeit ihr Laub, viele sind knorrig oder korkenzieherförmig gewachsen. Entlang der <b>Flüsse</b> stehen dichtere, immergrüne Wälder, die <b>Galeriewälder</b>. Hier beginnt schon der Übergang zum tropischen Regenwald.</p>
   <p>„Weil die Regenzeit so lange dauert, schaffen die Bauern hier <b>zwei Ernten</b> im Jahr“, erzählt Amara. Angebaut werden Mais, Hirse, Bohnen, Süßkartoffeln, Bananen, Erdnüsse und Gemüse.</p>`,
   result: `<ul><li><b>Feuchtsavanne:</b> Regenzeit 7 bis 9,5 Monate, 1000 bis 2000 mm – das üppigste Pflanzenwachstum aller Savannen.</li><li><b>Vegetation:</b> übermannshohes Elefantengras, lichte Wälder, Baumgruppen, an den Flüssen immergrüne <b>Galeriewälder</b>.</li><li><b>Landnutzung:</b> zwei Ernten (z. B. Mais, Hirse, Bohnen, Süßkartoffeln, Bananen, Erdnüsse, Gemüse).</li></ul>`,
   figs: [routeFig(2, 'Station 6: Bouaké in der Elfenbeinküste.'), klimaFig('bouake'), tabsFig([
     { t: 'Feuchtsavanne', src: 'img/feucht.jpg', cr: 'ki', alt: 'Grüne Feuchtsavanne mit hohem Gras und Baumgruppen', h: 'Feuchtsavanne', x: 'Hohes Gras, Baumgruppen und lichte Wälder.' },
     { t: 'Galeriewald', src: 'img/galeriewald.jpg', cr: 'ki', alt: 'Dichter grüner Wald entlang eines Flusses in der Savanne', h: 'Galeriewald', x: 'Entlang der Flüsse wachsen dichte, immergrüne Wälder. Dort gibt es auch in der Trockenzeit genug Wasser.' },
     { t: 'Elefantengras', src: 'img/elefantengras.jpg', cr: 'ki', alt: 'Sehr hohes Elefantengras, in dem ein Elefant fast verschwindet', h: 'Elefantengras', x: 'Es wird bis zu sechs Meter hoch – höher als ein Elefant.' }
   ], 'Die Feuchtsavanne – der Übergang zum Regenwald.')],
   tasks: [
    { type: 'tf', q: 'Lies das Klimadiagramm von Bouaké. Richtig oder falsch?', items: [['Im Jahr fallen 1210 mm Niederschlag.', true], ['Es regnet in fast jedem Monat.', true], ['Die Trockenzeit ist hier am kürzesten.', true], ['Im September fällt kein Regen.', false]] },
    { type: 'match', q: 'Was gehört zusammen?', rows: [['Elefantengras', 'wird bis zu sechs Meter hoch'], ['Galeriewald', 'dichter Wald entlang der Flüsse'], ['zwei Ernten', 'möglich wegen der langen Regenzeit']], opts: ['dichter Wald entlang der Flüsse', 'möglich wegen der langen Regenzeit', 'wird bis zu sechs Meter hoch'] },
    { type: 'mc', q: 'Warum wachsen die Pflanzen in der Feuchtsavanne am üppigsten?', o: ['Hier fällt am meisten Regen und die Regenzeit dauert am längsten.', 'Hier ist es am kältesten.', 'Hier gibt es die meisten Dornsträucher.', 'Hier liegt die Wüste am nächsten.'], a: 0 },
    { type: 'sort', lv: 'p', q: 'Was bauen die Bauern an? Ordne zu.', cats: ['nur Feuchtsavanne', 'Trocken- und Feuchtsavanne'], items: [['Bananen', 0], ['Süßkartoffeln', 0], ['Erdnüsse', 0], ['Hirse', 1], ['Mais', 1], ['Bohnen', 1]] }
   ] },
 { id: 'st7', short: 'Savannen im Vergleich', title: 'Savannen im Vergleich', sub: 'Drei Savannen, drei Klimadiagramme', tag: 'Rückblick in Bouaké',
   auftrag: 'Am letzten Abend in Westafrika vergleichst du alle drei Savannen. Lege die Klimadiagramme nebeneinander und fülle die Tabelle aus.',
   notiz: `<p>Amara legt die drei Klimadiagramme nebeneinander: Timbuktu, Navrongo und Bouaké. „Alle drei haben eine <b>Trockenzeit</b>, in der die Niederschlagskurve unter die Temperaturkurve sinkt“, sagt sie. „Aber die Trockenzeit wird <b>immer länger</b>, je weiter man sich <b>vom Äquator entfernt</b>. Und die <b>jährliche Niederschlagsmenge</b> wird dabei immer <b>geringer</b>.“</p>`,
   result: `<ul><li>Alle drei Klimastationen haben eine Trockenzeit.</li><li>Je weiter vom Äquator entfernt, desto <b>länger die Trockenzeit</b> und desto <b>geringer der Jahresniederschlag</b>.</li><li>Feuchtsavanne: 7 bis 9,5 Monate Regenzeit, 1000 bis 2000 mm · Trockensavanne: 4,5 bis 7 Monate, 500 bis 1000 mm · Dornstrauchsavanne: 2 bis 4,5 Monate, 200 bis 500 mm.</li></ul>`,
   figs: [vergleichFig],
   tasks: [
    { type: 'match', q: 'Fülle die Tabelle aus: Wie lange dauert die Regenzeit?', rows: [['Feuchtsavanne', '7 bis 9,5 Monate'], ['Trockensavanne', '4,5 bis 7 Monate'], ['Dornstrauchsavanne', '2 bis 4,5 Monate']], opts: ['2 bis 4,5 Monate', '4,5 bis 7 Monate', '7 bis 9,5 Monate'] },
    { type: 'match', q: 'Wie viel Niederschlag fällt im Jahr?', rows: [['Feuchtsavanne', '1000 bis 2000 mm'], ['Trockensavanne', '500 bis 1000 mm'], ['Dornstrauchsavanne', '200 bis 500 mm']], opts: ['1000 bis 2000 mm', '200 bis 500 mm', '500 bis 1000 mm'] },
    { type: 'sort', q: 'Vegetation und Landnutzung: Zu welcher Savanne passt es?', cats: ['Feuchtsavanne', 'Trockensavanne', 'Dornstrauchsavanne'], items: [['übermannshohes Gras', 0], ['Galeriewälder an den Flüssen', 0], ['zwei Ernten', 0], ['brusthohes Gras', 1], ['Affenbrotbäume und Schirmakazien', 1], ['eine Ernte', 1], ['kniehohes Gras', 2], ['Dornsträucher und Sukkulenten', 2], ['vor allem Viehhaltung', 2]] },
    { type: 'gap', q: 'Vergleiche die drei Klimadiagramme. Ergänze den Text.', text: 'Alle drei Klimastationen haben eine {{Trockenzeit}}. Je weiter man vom {{Äquator}} entfernt ist, desto {{länger}} wird die Trockenzeit. Die jährliche {{Niederschlagsmenge}} wird dabei immer {{geringer|niedriger|kleiner}}.', extra: ['kürzer', 'Wendekreis'] }
   ] },
 { id: 'st8', bx: BX['st8'], short: 'Safari: Big Five', title: 'Safari: Die Big Five', sub: 'Tiere der Savanne', tag: 'Serengeti · Tansania',
   auftrag: 'Mit dem Flugzeug geht es nach Ostafrika in die Serengeti. Mit Amara fährst du auf Safari. Lerne die Big Five kennen und finde heraus, wie die Tiere mit Regen- und Trockenzeit leben.',
   notiz: `<p>Frühmorgens sitzen wir im offenen Geländewagen. „Heute suchen wir die <b>Big Five</b>“, flüstert Amara: <b>Elefant, Nashorn, Büffel, Löwe und Leopard</b>. „Der Name kommt von Großwildjägern. Diese fünf Tiere galten als besonders gefährlich zu jagen. Heute ‚jagen‘ die Touristen sie nur noch mit der Kamera.“</p>
   <p>In der Serengeti erleben wir auch die große <b>Tierwanderung</b>: Über eine Million <b>Gnus</b> und viele Zebras ziehen durch die Savanne. „Sie folgen dem Regen“, erklärt Amara. „Wo es geregnet hat, wächst frisches Gras. In der Trockenzeit ziehen sie weiter zu Gebieten mit Wasser und Futter. Und die Raubtiere wie Löwen folgen ihnen.“</p>`,
   result: `<ul><li>Die <b>Big Five</b> sind <b>Elefant, Nashorn, Büffel, Löwe und Leopard</b>. Der Name stammt von Großwildjägern.</li><li>Viele Pflanzenfresser wie <b>Gnus und Zebras</b> folgen dem Regen und dem frischen Gras – Raubtiere folgen ihnen.</li><li>Die <b>Serengeti</b> in Tansania ist berühmt für ihre große Tierwanderung.</li></ul>`,
   figs: [routeFig(3, 'Station 8: die Serengeti in Tansania (Ostafrika).'), tabsFig([
     { t: 'Elefant', src: 'img/elefant.jpg', cr: 'ki', alt: 'Afrikanischer Elefant in der Savanne', h: 'Afrikanischer Elefant', x: 'Das größte Landtier der Erde. Elefanten fressen Gras, Blätter und Rinde und brauchen viel Wasser.' },
     { t: 'Nashorn', src: 'img/nashorn.jpg', cr: 'ki', alt: 'Links ein grasendes Breitmaulnashorn, rechts ein Spitzmaulnashorn an einem Busch', h: 'Nashorn', x: 'In Afrika leben zwei Nashornarten. Links: Das Breitmaulnashorn hat ein breites, eckiges Maul und frisst Gras. Rechts: Das Spitzmaulnashorn zupft mit seiner spitzen Oberlippe Blätter von Büschen. Beide sind durch Wilderei stark bedroht.' },
     { t: 'Büffel', src: 'img/bueffel.jpg', cr: 'ki', alt: 'Kaffernbüffel in einer Herde', h: 'Kaffernbüffel', x: 'Büffel leben in großen Herden und verteidigen sich gemeinsam gegen Löwen.' },
     { t: 'Löwe', src: 'img/loewe.jpg', cr: 'ki', alt: 'Löwe liegt im hohen Gras', h: 'Löwe', x: 'Löwen leben in Rudeln. Meist jagen die Löwinnen, oft gemeinsam.' },
     { t: 'Leopard', src: 'img/leopard.jpg', cr: 'ki', alt: 'Leopard auf dem Ast eines Baumes', h: 'Leopard', x: 'Leoparden jagen allein und ziehen ihre Beute oft auf einen Baum, damit sie ihnen niemand wegnimmt.' }
   ], 'Die Big Five – tippe sie nacheinander an.')],
   tasks: [
    { type: 'multi', q: 'Welche Tiere gehören zu den Big Five? Es sind mehrere Antworten richtig.', o: [['Elefant', 1], ['Nashorn', 1], ['Büffel', 1], ['Löwe', 1], ['Leopard', 1], ['Giraffe', 0], ['Zebra', 0], ['Gepard', 0]] },
    { type: 'mc', q: 'Woher kommt der Name „Big Five“?', o: ['Großwildjäger hielten diese fünf Tiere für besonders gefährlich zu jagen.', 'Es sind die fünf größten Tiere der Erde.', 'Es sind die fünf schnellsten Tiere.', 'Sie leben nur in fünf Ländern.'], a: 0 },
    { type: 'order', q: 'Die große Tierwanderung: Bringe die Schritte in die richtige Reihenfolge.', items: ['Es regnet, frisches Gras wächst.', 'Gnus und Zebras ziehen zu den grünen Weiden.', 'Die Löwen folgen den Herden.', 'Die Trockenzeit kommt, das Gras vertrocknet.', 'Die Herden ziehen weiter zu Gebieten mit Wasser und Futter.'] },
    { type: 'mc', lv: 'p', q: 'Warum folgen die Gnus dem Regen?', o: ['Wo es geregnet hat, wächst frisches Gras – ihr Futter.', 'Sie mögen es, nass zu werden.', 'Im Regen sehen die Löwen sie nicht.', 'Sie trinken nur Regenwasser aus Pfützen.'], a: 0 }
   ] },
 { id: 'st9', short: 'Savanne heute', title: 'Savanne heute', sub: 'Wilderei, Feuer und Klimawandel · Stand: Dezember 2026', tag: 'Ranger-Station · Serengeti',
   auftrag: 'In der Ranger-Station erzählt dir Amara, was sie bei ihrer Arbeit beschäftigt. Untersuche die aktuellen Zahlen und Grafiken.',
   notiz: `<p><b>Wilderei:</b> „Unsere größte Sorge sind die Wilderer“, sagt Amara. <b>Nashörner</b> werden wegen ihres <b>Horns</b> getötet, <b>Elefanten</b> wegen ihrer Stoßzähne aus <b>Elfenbein</b>. Um 1960 lebten in Afrika noch über 100 000 <b>Spitzmaulnashörner</b>, Mitte der 1990er-Jahre nur noch etwa 2 300. Dank Schutzprogrammen sind es wieder mehr: Ende 2024 waren es <b>6 788</b>. Es gibt eine gute Nachricht: Die Nashorn-Wilderei war 2024 so niedrig wie seit 2011 nicht mehr. Trotzdem wurde etwa <b>alle 15 Stunden</b> ein Nashorn gewildert. Die <b>Breitmaulnashörner</b> sind auf 15 752 Tiere zurückgegangen, auch wegen Dürren.</p>
   <p><b>Buschfeuer:</b> Afrika wird auch „<b>Feuerkontinent</b>“ genannt. Etwa <b>70 %</b> der Fläche, die jedes Jahr auf der Erde brennt, liegt in Afrika. Die meisten Feuer legen <b>Menschen</b>, um Weideland und Felder zu schaffen. Feuer gehören aber auch zur Natur der Savanne: Sie verhindern, dass zu viele Büsche wachsen, und danach sprießt frisches Gras. Weil heute mehr Land beackert wird, brennt es seltener – und dann wachsen die Büsche.</p>
   <p><b>Klimawandel:</b> In vielen Savannen breiten sich <b>Büsche und Bäume</b> aus und verdrängen das Gras. Man nennt das <b>Verbuschung</b>. Ein Grund ist der höhere <b>Kohlendioxid-Gehalt</b> der Luft, von dem Bäume und Büsche stärker profitieren als Gräser. Weitere Gründe sind weniger Feuer und mehr Weidetiere. Für Grasfresser wie Zebras, Gnus und das Vieh der Hirten bleibt dadurch weniger Futter.</p>`,
   result: `<ul><li><b>Wilderei</b> bedroht Nashörner (Horn) und Elefanten (Elfenbein). Spitzmaulnashörner erholen sich langsam (Ende 2024: 6 788), Breitmaulnashörner nehmen ab.</li><li>Etwa <b>70 %</b> der weltweiten Brandfläche liegt in Afrika. Die meisten Feuer legen Menschen. Feuer halten die Savanne offen.</li><li><b>Verbuschung:</b> Büsche verdrängen das Gras, u. a. wegen mehr CO₂, weniger Feuer und mehr Weidetieren.</li></ul>`,
   figs: [nashornFig, feuerFig, buschFig, picFig('img/buschfeuer.jpg', 'Buschfeuer in der Savanne mit Rauch, dahinter Akazien', 'Buschfeuer in der Trockenzeit: Danach treibt frisches Gras aus.', 'ki')],
   tasks: [
    { type: 'match', q: 'Warum werden die Tiere gewildert?', rows: [['Nashorn', 'wegen des Horns'], ['Elefant', 'wegen der Stoßzähne aus Elfenbein']], opts: ['wegen der Stoßzähne aus Elfenbein', 'wegen des Fells', 'wegen des Horns'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Ende 2024 gab es in Afrika 6 788 Spitzmaulnashörner.', true], ['Um 1960 gab es weniger Spitzmaulnashörner als heute.', false], ['Etwa 70 % der Brandfläche der Erde liegt in Afrika.', true], ['Die meisten Buschfeuer in Afrika entstehen durch Blitze.', false]] },
    { type: 'mc', q: 'Was bedeutet „Verbuschung“?', o: ['Büsche und Bäume breiten sich aus und verdrängen das Gras.', 'Alle Büsche werden abgebrannt.', 'Die Savanne wird zur Wüste.', 'Die Tiere fressen alle Büsche auf.'], a: 0 },
    { type: 'multi', lv: 'p', q: 'Welche Gründe für die Verbuschung nennen Forscher? Es sind mehrere Antworten richtig.', o: [['mehr Kohlendioxid in der Luft', 1], ['weniger Buschfeuer', 1], ['mehr Weidetiere', 1], ['mehr Nashörner', 0], ['kältere Winter', 0]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum Feuer für die Savanne wichtig sind.', text: 'Feuer verhindern, dass zu viele {{Büsche}} wachsen. Nach einem Feuer treibt frisches {{Gras}} aus, das die Tiere gern fressen. Brennt es seltener, kommt es zur {{Verbuschung}}.' }
   ] },
 { id: 'bonus', short: 'Bonus: Kababish', title: 'Bonus: Bei den Kababish', sub: 'Nomaden in der Dornsavanne', bonus: 1, tag: 'Bonus · Sudan',
   auftrag: 'Freiwillige Zusatzstation: Lerne die Kababish kennen, Nomaden in der Dornsavanne des Sudan. Schreibe danach einen Bericht über ihr Leben aus der Sicht eines Kababish-Mädchens oder eines Kababish-Jungen.',
   notiz: `<p>Die Menschen in den Savannen Afrikas kennen keine Jahreszeiten wie Frühling, Sommer, Herbst und Winter, sondern nur die Regenzeit und die Trockenzeit. In der Dornsavanne im Sudan leben die <b>Kababish</b>. Sie haben sich als <b>Nomaden</b> an den Wechsel von Regenzeit und Trockenzeit angepasst.</p>`,
   result: `<ul><li>Die <b>Kababish</b> sind Nomaden in der Dornsavanne im Sudan.</li><li>Sie haben keinen festen Wohnort, leben in Zelten und ziehen mit Schafen, Rindern, Ziegen und Kamelen umher.</li><li>In der <b>Regenzeit</b> (Juli, August) sind ihre Weideplätze im <b>Norden</b>, in der <b>Trockenzeit</b> im <b>Süden</b>.</li></ul>`,
   figs: [picFig('img/kababish.jpg', 'Gemalte Nomadenfamilie mit Kamelen und Rindern auf Wanderschaft in der Dornsavanne', 'Die Kababish auf ihrer Wanderung.', 'ki'), cardFig('Informationen zum Leben der Kababish', [['Lage des Stammesgebiets', 'in der Dornsavanne im Sudan'], ['Lebensweise', 'Nomaden, das heißt, sie haben keinen festen Wohnort. Mit ihren Tieren sind sie ständig auf Wanderschaft.'], ['Unterkunft', 'Zelte, der gesamte Haushalt wird mitgenommen'], ['Kleidung', 'weite, lange Gewänder, Schutz vor der Sonneneinstrahlung'], ['Tiere', 'Schafe, Rinder, Ziegen, Kamele'], ['Grund der Wanderung', 'Suche nach Weideplätzen für die Tiere'], ['Weideplätze', 'während der Regenzeit im Juli und August im Norden, während der Trockenzeit im Süden'], ['Schulausbildung', 'keine']])],
   tasks: [
    { type: 'sort', q: 'Wo sind die Kababish? Ordne zu.', cats: ['Regenzeit (Juli, August)', 'Trockenzeit'], items: [['Weideplätze im Norden', 0], ['frisches Gras weit im Norden', 0], ['Weideplätze im Süden', 1], ['Wasserstellen im Süden', 1]] },
    { type: 'multi', q: 'Was passt zum Leben der Kababish? Es sind mehrere Antworten richtig.', o: [['Sie haben keinen festen Wohnort.', 1], ['Sie wohnen in Zelten.', 1], ['Sie halten Schafe, Rinder, Ziegen und Kamele.', 1], ['Sie tragen weite, lange Gewänder.', 1], ['Sie wohnen in festen Häusern.', 0], ['Die Kinder gehen jeden Tag zur Schule.', 0]] },
    { type: 'bericht', q: 'Berichte über das Leben der Kababish aus der Sicht eines Kababish-Mädchens oder eines Kababish-Jungen.' }
   ] },
 { id: 'bonus2', short: 'Bonus: Fährte?', title: 'Bonus: Fährte oder Fehlspur?', sub: 'Savannen-Wissen für Besserwisser', bonus: 1, tag: 'Bonus',
   auftrag: 'Freiwillige Zusatzstation: Amara zeigt dir 30 Spuren im Sand. Zu jeder Spur gibt es eine Aussage. Stimmt sie, bist du auf der richtigen Fährte. Stimmt sie nicht, ist es eine Fehlspur. Du hast bei jeder Aussage nur einen Versuch. Mit mindestens 24 richtigen Fährten findest du zurück zur Ranger-Station. Achte auf die 💡 Besserwisser-Fakten!',
   notiz: `<p>„Eine gute Rangerin kann Spuren lesen“, sagt Amara und kniet sich in den Sand. „Und sie kann echte Fakten von Gerüchten unterscheiden. Mal sehen, ob du das auch kannst!“</p>`,
   figs: [picFig('img/faehrte.jpg', 'Tierspuren im Sand der Savanne', 'Welche Spur führt zum Ziel?', 'ki')],
   tasks: [{ type: 'quiz', data: 'SP', need: 24, icons: ['🐾', '❌'], unit: 'Fährten', okTxt: 'Richtig – du bist auf der richtigen Fährte! 🐾', noTxt: 'Leider eine Fehlspur. ❌', winTxt: 'Geschafft! Mit # richtigen Fährten findest du sicher zurück zur Ranger-Station.', loseTxt: 'Nur # richtige Fährten – du hast dich verlaufen.', q: 'Stimmt die Aussage? Entscheide bei jeder Spur.' }] },
 { id: 'final', short: 'Ranger-Prüfung', title: 'Ranger-Prüfung', sub: 'Zeig, was du gelernt hast', final: 1, tag: 'Abschluss',
   auftrag: 'Zum Schluss stellt dir Amara die Fragen der Ranger-Prüfung. Wenn du alle Stationen erforscht und die Prüfung bestanden hast, bekommst du dein Ranger-Diplom.',
   figs: [routeFig(3, 'Geschafft: von Timbuktu bis in die Serengeti.')],
   tasks: [
    { type: 'mc', q: 'Was sind Savannen?', o: ['Grasländer mit einzeln stehenden Bäumen und Sträuchern im tropischen Wechselklima', 'dichte Wälder am Äquator', 'Trockengebiete ohne Pflanzen', 'Nadelwälder im Norden'], a: 0 },
    { type: 'order', q: 'Ordne die Savannen von der Wüste bis zum Äquator.', items: ['Dornstrauchsavanne', 'Trockensavanne', 'Feuchtsavanne'] },
    { type: 'match', q: 'Wie lange dauert die Regenzeit?', rows: [['Dornstrauchsavanne', '2 bis 4,5 Monate'], ['Trockensavanne', '4,5 bis 7 Monate'], ['Feuchtsavanne', '7 bis 9,5 Monate']], opts: ['2 bis 4,5 Monate', '4,5 bis 7 Monate', '7 bis 9,5 Monate'] },
    { type: 'sort', q: 'Zu welcher Savanne passt es?', cats: ['Dornstrauchsavanne', 'Trockensavanne', 'Feuchtsavanne'], items: [['kniehohes Gras, Dornsträucher', 0], ['vor allem Viehhaltung', 0], ['Affenbrotbäume, Schirmakazien', 1], ['eine Ernte', 1], ['Elefantengras, Galeriewälder', 2], ['zwei Ernten', 2]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Je weiter vom Äquator entfernt, desto kürzer die Regenzeit.', true], ['Der Affenbrotbaum speichert Wasser in seinem Stamm.', true], ['Zu den Big Five gehört die Giraffe.', false], ['In den Savannen gibt es vier Jahreszeiten.', false]] },
    { type: 'multi', q: 'Was bedroht die Savannen und ihre Tiere heute? Es sind mehrere Antworten richtig.', o: [['Wilderei', 1], ['Verbuschung', 1], ['Dürren', 1], ['zu viel Schnee', 0]] },
    { type: 'gap', lv: 'p', q: 'Vergleiche die drei Savannen. Ergänze den Text.', text: 'Je weiter man sich vom {{Äquator}} entfernt, desto kürzer wird die {{Regenzeit}} und desto weniger {{Niederschlag}} fällt. Deshalb wird auch die Vegetation immer {{niedriger|spärlicher}}: Aus dem übermannshohen Gras der {{Feuchtsavanne}} wird das kniehohe Gras der {{Dornstrauchsavanne}}.' }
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
    if (miss.length) { box.className = 'result locked'; box.innerHTML = `<div><b>Fast geschafft!</b><span>Du hast die Prüfung bestanden. Für dein Ranger-Diplom fehlt dir noch der Stempel „Erforscht“ bei Station ${miss.join(', ')}.</span></div>`; return; }
    box.className = 'result open'; window.lwFertig&&lwFertig(); box.innerHTML = `<div class="finwrap">${diplomHTML()}</div>`; bindDiplom(); return;
  }
  box.className = 'result open'; box.innerHTML = `<div class="rtext"><h3>Das hast du herausgefunden</h3>${s.result}</div>${STAMP(true)}`;
}
function diplomHTML() {
  let name = store.get('name', '');
  const d = new Date(), dat = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  return `<div class="belohn"><img src="img/belohnung.jpg" alt="Savanne im Abendlicht mit Elefanten und Akazien" onerror="this.parentNode.classList.add('noimg')"><div class="bl"><span>Geschafft!</span><small>Du hast alle drei Savannen und die Big Five erforscht.</small></div>${[12, 30, 52, 70, 88].map((x, i) => `<i class="lat" style="left:${x}%;animation-delay:${i * .7}s"></i>`).join('')}</div><div class="diplom"><div class="dframe"><p class="dsmall">Klasse 7 · Geografie</p><h3>Ranger-Diplom</h3><p>Hiermit wird bestätigt, dass</p>
  <input id="dname" class="dname" placeholder="Schreibe hier deinen Namen" value="${String(name).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}" aria-label="Dein Name">
  <p>mit Rangerin Amara die <b>Savannen Afrikas</b> von Timbuktu bis in die Serengeti erforscht hat.</p>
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
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Deine Reise durch die Savannen</h2><p>Mit <b>Rangerin Amara</b> reist du von <b>Timbuktu</b> am Rand der Sahara nach Süden durch alle drei Savannen – <b>Dornstrauch-, Trocken- und Feuchtsavanne</b>. Danach geht es auf <b>Safari in die Serengeti</b> zu den Big Five. An jeder Station bekommst du einen <b>Forscherauftrag</b>: Du untersuchst Karten, Fotos und Grafiken und liest im Reisetagebuch. Wenn du alle Aufgaben einer Station gelöst hast, bekommst du den Stempel <b>„Erforscht“</b> – und am Ende dein <b>Ranger-Diplom</b>. Die Bonusstationen mit dem Stern sind freiwillig.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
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
