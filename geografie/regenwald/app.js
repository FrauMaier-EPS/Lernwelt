{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('rgw_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('rgw_' + k, JSON.stringify(v)); } catch (e) {} }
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


const KLIMA = {
  kisangani: { n: 'Kisangani', land: 'DR Kongo', hm: 460, lage: '0° / 25° O', T: 25.4, N: 1804, t: [26, 26, 26, 26, 26, 25, 25, 25, 25, 25, 25, 25], p: [95, 115, 152, 181, 167, 115, 100, 186, 174, 228, 177, 114] }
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


/* ================= Tukan Tico ================= */
function ticoFig(txt) { return root => { root.innerHTML = `<div class="kidcard"><span class="kid big"><b>T</b><img src="img/tico.jpg" alt="" onerror="this.remove()"></span><div><b>Tukan Tico</b><span>dein Reisebegleiter</span><p>${txt}</p></div></div>`; return ''; }; }

/* ================= Weltkarte der Tropen ================= */
const STOPS = [['Manaus', 'Amazonien', ['st1', 'st2', 'st3', 'st4']], ['Kisangani', 'Kongobecken', ['st5', 'st6', 'st7']], ['Borneo', 'Borneo', ['st8', 'st9']]];
function weltSVG(cur) {
  const M = window.WMAP, D = id => typeof done === 'function' && ST.find(s => s.id === id) && done(ST.find(s => s.id === id));
  const pts = STOPS.map(s => M.pl[s[0]]);
  let route = '';
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 70; route += `<path d="M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}" fill="none" stroke="#7b4a1a" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>`; }
  const marks = STOPS.map(([k, lab, ids], i) => { const [x, y] = pts[i], ok = ids.every(D), on = cur === i; return `<g><circle cx="${x}" cy="${y}" r="${on ? 13 : 10}" fill="${ok ? '#1f8a4c' : on ? '#e07b1f' : '#fff'}" stroke="#2a2118" stroke-width="3"/>${ok ? `<path d="M${x - 5},${y} l4,4 l7,-8" stroke="#fff" stroke-width="3" fill="none"/>` : ''}<text x="${x}" y="${y + (i === 1 ? -22 : 34)}" class="ml" text-anchor="middle">${lab}</text></g>`; }).join('');
  return `<svg viewBox="0 0 ${M.w} ${M.h}" class="wmap" role="img" aria-label="Weltkarte der Tropen mit der Reiseroute Amazonien, Kongobecken, Borneo"><style>.ml{font-family:Nunito,sans-serif;font-weight:800;font-size:17px;fill:#2a2118;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}</style>
  <rect width="${M.w}" height="${M.h}" fill="#a9d3ea"/>
  ${M.c.map(c => `<path d="${c.d}" fill="${c.rf ? '#5f9e4a' : '#efe6d2'}" stroke="${c.rf ? '#3f7a32' : '#b9a887'}" stroke-width=".8"/>`).join('')}
  <path d="${M.riv}" fill="none" stroke="#2f7fd8" stroke-width="1.6"/>
  <line x1="0" x2="${M.w}" y1="${M.eq}" y2="${M.eq}" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="8 6"/><text x="8" y="${M.eq - 6}" class="ml" text-anchor="start" style="fill:#c0392b;font-size:14px">Äquator</text>
  <line x1="0" x2="${M.w}" y1="${M.tn}" y2="${M.tn}" stroke="#8a6d4a" stroke-width="1.2" stroke-dasharray="4 6"/><text x="8" y="${M.tn - 6}" class="ml" text-anchor="start" style="font-size:13px">nördlicher Wendekreis</text>
  <line x1="0" x2="${M.w}" y1="${M.ts}" y2="${M.ts}" stroke="#8a6d4a" stroke-width="1.2" stroke-dasharray="4 6"/><text x="8" y="${M.ts + 18}" class="ml" text-anchor="start" style="font-size:13px">südlicher Wendekreis</text>
  ${route}${marks}</svg>`;
}
function routeFig(cur, txt) { return root => { root.innerHTML = `<div class="svgw">${weltSVG(cur)}</div><div class="legende"><span><i style="background:#5f9e4a"></i>Staaten mit großen Regenwaldgebieten</span><span><i style="background:#2f7fd8;height:3px"></i>Amazonas und Kongo</span></div>`; return txt; }; }

/* ================= Stockwerkbau ================= */
const STOCK = [['riesen', 'Urwaldriesen', 'Einzelne Bäume, die bis zu 60 Meter hoch werden können. Sie ragen aus dem Kronendach heraus.'], ['krone', 'Kronendach', 'Ein dichtes Blätterdach, das nur wenig Licht durchlässt. Hier wachsen Lianen und Pflanzen ohne Kontakt zum Boden. Hier leben die meisten Tiere.'], ['baum', 'Baumschicht', 'Eine Schicht von Bäumen, die über 30 Meter hoch sind.'], ['strauch', 'Baum- und Strauchschicht', 'Hier wachsen kleinere und junge Bäume und Sträucher.'], ['kraut', 'Krautschicht', 'Es ist dunkel und windstill. Die Pflanzen hier haben besonders große Blätter – so fällt mehr Licht auf sie.']];
function stockFig(root) {
  const Z = [[41, 135], [135, 234], [234, 328], [328, 410], [410, 586]];
  root.innerHTML = `<div class="svgw stockw"><svg viewBox="0 0 900 600" role="img" aria-label="Stockwerkbau des tropischen Regenwaldes" style="border-radius:12px;display:block"><image href="img/stockwerke.jpg" width="900" height="600"/>
  ${Z.map(([a, b], i) => `<g data-part="${STOCK[i][0]}" class="hit zhit"><rect x="4" y="${a + 2}" width="892" height="${b - a - 4}" rx="10"/></g>`).join('')}</svg></div>
  <style>.stockw .zhit rect{fill:transparent;stroke:transparent;stroke-width:5}.stockw .zhit:hover rect{stroke:rgba(255,255,255,.75)}.stockw .zhit.sel rect{stroke:#e07b1f;fill:rgba(255,255,255,.16)}.stockw .zhit{cursor:pointer}</style>`;
  const INFO = {}; STOCK.forEach(s => INFO[s[0]] = [s[1], s[2]]);
  infoBox(root, INFO, 'Tippe von oben nach unten ins Bild und lies, welches Stockwerk dort liegt.');
  return 'Der Regenwald ist wie ein Hochhaus mit mehreren Stockwerken aufgebaut.';
}

/* ================= Nährstoffkreislauf ================= */
const KREIS = ['Blätter, Äste und Früchte fallen herab', 'Wurzelpilze und Kleinlebewesen zersetzen alles sofort', 'Nährstoffe werden frei', 'Flache Wurzeln nehmen die Nährstoffe sofort auf', 'Die Pflanzen wachsen'];
function kreisFig(root) {
  const P = [[.62, .34], [.88, .55], [.58, .70], [.24, .80], [.22, .40]];
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 1448 1086" role="img" aria-label="Gemalter Querschnitt: Laub fällt vom Regenwaldbaum, wird am Boden zersetzt, flache Wurzeln nehmen die Nährstoffe auf" style="border-radius:12px;display:block"><image href="img/kreislauf.jpg" width="1448" height="1086"/>
  ${P.map(([x, y], i) => `<g><circle cx="${x * 1448}" cy="${y * 1086}" r="38" fill="#3f7a32" stroke="#fff" stroke-width="6"/><text x="${x * 1448}" y="${y * 1086 + 16}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="44" fill="#fff">${i + 1}</text></g>`).join('')}</svg></div>
  <ol class="kreis">${KREIS.map(k => `<li>${k}</li>`).join('')}</ol>`;
  return 'Der geschlossene Nährstoffkreislauf: Fast alle Nährstoffe stecken in den Pflanzen, nur eine winzige Menge im Boden.';
}

/* ================= Tageszeitenklima ================= */
const TAG = [['Morgens', 'Die Sonne geht auf. Über dem Wald liegt Nebel, die Luft ist feucht. Es ist angenehm warm.'], ['Mittags', 'Die Sonne steht hoch, viel Wasser verdunstet aus dem Wald. Die feuchte Luft steigt auf, riesige Quellwolken türmen sich.'], ['Nachmittags', 'Es gewittert, ein heftiger Platzregen prasselt auf den Wald.'], ['Abends', 'Der Regen hört auf, die Wolken lösen sich auf. Die Sonne geht unter – das ganze Jahr etwa um 18 Uhr.']];
function tagFig(root) {
  const W = 1600, H = 533;
  root.innerHTML = `<div class="svgw tagw"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ein Tag im Regenwald in vier Bildern: morgens, mittags, nachmittags, abends" style="border-radius:12px;display:block"><rect width="${W}" height="${H}" fill="#e7efe2"/><image href="img/tag.jpg" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
  ${TAG.map((t, i) => `<g data-part="t${i}" class="hit zhit"><rect x="${i * W / 4 + 4}" y="4" width="${W / 4 - 8}" height="${H - 8}" rx="12"/></g>`).join('')}</svg></div>
  <style>.tagw .zhit{cursor:pointer}.tagw .zhit rect{fill:transparent;stroke:transparent;stroke-width:7}.tagw .zhit:hover rect{stroke:rgba(255,255,255,.75)}.tagw .zhit.sel rect{stroke:#e07b1f;fill:rgba(255,255,255,.12)}</style>`;
  const INFO = {}; TAG.forEach((t, i) => INFO['t' + i] = t);
  infoBox(root, INFO, 'Tippe auf ein Bild und lies, wie der Tag im Regenwald abläuft.');
  return 'So läuft fast jeder Tag des Jahres im Regenwald ab.';
}

/* ================= Zeitung ================= */
function zeitungFig(root) {
  root.innerHTML = `<div class="zeitung"><div class="zkopf"><b>Regenwald-Kurier</b><span>Interview</span></div><h4>Wer zerstört den Regenwald?</h4><p class="zlead">Tico hat in Borneo eine Regenwald-Expertin getroffen und ihr Fragen gestellt.</p>
  <p><b>Tico:</b> Zerstören die Menschen, die im Regenwald wohnen, den Wald mit ihrem Wanderfeldbau?</p>
  <p><b>Expertin:</b> Meistens nicht. Viele Familien legen nur kleine Felder für den eigenen Bedarf an und ziehen nach einigen Jahren weiter. Dann kann der Wald wieder nachwachsen. Schwierig wird es erst, wenn zu viele Menschen auf zu wenig Fläche leben und die Felder nicht mehr lange genug brachliegen.</p>
  <p><b>Tico:</b> Wer zerstört dann die großen Flächen?</p>
  <p><b>Expertin:</b> Vor allem große Betriebe. Sie roden riesige Flächen und legen <b>Plantagen</b> an, auf denen nur eine einzige Pflanze wächst, zum Beispiel <b>Ölpalmen, Kakao oder Kaffee</b>. In Südamerika brennen <b>Viehzüchter</b> den Wald nieder, um <b>Weideland</b> für Rinder zu gewinnen oder Futter wie Soja anzubauen.</p>
  <p><b>Tico:</b> Und das Holz?</p>
  <p><b>Expertin:</b> Wertvolle <b>Edelhölzer</b> wie Mahagoni oder Teak wachsen nur vereinzelt. Um sie zu fällen und abzutransportieren, werden viele andere Bäume geschlagen, <b>Straßen</b> gebaut und Camps errichtet. Dazu kommt der <b>Abbau von Bodenschätzen</b> wie Bauxit, Kupfer oder Zinn. Für die Fabriken braucht man Strom, deshalb werden <b>Staudämme</b> gebaut – die Stauseen überfluten für immer große Waldflächen.</p></div>`;
  return 'Ein ausgedachtes Interview, aufgeschrieben nach deinem Arbeitsblatt.';
}

/* ================= Regenwald heute ================= */
function heuteFig(root) {
  const bars = [['2024', 6.7, '#c0392b', 'Rekordjahr – viele Waldbrände'], ['2025', 4.3, '#e07b1f', '36 % weniger als 2024']];
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 900 300" role="img" aria-label="Verlust von tropischem Urwald 2024 und 2025 in Millionen Hektar"><rect width="900" height="300" fill="#fff"/>
  <text x="30" y="34" font-family="Fredoka,Nunito" font-weight="600" font-size="22" fill="#2a2118">Verlorener tropischer Urwald pro Jahr</text>
  ${bars.map(([j, v, c, t], i) => { const y = 70 + i * 100, w = v * 75; return `<text x="30" y="${y + 38}" font-family="Nunito" font-weight="800" font-size="22" fill="#2a2118">${j}</text><rect x="100" y="${y}" width="${w}" height="58" rx="8" fill="${c}"/><text x="${110 + w}" y="${y + 28}" font-family="Nunito" font-weight="800" font-size="22" fill="#2a2118">${String(v).replace('.', ',')} Mio. Hektar</text><text x="${110 + w}" y="${y + 52}" font-family="Nunito" font-weight="700" font-size="16" fill="#6d5d47">${t}</text>`; }).join('')}
  </svg></div><div class="bigstat"><div><b>11</b><span>Fußballfelder Urwald gingen 2025 pro Minute verloren</span></div><div><b>42 %</b><span>davon durch Feuer</span></div><div><b>–11 %</b><span>Abholzung in Brasiliens Amazonasgebiet (Aug. 2024–Juli 2025)</span></div></div>`;
  return 'Quelle: Global Forest Watch (Universität Maryland / WRI), Daten von 2026; Brasilien: INPE (PRODES). 4,3 Millionen Hektar sind etwa so groß wie Dänemark.';
}

/* ================= Klimadiagramm selbst zeichnen (Kisangani) ================= */
R2.zeichnen = function (t, c) {
  const K = KLIMA[t.k], plus = LV[0] === 'p';
  const x0 = 60, s = 4.6, TOP = 70, y0 = 50 + TOP * s, cw = 38, VH = y0 + 40;
  const mm = v => v <= 50 ? v * 2 : 100 + (v - 50) * 10;
  const val = { p: Array(12).fill(0), t: plus ? Array(12).fill(null) : K.t.slice() };
  let mode = 'p', down = false;
  c.insertAdjacentHTML('beforeend', `<div class="tabelle"><table><tr><th></th>${MO.map(m => `<th>${m}</th>`).join('')}</tr><tr><th style="color:#c0392b">°C</th>${K.t.map(v => `<td>${v}</td>`).join('')}</tr><tr><th style="color:#2f7fd8">mm</th>${K.p.map(v => `<td>${v}</td>`).join('')}</tr></table></div>
  ${plus ? `<div class="ctrl zmode"><button data-m="p" aria-pressed="true">Niederschlag (Säulen)</button><button data-m="t" aria-pressed="false">Temperatur (Punkte)</button></div>` : '<p class="hint">Die Temperaturkurve ist schon eingezeichnet. Zeichne die Niederschlagssäulen: Tippe oder ziehe in jedem Monat auf die richtige Höhe. Achtung: Über 100 mm ist ein Kästchen 100 mm hoch.</p>'}
  <div class="svgw zbox"></div>`);
  const okP = i => Math.abs(val.p[i] - K.p[i]) <= Math.max(5, K.p[i] * .1), okT = i => val.t[i] != null && Math.abs(val.t[i] - K.t[i]) <= 1.5;
  const draw = (chk) => {
    let g = '';
    for (let v = 0; v <= TOP; v += 5) { const lab = v <= 50 ? v * 2 : 100 + (v - 50) * 10; g += `<line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0 - v * s}" y2="${y0 - v * s}" stroke="${v === 50 ? '#555' : v % 10 ? '#f0f0f0' : '#d8d8d8'}"/>${v % 10 ? '' : `${v <= 40 ? `<text x="${x0 - 8}" y="${y0 - v * s + 6}" text-anchor="end" class="ka r">${v}</text>` : ''}<text x="${x0 + 12 * cw + 8}" y="${y0 - v * s + 6}" class="ka b">${lab}</text>`}`; }
    const bars = val.p.map((n, i) => `<rect x="${x0 + i * cw + 7}" y="${y0 - ky(n) * s}" width="${cw - 14}" height="${ky(n) * s}" fill="${n > 100 ? '#1f5fa8' : '#2f7fd8'}" ${chk ? `stroke="${okP(i) ? '#1f8a4c' : '#c8362c'}" stroke-width="4"` : ''}/>${n ? `<text x="${x0 + i * cw + cw / 2}" y="${y0 - ky(n) * s - 6}" text-anchor="middle" class="ka b" style="font-size:12px">${n}</text>` : ''}`).join('');
    const pts = val.t.map((v, i) => v == null ? null : [x0 + i * cw + cw / 2, y0 - v * s]);
    const line = pts.filter(Boolean).length > 1 ? `<polyline points="${pts.filter(Boolean).join(' ')}" fill="none" stroke="#c0392b" stroke-width="3"/>` : '';
    const dots = plus ? pts.map((p, i) => p ? `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#c0392b" ${chk ? `stroke="${okT(i) ? '#1f8a4c' : '#2a2118'}" stroke-width="3"` : ''}/>` : '').join('') : '';
    $('.zbox', c).innerHTML = `<svg viewBox="0 0 600 ${VH}" class="klima zsvg" role="img" aria-label="Leeres Klimadiagramm ${K.n} zum Zeichnen"><style>.ka{font-family:Nunito,sans-serif;font-weight:800;font-size:15px}.ka.r{fill:#c0392b}.ka.b{fill:#2f7fd8}</style><rect width="600" height="${VH}" fill="#fff"/>
    <text x="${x0}" y="24" font-family="Fredoka,Nunito" font-weight="600" font-size="21" fill="#2a2118">${K.n} (${K.land}), ${K.hm} m</text>
    ${g}${bars}${line}${dots}<line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0}" y2="${y0}" stroke="#2a2118" stroke-width="2"/>
    ${MO.map((m, i) => `<text x="${x0 + i * cw + cw / 2}" y="${y0 + 24}" text-anchor="middle" class="ka" fill="#2a2118">${m}</text>`).join('')}
    <rect x="${x0}" y="${y0 - TOP * s}" width="${12 * cw}" height="${TOP * s + 10}" fill="transparent" class="zhit2" style="cursor:crosshair;touch-action:none"/></svg>`;
    const hit = $('.zhit2', c), svg = $('.zsvg', c);
    const set = e => {
      const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 600, y = (e.clientY - r.top) / r.height * VH;
      const i = Math.floor((x - x0) / cw); if (i < 0 || i > 11) return;
      const v = Math.max(0, Math.min(TOP, (y0 - y) / s));
      if (mode === 'p') { const m = mm(v); val.p[i] = m <= 100 ? Math.round(m) : Math.round(m / 2) * 2; } else val.t[i] = Math.round(Math.min(40, v) * 2) / 2;
      draw(false);
    };
    hit.onpointerdown = e => { down = true; set(e); };
    svg.onpointermove = e => { if (down) set(e); };
    window.onpointerup = () => { down = false; };
  };
  if (plus) $$('.zmode button', c).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('.zmode button', c).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  draw(false);
  actions(c, () => {
    const ok = val.p.every((n, i) => okP(i)) && val.t.every((v, i) => okT(i));
    draw(true);
    return { ok, msg: ok ? 'Super – dein Klimadiagramm stimmt!' : `Noch nicht ganz. Rot umrandet: Diese Säulen passen noch nicht${plus ? ', schwarz umrandete Punkte ebenso' : ''}. Schau in die Tabelle.` };
  }, () => { val.p = K.p.slice(); val.t = K.t.slice(); draw(true); return 'So sieht das richtige Klimadiagramm aus. Schau es dir genau an.'; });
};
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


/* ================= Wer bin ich? (Tier-Rätsel) ================= */
R2.raten = function (t, c) {
  let k = 0, h = 0, pts = 0, wrong = [];
  c.insertAdjacentHTML('beforeend', `<div class="fmq rq"></div>`);
  const box = () => $('.rq', c);
  const ask = () => {
    const it = t.items[k];
    box().innerHTML = `<div class="fmnr">Rätsel ${k + 1} von ${t.items.length} · ${'🔍'.repeat(h + 1)}</div>
    <ul class="rqclues">${it.clues.slice(0, h + 1).map(x => `<li>${x}</li>`).join('')}</ul>
    <div class="ctrl rqopts">${it.o.map(o => `<button data-o="${o}" ${wrong.includes(o) ? 'disabled class="no"' : ''}>${o}</button>`).join('')}</div>
    ${h + 1 < it.clues.length ? '<button class="btn sec rqmore">Noch ein Hinweis</button>' : ''}`;
    $$('.rqopts button', c).forEach(b => b.onclick = () => {
      if (b.dataset.o !== it.n) { wrong.push(b.dataset.o); if (h + 1 < it.clues.length) h++; ask(); return; }
      if (h === 0) pts++;
      box().innerHTML = `<div class="fmres ok"><b>Richtig: ${it.n}!</b><div class="picw rqpic"><img class="pic" src="${it.img}" alt="${it.alt}" onerror="this.parentNode.classList.add('noimg')"><span class="ph">Bild folgt</span><span class="cr">KI-Bild</span></div><p>${it.fact}</p><button class="btn go">${k + 1 < t.items.length ? 'Nächstes Tier' : 'Fertig'}</button></div>`;
      $('.go', c).onclick = () => { k++; h = 0; wrong = []; if (k < t.items.length) ask(); else end(); };
    });
    const m = $('.rqmore', c); if (m) m.onclick = () => { h++; ask(); };
  };
  const end = () => {
    box().innerHTML = `<div class="fmres ok"><b>Alle ${t.items.length} Tiere erkannt!</b><p>${pts} davon schon beim ersten Hinweis – ${pts >= t.items.length - 1 ? 'du bist ein echter Regenwald-Profi!' : 'stark!'}</p><button class="btn go">Noch einmal raten</button></div>`;
    $('.go', c).onclick = () => { k = 0; h = 0; pts = 0; wrong = []; ask(); };
    fb(c, { ok: true, msg: 'Super gemacht!' });
  };
  actions(c, () => ({ ok: false, msg: 'Löse alle Rätsel.' }), () => '');
  $('.acts', c).style.display = 'none';
  ask();
};

/* ================= Stationen ================= */
const BX = {"st2": "<div class=\"bx besser\"><b>Besserwisser</b>Am Waldboden kommt nur ein winziger Teil des Sonnenlichts an, oft nur etwa 1 bis 2 Prozent. Den Rest fangen die Baumkronen weiter oben ab.</div>", "st4": "<div class=\"bx besser\"><b>Besserwisser</b>Faultiere bewegen sich so wenig wie möglich, um Energie zu sparen. Vom Baum herunter kommen sie meist nur etwa einmal in der Woche – um ihr Geschäft zu machen.</div>"};
const ST = [
 { id: 'st1', short: 'Der grüne Gürtel', title: 'Der grüne Gürtel', sub: 'Wo wächst der Regenwald?', tag: 'Amazonien',
   auftrag: 'Tico zeigt dir, wo auf der Erde tropische Regenwälder wachsen. Finde heraus, in welchen Ländern es sie gibt und wie viel Fläche sie bedecken.',
   notiz: `<p>„Willkommen in Manaus, mitten in Amazonien!“, ruft Tico und schlägt mit den Flügeln. „Hier ist mein Zuhause, der <b>größte Regenwald der Erde</b>.“</p>
   <p>Die tropischen Regenwälder ziehen sich wie ein <b>grüner Gürtel rund um den Äquator</b>, ungefähr bis zum <b>10. Breitengrad</b> nördlich und südlich davon. Die drei größten Regenwaldgebiete liegen in <b>Amazonien</b> (Südamerika), im <b>Kongobecken</b> (Afrika) und in <b>Südostasien</b> mit Indonesien und Neuguinea. Länder mit großen Regenwäldern sind zum Beispiel Brasilien, Peru, Ecuador, Kolumbien, die DR Kongo und Indonesien.</p>
   <p>„Stell dir vor“, sagt Tico, „die Regenwälder bedecken nur etwa <b>7 Prozent</b> der Landfläche der Erde – aber hier lebt <b>mehr als die Hälfte</b> aller Tier- und Pflanzenarten!“</p>`,
   result: `<ul><li>Tropische Regenwälder wachsen in einem <b>Gürtel um den Äquator</b>, etwa bis zum 10. Breitengrad.</li><li>Die größten Gebiete: <b>Amazonien</b>, <b>Kongobecken</b> und <b>Südostasien</b>.</li><li>Sie bedecken nur etwa <b>7 %</b> der Landfläche, beherbergen aber mehr als die Hälfte aller Arten.</li></ul>`,
   figs: [ticoFig('Hallo, ich bin Tico, ein Riesentukan aus Amazonien! Ich zeige dir drei Regenwälder auf drei Kontinenten. Steig ein, unsere Reise beginnt in Manaus.'), routeFig(0, 'Deine Reise: Amazonien → Kongobecken → Borneo. Grün markiert: Staaten mit großen Regenwaldgebieten.'), picFig('img/amazonas.jpg', 'Der Amazonas schlängelt sich durch den dichten Regenwald', 'Der Amazonas und der Regenwald von oben.', 'ki')],
   tasks: [
    { type: 'multi', q: 'In welchen Ländern gibt es tropische Regenwälder? Es sind mehrere Antworten richtig. Die Karte hilft dir.', o: [['Brasilien', 1], ['Peru', 1], ['Indonesien', 1], ['DR Kongo', 1], ['Ecuador', 1], ['Ägypten', 0], ['Russland', 0], ['Chile', 0], ['Libyen', 0], ['Südafrika', 0]] },
    { type: 'mc', q: 'Wo liegen die tropischen Regenwälder?', o: ['in einem Gürtel rund um den Äquator', 'an den Wendekreisen', 'rund um die Pole', 'nur in Afrika'], a: 0 },
    { type: 'match', q: 'Welches Regenwaldgebiet liegt auf welchem Kontinent?', rows: [['Amazonien', 'Südamerika'], ['Kongobecken', 'Afrika'], ['Borneo', 'Asien']], opts: ['Afrika', 'Asien', 'Europa', 'Südamerika'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Amazonien ist das größte Regenwaldgebiet der Erde.', true], ['Die Regenwälder bedecken etwa die Hälfte der Landfläche.', false], ['In den Regenwäldern lebt mehr als die Hälfte aller Arten.', true], ['Tropische Regenwälder reichen bis zu den Polen.', false]] },
    { type: 'gap', lv: 'p', q: 'Beschreibe die Lage der tropischen Regenwälder. Ergänze den Text.', text: 'Die tropischen Regenwälder liegen in einem Gürtel rund um den {{Äquator}}, etwa bis zum {{10.|zehnten}} Breitengrad. Die größten Gebiete sind {{Amazonien}} in Südamerika, das {{Kongobecken}} in Afrika und Südostasien.' }
   ] },
 { id: 'st2', bx: BX['st2'], short: 'Stockwerkbau', title: 'Ein Wald wie ein Hochhaus', sub: 'Der Stockwerkbau', tag: 'Amazonien',
   auftrag: 'Tico fliegt mit dir vom Waldboden bis in die höchsten Baumkronen. Lerne die Stockwerke des Regenwaldes kennen.',
   notiz: `<p>„Halt dich fest, jetzt geht es nach oben!“, ruft Tico. Unten am Waldboden ist es <b>dunkel und windstill</b>, nur wenig Licht kommt hier an. Die Pflanzen der <b>Krautschicht</b> haben deshalb besonders <b>große Blätter</b>.</p>
   <p>Darüber wachsen in der <b>Baum- und Strauchschicht</b> kleinere und junge Bäume. Höher hinauf folgt die <b>Baumschicht</b> mit Bäumen über 30 Metern. Ihre Kronen bilden ein <b>dichtes Kronendach</b>. Dort oben wachsen <b>Lianen</b> und Pflanzen, die gar keinen Kontakt zum Boden haben, und dort leben die <b>meisten Tiere</b>. Ganz oben ragen einzelne <b>Urwaldriesen</b> heraus, bis zu <b>60 Meter</b> hoch.</p>`,
   result: `<ul><li>Der Regenwald ist in <b>Stockwerken</b> aufgebaut: Krautschicht – Baum- und Strauchschicht – Baumschicht mit Kronendach – Urwaldriesen.</li><li>Im <b>Kronendach</b> leben die meisten Tiere, unten am Boden ist es dunkel.</li><li>Urwaldriesen werden bis zu <b>60 m</b> hoch.</li></ul>`,
   figs: [stockFig],
   tasks: [
    { type: 'match', q: 'Welche Beschreibung passt zu welchem Stockwerk?', rows: [['Einzelne Bäume, bis zu 60 m hoch', 'Urwaldriesen'], ['Dichtes Blätterdach, hier leben die meisten Tiere', 'Kronendach'], ['Bäume, die über 30 m hoch sind', 'Baumschicht'], ['Kleinere und junge Bäume und Sträucher', 'Baum- und Strauchschicht'], ['Dunkel, windstill, Pflanzen mit großen Blättern', 'Krautschicht']], opts: ['Baum- und Strauchschicht', 'Baumschicht', 'Krautschicht', 'Kronendach', 'Urwaldriesen'] },
    { type: 'order', q: 'Ordne die Stockwerke von oben nach unten.', items: ['Urwaldriesen', 'Kronendach', 'Baumschicht', 'Baum- und Strauchschicht', 'Krautschicht'] },
    { type: 'mc', q: 'Warum haben die Pflanzen am Waldboden besonders große Blätter?', o: ['Damit mehr von dem wenigen Licht auf sie fällt.', 'Damit sie weniger Wasser verlieren.', 'Damit Tiere sie nicht fressen.', 'Weil es dort sehr windig ist.'], a: 0 },
    { type: 'gap', lv: 'p', q: 'Erkläre den Stockwerkbau. Ergänze den Text.', text: 'Im Regenwald kämpfen die Pflanzen um {{Licht}}. Das dichte {{Kronendach}} lässt nur wenig davon zum Boden durch. Ganz oben ragen die {{Urwaldriesen}} heraus. Am Boden in der {{Krautschicht}} ist es dunkel und windstill.' }
   ] },
 { id: 'st3', short: 'Boden und Kreislauf', title: 'Üppiger Wald auf armem Boden', sub: 'Boden und Nährstoffkreislauf', tag: 'Amazonien',
   auftrag: 'Der Regenwald ist der üppigste Wald der Erde – und wächst trotzdem auf einem extrem armen Boden. Finde heraus, wie das geht.',
   notiz: `<p>Tico kratzt mit dem Schnabel am Boden. „Schau mal, wie <b>rot</b> die Erde ist!“ Das ist <b>tropische Roterde</b>. Ihre Farbe kommt von <b>Eisenoxiden</b>, also einer Art Rost. Die <b>Humusschicht</b> darüber ist nur <b>sehr dünn</b>, und der Boden ist <b>extrem nährstoffarm</b>. Die häufigen, starken Regenfälle waschen die Nährstoffe immer wieder aus.</p>
   <p>Wie kann hier ein so üppiger Wald wachsen? Den ganzen Tag rieseln <b>Blätter, Äste und Früchte</b> herab. Im feuchtheißen Klima werden sie von <b>Wurzelpilzen</b> und Kleinlebewesen <b>sofort zersetzt</b>. Die frei werdenden Nährstoffe nehmen die <b>flachen Wurzeln</b> der Bäume gleich wieder auf. Bäume und Wurzelpilze helfen sich gegenseitig – das nennt man <b>Symbiose</b>.</p>
   <p>„Deshalb sagt man“, erklärt Tico, „der Regenwald wächst nicht <b>aus</b> dem Boden, sondern lebt <b>auf</b> dem Boden.“ Fast alle Nährstoffe stecken in den <b>Pflanzen</b>, nur eine winzige Menge im Boden.</p>`,
   result: `<ul><li>Der Boden (<b>tropische Roterde</b>) ist rot durch Eisenoxide, hat eine <b>dünne Humusschicht</b> und ist <b>extrem nährstoffarm</b>.</li><li><b>Geschlossener Nährstoffkreislauf:</b> Abgestorbenes wird von Wurzelpilzen sofort zersetzt, die flachen Wurzeln nehmen die Nährstoffe gleich wieder auf (<b>Symbiose</b>).</li><li>Fast alle Nährstoffe stecken in den <b>Pflanzen</b>, nicht im Boden.</li></ul>`,
   figs: [picFig('img/roterde.jpg', 'Bodenprofil mit roter Erde und einer sehr dünnen, dunklen Humusschicht', 'Tropische Roterde: rot durch Eisenoxide, darüber nur eine dünne Humusschicht.', 'ki'), kreisFig],
   tasks: [
    { type: 'tf', q: 'Wie ist der Boden im Regenwald? Richtig oder falsch?', items: [['Die Humusschicht ist sehr dünn.', true], ['Der Boden ist sehr nährstoffreich.', false], ['Die rote Farbe kommt von Eisenoxiden.', true], ['Abgestorbene Blätter bleiben viele Jahre liegen.', false]] },
    { type: 'order', q: 'Bringe den Nährstoffkreislauf in die richtige Reihenfolge. Beginne mit den herabfallenden Blättern.', items: KREIS },
    { type: 'mc', q: 'Wo befinden sich fast alle Nährstoffe im Regenwald?', o: ['in den Pflanzen', 'tief im Boden', 'im Flusswasser', 'in den Steinen'], a: 0 },
    { type: 'mc', q: 'Was bedeutet der Satz „Der Regenwald lebt auf dem Boden, nicht aus dem Boden“?', o: ['Die Nährstoffe kommen aus dem Kreislauf der Pflanzen, nicht aus dem armen Boden.', 'Die Bäume haben gar keine Wurzeln.', 'Der Wald wächst auf Felsen.', 'Der Boden ist besonders fruchtbar.'], a: 0 },
    { type: 'gap', lv: 'p', q: 'Erkläre den Nährstoffkreislauf. Ergänze den Text.', text: 'Abgestorbene Blätter und Äste werden von {{Wurzelpilzen}} schnell zersetzt. Dabei werden {{Nährstoffe}} frei, die die flachen {{Wurzeln}} sofort wieder aufnehmen. Diese Zweckgemeinschaft von Wurzeln und Pilzen nennt man {{Symbiose}}.' }
   ] },
 { id: 'st4', bx: BX['st4'], short: 'Überlebenskünstler', title: 'Überlebenskünstler', sub: 'Tricks von Tieren und Pflanzen', tag: 'Amazonien',
   auftrag: 'Im Regenwald haben Tiere und Pflanzen erstaunliche Tricks entwickelt, um zu überleben. Tico stellt dir vier Überlebenskünstler vor.',
   notiz: `<p>„Hier im Regenwald kämpfen alle um Licht und Nahrung“, sagt Tico. „Deshalb hat jeder seinen eigenen Trick.“ <b>Blattschneiderameisen</b> schneiden Blattstücke ab und tragen sie in ihr Nest. Dort zerkauen sie die Blätter und züchten darauf <b>Pilze</b>, von denen sie sich ernähren – eine Symbiose zwischen Pilz und Ameise.</p>
   <p><b>Aufsitzerpflanzen</b> (Epiphyten) wie die <b>Bromelien</b> wachsen hoch oben auf Ästen, wo sie mehr Licht bekommen. Sie nutzen den Baum nur als Unterlage und nehmen ihm keine Nährstoffe weg. Das <b>Faultier</b> hat ein braunes Fell, das oft <b>grünlich</b> schimmert: Darin wachsen <b>Algen</b>. Sie tarnen das Faultier in den Bäumen. Die <b>Wanderpalme</b> steht auf <b>Stelzwurzeln mit Stacheln</b>, die kleine Tiere davon abhalten, den Stamm hinaufzuklettern.</p>`,
   result: `<ul><li><b>Blattschneiderameisen</b> züchten auf Blattstücken Pilze als Nahrung (Symbiose).</li><li><b>Aufsitzerpflanzen</b> wie Bromelien wachsen auf Ästen, um an Licht zu kommen.</li><li>Das <b>Faultier</b> ist durch Algen im Fell grünlich getarnt.</li><li>Die <b>Wanderpalme</b> schützt sich mit Stacheln an den Stelzwurzeln.</li></ul>`,
   figs: [tabsFig([
     { t: 'Blattschneiderameisen', src: 'img/blattschneider.jpg', cr: 'ki', alt: 'Blattschneiderameisen tragen grüne Blattstücke über einen Ast', h: 'Blattschneiderameisen', x: 'Sie tragen Blattstücke ins Nest und züchten darauf Pilze, die sie fressen. Kleine Wächterameisen sitzen oft oben auf dem Blatt und schützen die Träger.' },
     { t: 'Bromelie', src: 'img/bromelie.jpg', cr: 'ki', alt: 'Rot blühende Bromelien wachsen auf einem moosigen Ast hoch oben im Regenwald', h: 'Aufsitzerpflanzen (Epiphyten)', x: 'Bromelien wachsen auf Ästen, wo es mehr Licht gibt. In ihren Blatttrichtern sammelt sich Regenwasser – manche Frösche legen dort sogar ihre Eier ab.' },
     { t: 'Faultier', src: 'img/faultier.jpg', cr: 'ki', alt: 'Faultier mit grünlich schimmerndem Fell hängt an einem Ast', h: 'Faultier', x: 'In seinem Fell wachsen Algen. Sie färben es grünlich und tarnen das Faultier in den Baumkronen.' },
     { t: 'Wanderpalme', src: 'img/wanderpalme.jpg', cr: 'ki', alt: 'Palme auf hohen Stelzwurzeln mit Stacheln im Regenwald', h: 'Wanderpalme', x: 'Sie steht auf Stelzwurzeln mit Stacheln. Früher glaubte man, sie könne damit langsam „wandern“ – Forschende halten das heute für ein Märchen.' }
   ], 'Tippe auf die Namen und lerne die vier Überlebenskünstler kennen.')],
   tasks: [
    { type: 'match', q: 'Welcher Trick gehört zu wem?', rows: [['Blattschneiderameisen', 'züchten Pilze auf Blattstücken'], ['Bromelie', 'wächst auf Ästen, um an Licht zu kommen'], ['Faultier', 'ist durch Algen im Fell getarnt'], ['Wanderpalme', 'schützt sich mit Stacheln an den Wurzeln']], opts: ['ist durch Algen im Fell getarnt', 'schützt sich mit Stacheln an den Wurzeln', 'wächst auf Ästen, um an Licht zu kommen', 'züchten Pilze auf Blattstücken'] },
    { type: 'mc', q: 'Wovon ernähren sich Blattschneiderameisen?', o: ['von Pilzen, die sie auf den Blättern züchten', 'direkt von den Blättern', 'von anderen Ameisen', 'von Baumrinde'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Aufsitzerpflanzen nehmen dem Baum Nährstoffe weg.', false], ['Das Fell des Faultiers schimmert grünlich, weil darin Algen wachsen.', true], ['Bromelien wachsen hoch oben auf Ästen.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum Aufsitzerpflanzen auf Bäumen wachsen.', text: 'Am Waldboden ist es sehr {{dunkel}}. Aufsitzerpflanzen wachsen deshalb auf {{Ästen|Bäumen}}, wo sie mehr {{Licht}} bekommen. Anders als Parasiten nehmen sie dem Baum keine {{Nährstoffe}} weg.' }
   ] },
 { id: 'st5', short: 'Klima', title: 'Jeden Tag Gewitter', sub: 'Das Klima in Kisangani', tag: 'Kongobecken',
   auftrag: 'Ab ins Kongobecken! In Kisangani untersuchst du das Klima. Zeichne das Klimadiagramm und finde heraus, warum es hier jeden Nachmittag gewittert.',
   notiz: `<p>„Puh, ist das feucht hier!“, stöhnt Tico, als ihr in <b>Kisangani</b> in der DR Kongo landet. Die Stadt liegt fast genau auf dem <b>Äquator</b>, in der <b>äquatorialen Klimazone</b>. Hier ist es das <b>ganze Jahr warm und feucht</b>: Die Temperaturen liegen bei etwa <b>24 bis 28 °C</b>, die Luftfeuchtigkeit bei <b>70 bis 100 Prozent</b>. In den meisten Regenwäldern fallen <b>2000 mm und mehr</b> Niederschlag im Jahr – in Berlin sind es etwa 600 mm.</p>
   <p>Jahreszeiten gibt es nicht. Dafür läuft fast <b>jeder Tag gleich ab</b>: Morgens scheint die Sonne, viel Wasser <b>verdunstet</b>. Die feuchte Luft steigt auf, mittags türmen sich <b>Quellwolken</b>, und am Nachmittag gibt es <b>Gewitter mit Platzregen</b>. Zwischen Tag und Nacht schwankt die Temperatur stärker als zwischen den Monaten. Das nennt man <b>Tageszeitenklima</b>.</p>`,
   result: `<ul><li>Äquatoriale Klimazone: <b>ganzjährig warm und feucht</b>, keine Jahreszeiten.</li><li>Temperaturen etwa <b>24 bis 28 °C</b>, Luftfeuchtigkeit 70 bis 100 %, meist <b>2000 mm und mehr</b> Niederschlag.</li><li><b>Tageszeitenklima:</b> Fast jeden Nachmittag gibt es Gewitter, die Temperatur schwankt zwischen Tag und Nacht stärker als im Jahresverlauf.</li></ul>`,
   figs: [routeFig(1, 'Station 5: Kisangani im Kongobecken – fast genau auf dem Äquator.'), tagFig],
   tasks: [
    { type: 'zeichnen', k: 'kisangani', q: 'Zeichne das Klimadiagramm von Kisangani mit Hilfe der Klimatabelle.' },
    { type: 'match', q: 'Beschreibe Temperatur und Niederschlag in Kisangani. Welches Wort passt?', rows: [['Temperatur im Januar (26 °C)', 'warm'], ['Temperatur im Juli (25 °C)', 'warm'], ['Niederschlag im Januar (95 mm)', 'feucht'], ['Niederschlag im Juli (100 mm)', 'feucht']], opts: ['feucht', 'heiß', 'kalt', 'trocken', 'warm'] },
    { type: 'order', q: 'Bringe den Tagesablauf im Regenwald in die richtige Reihenfolge.', items: ['Morgens: Sonne und Nebel über dem Wald', 'Vormittags: Viel Wasser verdunstet', 'Mittags: Riesige Quellwolken türmen sich auf', 'Nachmittags: Gewitter mit Platzregen', 'Abends: Der Regen hört auf, die Sonne geht unter'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Im Regenwald gibt es keine Jahreszeiten.', true], ['Die Temperatur schwankt zwischen Tag und Nacht stärker als zwischen den Monaten.', true], ['Im Regenwald regnet es nur im Sommer.', false], ['Die Luftfeuchtigkeit ist sehr niedrig.', false]] },
    { type: 'gap', lv: 'p', q: 'Erkläre das Tageszeitenklima. Ergänze den Text.', text: 'Morgens erwärmt die Sonne den Wald, viel Wasser {{verdunstet}}. Die feuchte Luft {{steigt}} auf und kühlt ab. Es bilden sich {{Quellwolken}}, und am Nachmittag gibt es {{Gewitter}} mit Platzregen. Weil die Temperatur zwischen Tag und Nacht stärker schwankt als im Jahresverlauf, spricht man von {{Tageszeitenklima}}.' }
   ] },
 { id: 'st6', short: 'Biodiversität', title: 'Die größte Vielfalt der Erde', sub: 'Biodiversität und ihre Bedrohung', tag: 'Kongobecken',
   auftrag: 'Im Kongobecken leben Tiere, die es nirgendwo sonst gibt. Finde heraus, was Biodiversität bedeutet und wodurch sie bedroht ist.',
   notiz: `<p>Plötzlich raschelt es im Unterholz. „Ein <b>Okapi</b>!“, flüstert Tico. „Das gibt es nur hier im Regenwald der DR Kongo.“</p>
   <p><b>Biodiversität</b> heißt <b>biologische Vielfalt</b>. Dazu gehören die <b>Vielfalt der Arten</b> (Tiere, Pflanzen, Pilze, Bakterien), die <b>genetische Vielfalt</b> innerhalb einer Art und die <b>Vielfalt der Lebensräume</b>. Kein Ökosystem an Land ist so artenreich wie der Regenwald: Auf einem einzigen Hektar wachsen oft <b>über 100 Baumarten</b>. Viele Arten kommen nur auf kleiner Fläche vor. Die <b>Goldkröte</b> zum Beispiel lebte nur in einem kleinen Gebiet in Costa Rica – heute ist sie ausgestorben.</p>
   <p>Warum gibt es so viele Arten? Das <b>Klima</b> ermöglicht ganzjähriges Wachstum, Abgestorbenes wird schnell abgebaut, und weil die Nahrung knapp ist, haben sich viele Arten <b>spezialisiert</b>. Doch die Vielfalt ist bedroht: durch die <b>Zerstörung von Lebensräumen</b>, <b>intensive Landwirtschaft</b>, <b>illegale Rodungen</b>, <b>Schadstoffe</b>, den <b>Klimawandel</b> und <b>eingeschleppte Arten</b>.</p>`,
   result: `<ul><li><b>Biodiversität</b> = Vielfalt der Arten, genetische Vielfalt und Vielfalt der Lebensräume.</li><li>Der Regenwald ist das <b>artenreichste Ökosystem</b> an Land.</li><li>Bedroht wird die Vielfalt vor allem durch die <b>Zerstörung von Lebensräumen</b>, Landwirtschaft, Rodungen, Schadstoffe, Klimawandel und eingeschleppte Arten.</li></ul>`,
   figs: [tabsFig([
     { t: 'Okapi', src: 'img/okapi.jpg', cr: 'ki', alt: 'Ein Okapi mit gestreiften Beinen steht im dichten Regenwald', h: 'Okapi (Kongobecken)', x: 'Das Okapi lebt nur im Regenwald der DR Kongo. Es ist mit der Giraffe verwandt – mit seinen gestreiften Beinen ist es im Dämmerlicht des Waldes gut getarnt.' },
     { t: 'Ara', src: 'img/ara.jpg', cr: 'ki', alt: 'Ein roter Ara mit blauen und gelben Federn sitzt auf einem bemoosten Ast', h: 'Hellroter Ara (Mittel- und Südamerika)', x: 'Aras gehören zu den größten Papageien. Mit ihrem kräftigen Schnabel knacken sie harte Nüsse und Samen.' },
     { t: 'Fischertukan', src: 'img/fischertukan.jpg', cr: 'ki', alt: 'Tukan mit grün, orange und rot gefärbtem Schnabel auf einem Ast', h: 'Fischertukan (Mittel- und Südamerika)', x: 'Ein Verwandter von Tico. Sein bunter Schnabel ist riesig, aber sehr leicht, weil er innen hohl ist.' },
     { t: 'Pfeilgiftfrosch', src: 'img/pfeilgiftfrosch.jpg', cr: 'ki', alt: 'Gelb-blauer Frosch mit schwarzen Flecken auf einem nassen Blatt', h: 'Pfeilgiftfrosch (Südamerika)', x: 'Die leuchtenden Farben warnen: Ich bin giftig! Indigene Jäger nutzten das Gift mancher Arten früher für ihre Pfeile.' }
   ], 'Tippe auf die Namen: vier Arten aus der riesigen Vielfalt der Regenwälder.')],
   tasks: [
    { type: 'mc', q: 'Was bedeutet Biodiversität?', o: ['biologische Vielfalt', 'Bio-Lebensmittel', 'Abholzung', 'Klimazone'], a: 0 },
    { type: 'multi', q: 'Was gehört alles zur Biodiversität? Es sind mehrere Antworten richtig.', o: [['die Vielfalt der Tier- und Pflanzenarten', 1], ['die genetische Vielfalt innerhalb einer Art', 1], ['die Vielfalt der Lebensräume', 1], ['die Zahl der Autos in einer Stadt', 0], ['die Höhe der Bäume', 0]] },
    { type: 'multi', q: 'Wodurch ist die biologische Vielfalt bedroht? Es sind mehrere Antworten richtig.', o: [['Zerstörung von Lebensräumen', 1], ['illegale Rodungen', 1], ['Klimawandel', 1], ['eingeschleppte (invasive) Arten', 1], ['Schutzgebiete', 0], ['Aufforstung', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Auf einem Hektar Regenwald wachsen oft über 100 Baumarten.', true], ['Von jeder Art im Regenwald gibt es sehr viele Tiere.', false], ['Die Goldkröte aus Costa Rica ist ausgestorben.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum es im Regenwald so viele Arten gibt.', text: 'Das {{Klima}} ermöglicht ganzjähriges Wachstum. Abgestorbene Pflanzenteile werden sehr {{schnell}} abgebaut. Weil die Nahrung knapp ist, haben sich viele Arten {{spezialisiert}}.' }
   ] },
 { id: 'st7', short: 'Schatzkiste', title: 'Die Schatzkiste Regenwald', sub: 'Was uns der Regenwald gibt', tag: 'Kongobecken',
   auftrag: 'Tico hat eine Schatzkiste gefunden – voller Dinge, die wir dem Regenwald verdanken. Sortiere die Schätze.',
   notiz: `<p>„Der Regenwald ist wie eine <b>lebende Schatzkiste</b>“, sagt Tico und klappt den Deckel auf. Viele <b>Nahrungsmittel</b> stammen ursprünglich aus den Tropen: <b>Bananen, Kaffee, Kakao, Zuckerrohr, Nüsse</b>. Aus Regenwaldpflanzen werden <b>Arzneimittel</b> und <b>Kosmetik</b> hergestellt. Der Wald liefert <b>Rohstoffe</b> wie Holz, Kautschuk (Gummi), Öle und Fasern, im Boden liegen <b>Bodenschätze</b>.</p>
   <p>Der Regenwald ist außerdem eine <b>Genbank</b>: In seinen vielen Arten steckt ein riesiger Schatz an Erbanlagen, aus denen zum Beispiel neue Nutzpflanzen oder Medikamente entstehen können. Er speichert Kohlenstoff und sorgt für <b>klimatische Stabilität</b>. Und er ist <b>Lebensraum und Lebensgrundlage</b> für indigene Völker, die von Früchten, Fisch und Wild leben.</p>`,
   result: `<ul><li>Der Regenwald liefert <b>Nahrungsmittel</b>, <b>Arzneimittel und Kosmetik</b> sowie <b>Rohstoffe</b> und Bodenschätze.</li><li>Er ist eine <b>Genbank</b> und sorgt für <b>klimatische Stabilität</b>.</li><li>Er ist <b>Lebensraum und Lebensgrundlage</b> für indigene Völker und für mehr als die Hälfte aller Arten.</li></ul>`,
   figs: [picFig('img/schatzkiste.jpg', 'Gemalte Schatzkiste voller Regenwaldprodukte wie Kakaobohnen, Bananen, Kaffee und Kräuter', 'Die lebende Schatzkiste Regenwald.', 'ki')],
   tasks: [
    { type: 'sort', q: 'Sortiere die Schätze aus dem Regenwald in die richtige Kiste.', cats: ['Nahrungsmittel', 'Rohstoffe', 'Arznei und Kosmetik'], items: [['Kakao', 0], ['Bananen', 0], ['Kaffee', 0], ['Nüsse', 0], ['Holz', 1], ['Kautschuk (Gummi)', 1], ['Fasern', 1], ['Heilpflanzen', 2], ['Pflanzenöle für Cremes', 2]] },
    { type: 'multi', q: 'Warum ist der Regenwald für die ganze Menschheit wichtig? Es sind mehrere Antworten richtig.', o: [['Er sorgt für klimatische Stabilität.', 1], ['Er ist eine Genbank mit unzähligen Erbanlagen.', 1], ['Er ist Lebensraum für indigene Völker.', 1], ['Er liefert Erdöl für Autos.', 0], ['Er macht das Wetter in Europa kälter.', 0]] },
    { type: 'mc', q: 'Was bedeutet es, dass der Regenwald eine „Genbank“ ist?', o: ['In seinen vielen Arten stecken unzählige Erbanlagen, die wir zum Beispiel für neue Medikamente nutzen können.', 'Im Regenwald gibt es viele Banken.', 'Dort wird Geld gespart.', 'Dort werden Pflanzen im Labor hergestellt.'], a: 0 },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum der Regenwald eine „Schatzkiste“ ist.', text: 'Der Regenwald liefert {{Nahrungsmittel}} wie Kakao und Bananen, {{Arzneimittel|Medikamente}} und Rohstoffe wie {{Holz|Kautschuk|Gummi}}. Er ist eine {{Genbank}} und sorgt für klimatische Stabilität. Außerdem ist er Lebensraum für {{indigene}} Völker.' }
   ] },
 { id: 'st8', short: 'Zerstörung', title: 'Wer zerstört den Regenwald?', sub: 'Eingriffe des Menschen', tag: 'Borneo',
   auftrag: 'Auf Borneo siehst du, wie schnell Regenwald verschwinden kann. Lies das Interview und finde heraus, wer den Regenwald zerstört.',
   notiz: `<p>Tico fliegt mit dir nach <b>Borneo</b>, die drittgrößte Insel der Erde. Dort trefft ihr einen <b>Nashornvogel</b>. „Das ist sozusagen mein Cousin aus Asien“, lacht Tico. Doch dann wird er still: Neben dem Regenwald erstrecken sich endlose Reihen von <b>Ölpalmen</b>.</p>
   <p>Die Menschen auf Borneo, zum Beispiel das Volk der <b>Dayak</b>, betreiben seit Jahrhunderten <b>Wanderfeldbau mit Brandrodung</b>: Sie schlagen auf einer kleinen Fläche Bäume und Büsche, verbrennen sie und nutzen die <b>Asche als Dünger</b>. Dann pflanzen sie Reis, Maniok, Bananen oder Gemüse. Nach wenigen Jahren sind die Nährstoffe verbraucht, das Feld wird aufgegeben und der <b>Wald wächst nach</b>. Wird die Brachezeit aber zu kurz, kann sich der Boden nicht mehr erholen.</p>`,
   result: `<ul><li>Den meisten Regenwald zerstören <b>Plantagen</b> (Ölpalmen, Kakao, Kaffee), <b>Viehzucht</b> mit Brandrodung, die Rodung für <b>Edelhölzer</b>, der <b>Abbau von Bodenschätzen</b> sowie <b>Straßen und Staudämme</b>.</li><li>Traditioneller <b>Wanderfeldbau</b> auf kleinen Flächen lässt den Wald wieder nachwachsen – solange die Brachezeit lang genug ist.</li><li>Folgen: <b>Verlust von Arten</b>, Bodenabtragung, gestörter Wasserkreislauf und mehr CO₂ in der Luft.</li></ul>`,
   figs: [routeFig(2, 'Station 8: Borneo in Südostasien.'), zeitungFig, picFig('img/palmoel.jpg', 'Links dichter Regenwald, rechts eine gerodete Fläche mit Reihen junger Ölpalmen', 'Regenwald neben einer Ölpalmen-Plantage auf Borneo.', 'ki'), picFig('img/wanderfeldbau.jpg', 'Eine Familie pflanzt auf einer frisch gerodeten Lichtung im Regenwald, daneben verkohlte Baumstümpfe und Maniok', 'Wanderfeldbau auf einer kleinen Lichtung.', 'ki')],
   tasks: [
    { type: 'multi', q: 'Welche Eingriffe zerstören große Flächen des Regenwaldes? Es sind mehrere Antworten richtig.', o: [['Anlage von Plantagen', 1], ['Brandrodung für Weideland', 1], ['Rodung für Edelhölzer', 1], ['Abbau von Bodenschätzen', 1], ['Bau von Staudämmen', 1], ['Sammeln von Früchten', 0], ['Vogelbeobachtung', 0]] },
    { type: 'match', q: 'Wofür wird der Regenwald gerodet? Ordne zu.', rows: [['Mahagoni und Teak', 'Edelhölzer'], ['Bauxit, Kupfer und Zinn', 'Bodenschätze'], ['Ölpalmen, Kakao und Kaffee', 'Plantagen'], ['Rinderherden', 'Weideland']], opts: ['Bodenschätze', 'Edelhölzer', 'Plantagen', 'Weideland'] },
    { type: 'order', q: 'Bringe den Wanderfeldbau in die richtige Reihenfolge.', items: ['Bäume und Büsche werden abgeschlagen.', 'Die Pflanzen werden abgebrannt.', 'Die Asche dient als Dünger, Maniok und Reis werden gepflanzt.', 'Nach wenigen Jahren sind die Nährstoffe verbraucht.', 'Das Feld wird aufgegeben, der Wald wächst nach.'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Auf Plantagen wächst meist nur eine einzige Nutzpflanze.', true], ['Für ein einziges Edelholz werden oft viele andere Bäume gefällt.', true], ['Stauseen geben den Wald nach einigen Jahren wieder frei.', false]] },
    { type: 'gap', lv: 'p', q: 'Beschreibe die Folgen der Abholzung. Ergänze den Text.', text: 'Wenn der Regenwald gerodet wird, verlieren viele Tiere und Pflanzen ihren {{Lebensraum}}. Ohne Wurzeln wird der Boden vom Regen {{abgetragen|weggeschwemmt}}. Beim Verbrennen gelangt viel {{CO2|CO₂|Kohlendioxid|Kohlenstoffdioxid}} in die Luft, das verstärkt den {{Treibhauseffekt|Klimawandel}}.' }
   ] },
 { id: 'st9', short: 'Regenwald heute', title: 'Regenwald heute', sub: 'Zahlen und Hoffnung (Stand 2026)', tag: 'Borneo',
   auftrag: 'Wie geht es den Regenwäldern heute? Tico hat die neuesten Zahlen mitgebracht. Finde heraus, was sich verändert hat und wie man den Regenwald schützen will.',
   notiz: `<p>Am Ende der Reise schlägt Tico eine Zeitung auf. „Es gibt schlechte und gute Nachrichten“, sagt er. <b>2024</b> war ein <b>Rekordjahr</b>: Wegen großer Waldbrände gingen in den Tropen <b>6,7 Millionen Hektar</b> Urwald verloren. <b>2025</b> waren es <b>4,3 Millionen Hektar</b> – das sind <b>36 Prozent weniger</b>, aber immer noch eine Fläche so groß wie Dänemark. Das entspricht etwa <b>11 Fußballfeldern pro Minute</b>.</p>
   <p>Die gute Nachricht kommt aus <b>Brasilien</b>: Dort wurde im brasilianischen Amazonasgebiet das vierte Jahr in Folge <b>weniger abgeholzt</b>. Strengere Kontrollen helfen. Im November 2025 fand die <b>Weltklimakonferenz in Belém</b> statt, mitten in Amazonien. Dort wurde ein neuer <b>Regenwald-Fonds</b> gestartet: Länder bekommen Geld, wenn sie ihren Wald <b>stehen lassen</b>. Deutschland will in zehn Jahren <b>eine Milliarde Euro</b> beisteuern. Und ab dem <b>30. Dezember 2026</b> gilt das <b>EU-Gesetz gegen Entwaldung</b>: Große Firmen dürfen dann zum Beispiel Kakao, Kaffee, Soja, Palmöl, Rindfleisch und Holz nur noch verkaufen, wenn dafür kein Wald gerodet wurde.</p>`,
   result: `<ul><li>2024 war ein <b>Rekordjahr</b> der Zerstörung (6,7 Mio. ha), 2025 ging der Verlust um <b>36 %</b> zurück (4,3 Mio. ha).</li><li>In <b>Brasilien</b> wird seit 2022 jedes Jahr weniger abgeholzt.</li><li>Schutz: <b>Regenwald-Fonds</b> (gestartet 2025 in Belém) und das <b>EU-Gesetz gegen Entwaldung</b> ab Ende 2026.</li></ul>`,
   figs: [heuteFig, picFig('img/nashornvogel.jpg', 'Ein Nashornvogel mit großem gelb-rotem Schnabel sitzt auf einem Ast im Regenwald', 'Der Nashornvogel lebt in den Regenwäldern Asiens – Ticos „Cousin“.', 'ki')],
   tasks: [
    { type: 'mc', q: 'Wie viel tropischer Urwald ging 2025 verloren?', o: ['etwa 4,3 Millionen Hektar', 'etwa 43 Hektar', 'gar keiner', 'die Hälfte aller Regenwälder'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['2024 war ein Rekordjahr der Regenwaldzerstörung.', true], ['2025 ging der Verlust im Vergleich zu 2024 zurück.', true], ['In Brasilien wird heute jedes Jahr mehr abgeholzt.', false], ['2025 gingen etwa 11 Fußballfelder Urwald pro Minute verloren.', true]] },
    { type: 'mc', q: 'Wie funktioniert der neue Regenwald-Fonds, der 2025 in Belém gestartet wurde?', o: ['Länder bekommen Geld, wenn sie ihren Wald stehen lassen.', 'Länder müssen Strafe zahlen, wenn es regnet.', 'Jeder Mensch bekommt einen Baum geschenkt.', 'Der Fonds kauft Holz aus dem Regenwald.'], a: 0 },
    { type: 'multi', q: 'Was soll das EU-Gesetz gegen Entwaldung verhindern? Es sind mehrere Antworten richtig.', o: [['dass Palmöl von gerodeten Flächen in der EU verkauft wird', 1], ['dass Kakao und Kaffee von gerodeten Flächen verkauft werden', 1], ['dass Rindfleisch und Soja von gerodeten Flächen verkauft werden', 1], ['dass in Deutschland Bäume gepflanzt werden', 0], ['dass Menschen in den Urlaub fliegen', 0]] },
    { type: 'gap', lv: 'p', q: 'Was kannst du selbst tun? Ergänze den Text.', text: 'Ich kann Produkte mit {{Palmöl}} meiden oder auf Siegel für nachhaltigen Anbau achten. Ich kann {{Papier}} sparen und Recyclingpapier nutzen. Beim Kauf von Möbeln achte ich auf Holz mit {{Siegel|FSC}}.' }
   ] },
 { id: 'bonus1', short: 'Bonus: Wer bin ich?', title: 'Bonus: Wer bin ich?', sub: 'Tier-Rätsel aus drei Regenwäldern', bonus: 1, tag: 'Bonus',
   auftrag: 'Tico hat Steckbriefe von Regenwaldtieren gesammelt. Lies die Hinweise und errate, welches Tier gemeint ist. Je weniger Hinweise du brauchst, desto besser!',
   notiz: `<p>„Ich kenne viele Tiere im Regenwald“, prahlt Tico. „Aber kennst du sie auch?“ Jeder Steckbrief verrät dir zuerst nur wenig. Wenn du unsicher bist, hol dir noch einen Hinweis.</p>`,
   result: `<ul><li>Jeder Regenwald hat seine eigenen Tiere: der <b>Jaguar</b> lebt in Amerika, der <b>Gorilla</b> in Afrika, der <b>Orang-Utan</b> in Asien.</li><li>Viele Regenwaldtiere sind stark bedroht, weil ihr Lebensraum verschwindet.</li></ul>`,
   figs: [],
   tasks: [
    { type: 'raten', q: 'Wer bin ich? Tippe auf das richtige Tier.', items: [
      { n: 'Jaguar', img: 'img/jaguar.jpg', alt: 'Ein Jaguar liegt auf einem Ast im Regenwald', o: ['Leopard', 'Jaguar', 'Tiger', 'Gorilla'], clues: ['Ich lebe in den Regenwäldern Amerikas, die meisten von uns in Amazonien.', 'Ich bin nach Tiger und Löwe die drittgrößte Raubkatze der Welt.', 'Mein Fell hat schwarze Ringe – in ihrer Mitte sitzen oft kleine Punkte.'], fact: 'Der Jaguar lauert seiner Beute gern auf Bäumen auf und ist ein guter Schwimmer. Den Leopard erkennst du daran, dass seinen Fellringen die Punkte in der Mitte fehlen – und er lebt nicht in Amerika, sondern in Afrika und Asien.' },
      { n: 'Orang-Utan', img: 'img/orangutan.jpg', alt: 'Ein Orang-Utan mit rotbraunem Fell hängt in den Baumkronen', o: ['Gorilla', 'Faultier', 'Orang-Utan', 'Okapi'], clues: ['Ich lebe hoch oben in den Baumkronen von Borneo und Sumatra.', 'Ich bin ein Menschenaffe mit rotbraunem Fell und sehr langen Armen.', 'Mein Name bedeutet auf Indonesisch „Waldmensch“.'], fact: 'Orang-Utans benutzen Werkzeuge und halten sich bei Regen manchmal große Blätter wie einen Schirm über den Kopf. Weil für Palmöl-Plantagen ihr Wald gerodet wird, sind sie vom Aussterben bedroht.' },
      { n: 'Gorilla', img: 'img/gorilla.jpg', alt: 'Ein Gorilla sitzt im Regenwald und frisst Blätter', o: ['Orang-Utan', 'Gorilla', 'Jaguar', 'Flughund'], clues: ['Ich lebe in den Regenwäldern Afrikas.', 'Ich bin ein Menschenaffe, aber ich klettere nur selten – ich lebe meist am Boden.', 'Ich bin sehr stark, aber friedlich und fresse vor allem Blätter.'], fact: 'Gorillas verbringen einen großen Teil des Tages mit Fressen. Ihre Erbanlagen stimmen zu etwa 98 Prozent mit denen des Menschen überein – sie sind also eng mit uns verwandt.' },
      { n: 'Kolibri', img: 'img/kolibri.jpg', alt: 'Ein schillernder Kolibri trinkt im Flug Nektar aus einer Blüte', o: ['Tukan', 'Kolibri', 'Ara', 'Nashornvogel'], clues: ['Ich lebe in Amerika, die meisten Arten in Südamerika.', 'Ich bin einer der kleinsten Vögel der Welt und schimmere metallisch.', 'Ich kann in der Luft auf der Stelle stehen und sogar rückwärts fliegen.'], fact: 'Kolibris schlagen so schnell mit den Flügeln, dass es summt. Mit ihrer langen Zunge trinken sie Nektar aus Blüten – und bestäuben sie dabei.' },
      { n: 'Sumatra-Tiger', img: 'img/tiger.jpg', alt: 'Ein Tiger schleicht durch das dichte Grün des Regenwaldes', o: ['Jaguar', 'Leopard', 'Sumatra-Tiger', 'Okapi'], clues: ['Ich lebe in Asien, auf der Insel Sumatra.', 'Ich jage am liebsten in der Dämmerung und in der Nacht.', 'Meine schwarzen Streifen tarnen mich perfekt im Dickicht.'], fact: 'Vom Sumatra-Tiger gibt es nur noch wenige Hundert Tiere in freier Wildbahn. Die Zerstörung seines Waldes ist die größte Gefahr für ihn.' },
      { n: 'Flughund', img: 'img/flughund.jpg', alt: 'Ein Flughund hängt kopfüber an einem Ast und frisst eine Frucht', o: ['Kolibri', 'Flughund', 'Ara', 'Faultier'], clues: ['Ich lebe in den Tropen Afrikas und Asiens.', 'Ich kann fliegen – aber ich bin kein Vogel.', 'Tagsüber hänge ich kopfüber im Baum, nachts suche ich Früchte.'], fact: 'Flughunde sind Säugetiere und mit den Fledermäusen verwandt. Weil sie Früchte fressen und die Samen weit verteilen, helfen sie dem Regenwald beim Wachsen.' }
    ] }
   ] },
 { id: 'bonus2', short: 'Bonus: Einkaufswagen', title: 'Bonus: Regenwald im Einkaufswagen', sub: 'Was hat mein Einkauf mit dem Regenwald zu tun?', bonus: 1, tag: 'Bonus',
   auftrag: 'Tico begleitet dich in den Supermarkt. Finde heraus, welche Produkte aus den Tropen kommen – und wo der Regenwald versteckt drinsteckt.',
   notiz: `<p>„Hier riecht es ja wie zu Hause!“, ruft Tico in der Obstabteilung. Viele Lebensmittel kommen aus den Tropen: <b>Bananen, Ananas, Mango, Kokosnuss, Kaffee, Kakao, Vanille, Zimt, Pfeffer und Ingwer</b>.</p>
   <p>Manches steckt aber versteckt in unseren Produkten. <b>Palmöl</b> ist in etwa jedem zweiten Supermarktprodukt enthalten, zum Beispiel in Schokocreme, Margarine, Keksen, Fertigpizza, Seife oder Kerzen. Auf der Packung steht es oft als „pflanzliches Fett“. Über 80 Prozent des Palmöls kommen aus <b>Indonesien und Malaysia</b>, wo dafür Regenwald gerodet wird. Für <b>Aluminium</b> (zum Beispiel Alufolie und Getränkedosen) wird Bauxit abgebaut, oft im Regenwald. Und für <b>Rindfleisch</b> werden in Südamerika Weiden angelegt und Soja als Tierfutter angebaut.</p>`,
   result: `<ul><li>Viele Lebensmittel stammen aus den Tropen, zum Beispiel Bananen, Kakao, Kaffee und Vanille.</li><li><b>Palmöl</b> steckt in etwa jedem zweiten Supermarktprodukt – meist aus Indonesien und Malaysia.</li><li>Auch für <b>Aluminium</b> und <b>Rindfleisch</b> wird Regenwald zerstört.</li></ul>`,
   figs: [picFig('img/einkaufswagen.jpg', 'Gemalter Einkaufswagen voller Bananen, Ananas, Schokolade, Kaffee und einer Dose', 'Was in diesem Einkaufswagen hat mit dem Regenwald zu tun?', 'ki')],
   tasks: [
    { type: 'sort', q: 'Wo wachsen diese Pflanzen? Sortiere.', cats: ['nur in den Tropen', 'auch bei uns in Deutschland'], items: [['Banane', 0], ['Kakao', 0], ['Vanille', 0], ['Ananas', 0], ['Kaffee', 0], ['Zimt', 0], ['Apfel', 1], ['Birne', 1], ['Raps', 1], ['Pflaume', 1]] },
    { type: 'match', q: 'Wo steckt der Regenwald drin? Ordne zu.', rows: [['Schokocreme und Margarine', 'Palmöl'], ['Alufolie und Getränkedose', 'Bauxit (Aluminium)'], ['Rindfleisch aus Südamerika', 'Weideland und Sojafutter'], ['Gartenmöbel aus Teak', 'Tropenholz']], opts: ['Bauxit (Aluminium)', 'Palmöl', 'Tropenholz', 'Weideland und Sojafutter'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Palmöl ist in etwa jedem zweiten Supermarktprodukt enthalten.', true], ['Auf der Packung steht Palmöl manchmal als „pflanzliches Fett“.', true], ['Der größte Teil des Palmöls kommt aus Deutschland.', false]] },
    { type: 'gap', lv: 'p', q: 'Was kannst du beim Einkaufen tun? Ergänze.', text: 'Ich achte auf Produkte ohne {{Palmöl}} oder mit Siegel für nachhaltigen Anbau. Statt Alufolie nehme ich eine {{Brotdose|Dose}}. Ich esse {{weniger}} Fleisch.' }
   ] },
 { id: 'bonus3', short: 'Bonus: Kakao', title: 'Bonus: Vom Kakaobaum zur Schokolade', sub: 'Die Reise der Kakaobohne', bonus: 1, tag: 'Bonus',
   auftrag: 'Wie kommt die Schokolade in den Supermarkt? Begleite die Kakaobohne auf ihrer Reise und lerne Joelma kennen.',
   notiz: `<p>Kakaobäume wachsen nur in den Tropen, im Schatten des Regenwaldes. Ihre Früchte wachsen direkt am Stamm. Darin stecken die Kakaobohnen, aus denen Schokolade gemacht wird. Rund <b>70 Prozent</b> der Kakaobohnen der Welt kommen aus <b>Ghana und der Elfenbeinküste</b> in Westafrika.</p>
   <p>Auf vielen Plantagen arbeiten Kinder. <b>Joelma</b> ist 13 Jahre alt. Sie steht jeden Morgen um 5 Uhr auf – nicht um zur Schule zu gehen, sondern um auf der Plantage Kakaofrüchte zu ernten. Sie trägt schwere Körbe und arbeitet mit scharfen Messern. Lesen und schreiben kann sie nicht. Eine Studie hat gezeigt: Allein in Ghana und der Elfenbeinküste müssen etwa <b>1,5 Millionen Kinder</b> im Kakaoanbau arbeiten, fast alle unter gefährlichen Bedingungen.</p>
   <p>Schokolade mit einem <b>Fairtrade-Siegel</b> garantiert den Bauern einen Mindestpreis. Kinderarbeit ist dort verboten und wird kontrolliert.</p>`,
   result: `<ul><li>Kakao wächst in den Tropen, vor allem in <b>Ghana und der Elfenbeinküste</b>.</li><li>Viele Kinder müssen auf Kakaoplantagen arbeiten, statt zur Schule zu gehen.</li><li><b>Faire Schokolade</b> hilft den Bauernfamilien.</li></ul>`,
   figs: [picFig('img/kakao.jpg', 'Gelbe und rote Kakaofrüchte wachsen direkt am Stamm eines Kakaobaums', 'Kakaofrüchte wachsen direkt am Stamm.', 'ki')],
   tasks: [
    { type: 'order', q: 'Bringe die Reise der Kakaobohne in die richtige Reihenfolge.', items: ['Jose besitzt eine Plantage mit Kakaobäumen.', 'Joelma erntet die gelben Kakaofrüchte.', 'Ana löst die weißen Kakaobohnen aus der Frucht.', 'Carlos legt die Bohnen zum Trocknen aus – sie werden braun.', 'David verpackt die getrockneten Bohnen in Säcke.', 'Adriano bringt die Bohnen per Schiff nach Europa.', 'Tim stellt aus den Bohnen Schokolade her.', 'Peter verkauft die Schokolade im Supermarkt.'] },
    { type: 'mc', q: 'Aus welchen Ländern kommt der größte Teil der Kakaobohnen?', o: ['Ghana und Elfenbeinküste', 'Deutschland und Schweiz', 'Brasilien und Peru', 'Indonesien und Malaysia'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Joelma geht morgens zur Schule.', false], ['In Ghana und der Elfenbeinküste arbeiten etwa 1,5 Millionen Kinder im Kakaoanbau.', true], ['Das Fairtrade-Siegel garantiert den Bauern einen Mindestpreis.', true], ['Kakaofrüchte wachsen an den Zweigspitzen ganz oben im Baum.', false]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, wie faire Schokolade hilft.', text: 'Mit dem {{Fairtrade}}-Siegel bekommen die Bauern einen {{Mindestpreis}} für ihren Kakao. Dann können die Familien davon leben, und die Kinder können zur {{Schule}} gehen statt zu arbeiten.' }
   ] },
 { id: 'bonus4', short: 'Bonus: Holz und Papier', title: 'Bonus: Holz und Papier', sub: 'Tropenholz oder nicht?', bonus: 1, tag: 'Bonus',
   auftrag: 'Steckt im Gartenstuhl Regenwald? Und wie viel Papier verbrauchen wir eigentlich? Werde Holz- und Papier-Detektiv.',
   notiz: `<p>Tropenholz ist oft schön gemustert, sehr hart und hält lange. Deshalb wird es zum Beispiel für Gartenmöbel, Fensterrahmen, Terrassen und im Schiffsbau verwendet. Bekannte Tropenhölzer sind <b>Teak, Mahagoni, Meranti und Bangkirai</b>. Dabei gibt es gute <b>Hölzer aus Europa</b>: Eiche, Buche, Lärche, Robinie oder Nussbaum. Wer trotzdem Tropenholz kauft, sollte auf das <b>FSC-Siegel</b> achten – es steht für Holz aus verantwortungsvoller Waldwirtschaft.</p>
   <p>Auch für <b>Papier</b> werden Bäume gefällt, zum Beispiel auf riesigen Eukalyptus-Plantagen, für die Regenwald gerodet wurde. In Deutschland wurden 2024 pro Person rund <b>190 Kilogramm Papier, Pappe und Karton</b> verbraucht – das ist etwa ein dickes Taschenbuch pro Tag. Am meisten davon sind Verpackungen. <b>Recyclingpapier</b> mit dem Blauen Engel wird aus Altpapier gemacht und schont die Wälder.</p>`,
   result: `<ul><li>Tropenhölzer: <b>Teak, Mahagoni, Meranti, Bangkirai</b>. Gute Alternativen aus Europa: Eiche, Buche, Lärche.</li><li>Pro Person werden in Deutschland rund <b>190 kg Papier</b> im Jahr verbraucht.</li><li><b>Recyclingpapier</b> (Blauer Engel) und das <b>FSC-Siegel</b> schützen die Wälder.</li></ul>`,
   figs: [picFig('img/holz.jpg', 'Holzstapel mit verschiedenen Holzarten, rötliches Tropenholz neben hellem heimischem Holz', 'Tropenholz oder heimisches Holz?', 'ki')],
   tasks: [
    { type: 'sort', q: 'Tropenholz oder Holz aus Europa? Sortiere.', cats: ['Tropenholz', 'Holz aus Europa'], items: [['Teak', 0], ['Mahagoni', 0], ['Meranti', 0], ['Bangkirai', 0], ['Eiche', 1], ['Buche', 1], ['Lärche', 1], ['Nussbaum', 1]] },
    { type: 'mc', q: 'Wie viel Papier, Pappe und Karton wurde 2024 in Deutschland pro Person verbraucht?', o: ['etwa 19 kg', 'etwa 190 kg', 'etwa 1900 kg', 'etwa 1 kg'], a: 1 },
    { type: 'match', q: 'Welches Siegel hilft wobei?', rows: [['Blauer Engel', 'Recyclingpapier aus Altpapier'], ['FSC', 'Holz aus verantwortungsvoller Waldwirtschaft'], ['Fairtrade', 'fairer Preis für Kakao- und Kaffeebauern']], opts: ['fairer Preis für Kakao- und Kaffeebauern', 'Holz aus verantwortungsvoller Waldwirtschaft', 'Recyclingpapier aus Altpapier'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Den größten Teil unseres Papiers verbrauchen wir für Verpackungen.', true], ['Recyclingpapier wird aus Altpapier hergestellt.', true], ['Für Papier werden auch im Regenwald Bäume gefällt.', true]] }
   ] },
 { id: 'bonus5', short: 'Bonus: Wasserkreislauf', title: 'Bonus: Der Regenwald macht seinen Regen selbst', sub: 'Der kleine Wasserkreislauf', bonus: 1, tag: 'Bonus',
   auftrag: 'Woher kommt der viele Regen? Und was passiert, wenn der Wald fehlt? Entdecke den kleinen Wasserkreislauf – mit Experimenten, die du nachmachen kannst.',
   notiz: `<p>„Weißt du, dass mein Wald seinen Regen zum großen Teil selbst macht?“, fragt Tico. Die Bäume nehmen mit ihren Wurzeln Wasser auf und geben es über ihre Blätter wieder als Wasserdampf an die Luft ab. Auch vom nassen Boden und den Blättern <b>verdunstet</b> viel Wasser. Die feuchte, warme Luft <b>steigt auf</b>, kühlt ab, der Wasserdampf <b>kondensiert</b> zu Wolken – und am Nachmittag regnet es wieder. Das ist der <b>kleine Wasserkreislauf</b>. Fachleute schätzen: Im Amazonasgebiet stammt ein Viertel bis die Hälfte des Regens aus dem Wald selbst.</p>
   <p>Wird der Wald gerodet, ist der Kreislauf <b>unterbrochen</b>: Das Regenwasser fließt schnell oberflächlich ab und spült den Boden weg. Es verdunstet weniger Wasser, es bilden sich weniger Wolken, es regnet weniger. Der Boden trocknet aus, und auf großen Flächen kann der Regenwald nicht mehr nachwachsen.</p>`,
   result: `<ul><li><b>Kleiner Wasserkreislauf:</b> Verdunstung → aufsteigende Luft → Kondensation, Wolken → Regen → Aufnahme durch die Pflanzen.</li><li>Der Regenwald erzeugt einen großen Teil seines Regens selbst.</li><li>Nach einer Rodung ist der Kreislauf <b>unterbrochen</b>: Bodenabtragung, weniger Regen, Austrocknung.</li></ul>`,
   figs: [picFig('img/wasserkreislauf.jpg', 'Gemaltes Bild in zwei Hälften: links Regenwald mit Verdunstung, Wolken und Regen, rechts gerodete Fläche mit abfließendem Wasser und trockenem Boden', 'Links der geschlossene Wasserkreislauf, rechts nach der Rodung.', 'ki')],
   tasks: [
    { type: 'order', q: 'Bringe den kleinen Wasserkreislauf in die richtige Reihenfolge.', items: ['Die Sonne erwärmt den Wald, Wasser verdunstet.', 'Die feuchte, warme Luft steigt auf.', 'Die Luft kühlt ab, Wolken bilden sich.', 'Am Nachmittag regnet es.', 'Die Pflanzen nehmen das Wasser mit ihren Wurzeln auf.'] },
    { type: 'match', q: 'Welches Experiment zeigt welchen Vorgang?', rows: [['Glasschüssel umgedreht auf feuchte Wiese in die Sonne stellen', 'Verdunstung'], ['Weckglas mit heißem Wasser, Eiswürfel auf dem Deckel', 'Kondensation'], ['Mit dem Fön warme Luft blasen, darüber und darunter messen', 'Warme Luft steigt auf'], ['Moos und Erde im verschlossenen Marmeladenglas', 'ganzer kleiner Wasserkreislauf']], opts: ['Kondensation', 'Verdunstung', 'Warme Luft steigt auf', 'ganzer kleiner Wasserkreislauf'] },
    { type: 'multi', q: 'Was passiert, wenn der Regenwald gerodet wird? Es sind mehrere Antworten richtig.', o: [['Das Regenwasser fließt schnell ab und spült den Boden weg.', 1], ['Es verdunstet weniger Wasser.', 1], ['Es bilden sich weniger Wolken, es regnet weniger.', 1], ['Es regnet danach mehr als vorher.', 0], ['Der Boden wird fruchtbarer.', 0]] },
    { type: 'gap', lv: 'p', q: 'Erkläre den unterbrochenen Wasserkreislauf.', text: 'Ohne Bäume {{verdunstet}} weniger Wasser. Es bilden sich weniger {{Wolken}}, und es fällt weniger {{Regen}}. Das Wasser fließt schnell ab und trägt den {{Boden}} weg.' }
   ] },
 { id: 'bonus6', short: 'Bonus: Schützen', title: 'Bonus: Den Regenwald schützen', sub: 'Die größte Apotheke der Welt – und was ich tun kann', bonus: 1, tag: 'Bonus',
   auftrag: 'Zum Schluss geht es um die wichtigste Frage: Warum müssen wir den Regenwald schützen – und was kannst du selbst tun?',
   notiz: `<p>Viele Heilmittel kommen ursprünglich aus der Natur – und der Regenwald ist so etwas wie die <b>größte Apotheke der Welt</b>. Aus der Rinde des <b>Chinarindenbaums</b> wird <b>Chinin</b> gewonnen, ein Mittel gegen Malaria und Fieber. Aus dem <b>Madagaskar-Immergrün</b> werden Medikamente gegen <b>Blutkrebs</b> (Leukämie) hergestellt. Forscherinnen und Forscher untersuchen sogar das Gift von <b>Pfeilgiftfröschen</b>, um neue Schmerzmittel zu finden. Viele Pflanzen und Tiere sind noch gar nicht erforscht.</p>
   <p>Außerdem speichert der Regenwald riesige Mengen Kohlenstoff und bremst den <b>Klimawandel</b>. Er ist Heimat für unzählige Tiere und Pflanzen und für indigene Völker. Jeder kann etwas zum Schutz beitragen – auch du!</p>`,
   result: `<ul><li>Der Regenwald liefert <b>Heilmittel</b> wie Chinin und Mittel gegen Krebs.</li><li>Er speichert Kohlenstoff und bremst den <b>Klimawandel</b>.</li><li>Ich kann helfen: Recyclingpapier, faire Schokolade, weniger Fleisch, Palmöl und Alufolie vermeiden, FSC-Holz kaufen.</li></ul>`,
   figs: [picFig('img/heilpflanzen.jpg', 'Gemalte Heilpflanzen aus dem Regenwald: rosa Madagaskar-Immergrün, ein Stück Chinarinde, daneben ein kleiner bunter Pfeilgiftfrosch', 'Die Apotheke Regenwald.', 'ki')],
   tasks: [
    { type: 'match', q: 'Welches Heilmittel kommt woher?', rows: [['Chinin gegen Malaria', 'Chinarindenbaum'], ['Mittel gegen Blutkrebs', 'Madagaskar-Immergrün'], ['Forschung für neue Schmerzmittel', 'Pfeilgiftfrosch']], opts: ['Chinarindenbaum', 'Madagaskar-Immergrün', 'Pfeilgiftfrosch'] },
    { type: 'multi', q: 'Was kannst du selbst für den Regenwald tun? Es sind mehrere Antworten richtig.', o: [['Hefte und Blöcke aus Recyclingpapier kaufen', 1], ['Schokolade mit Fairtrade-Siegel wählen', 1], ['weniger Fleisch essen', 1], ['Brotdose statt Alufolie benutzen', 1], ['Gartenmöbel aus Teak ohne Siegel kaufen', 0], ['Pausenbrot jeden Tag neu in Alufolie wickeln', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Im Regenwald gibt es viele Pflanzen und Tiere, die noch gar nicht erforscht sind.', true], ['Der Regenwald speichert viel Kohlenstoff und bremst so den Klimawandel.', true], ['Was wir in Deutschland einkaufen, hat nichts mit dem Regenwald zu tun.', false]] },
    { type: 'gap', lv: 'p', q: 'Schreibe einen Grund auf, warum wir den Regenwald schützen müssen. Ergänze den Satz.', text: 'Wir müssen den Regenwald schützen, weil er die größte {{Apotheke}} der Welt ist, das {{Klima}} schützt und Heimat für unzählige {{Tiere|Arten|Pflanzen}} ist.' }
   ] },
 { id: 'final', short: 'Regenwald-Prüfung', title: 'Regenwald-Prüfung', sub: 'Zeig, was du gelernt hast', final: 1, tag: 'Abschluss',
   auftrag: 'Zum Schluss stellt dir Tico die Fragen der Regenwald-Prüfung. Wenn du alle Stationen erforscht und die Prüfung bestanden hast, bekommst du dein Regenwald-Diplom.',
   notiz: '', result: '_', figs: [],
   tasks: [
    { type: 'mc', q: 'Wo wachsen tropische Regenwälder?', o: ['in einem Gürtel um den Äquator', 'nur in Europa', 'an den Polen', 'in der Sahara'], a: 0 },
    { type: 'order', q: 'Ordne die Stockwerke von unten nach oben.', items: ['Krautschicht', 'Baum- und Strauchschicht', 'Baumschicht', 'Kronendach', 'Urwaldriesen'] },
    { type: 'mc', q: 'Warum ist der Boden im Regenwald so nährstoffarm?', o: ['Der starke Regen wäscht die Nährstoffe aus, und fast alle Nährstoffe stecken in den Pflanzen.', 'Es ist zu kalt.', 'Es regnet zu wenig.', 'Die Tiere fressen den Boden.'], a: 0 },
    { type: 'mc', q: 'Was ist typisch für das Klima im Regenwald?', o: ['ganzjährig warm und feucht, fast jeden Nachmittag Gewitter', 'heiße Sommer und kalte Winter', 'eine lange Trockenzeit', 'Schnee im Januar'], a: 0 },
    { type: 'match', q: 'Ordne die Begriffe zu.', rows: [['Biodiversität', 'biologische Vielfalt'], ['Symbiose', 'Zweckgemeinschaft zum gegenseitigen Nutzen'], ['Epiphyt', 'Aufsitzerpflanze'], ['Plantage', 'großes Feld mit nur einer Nutzpflanze']], opts: ['Aufsitzerpflanze', 'biologische Vielfalt', 'großes Feld mit nur einer Nutzpflanze', 'Zweckgemeinschaft zum gegenseitigen Nutzen'] },
    { type: 'multi', q: 'Welche Gründe für die Zerstörung des Regenwaldes kennst du? Es sind mehrere Antworten richtig.', o: [['Plantagen für Palmöl', 1], ['Weideland für Rinder', 1], ['Abbau von Bodenschätzen', 1], ['Tourismus mit Vogelbeobachtung', 0], ['zu viel Regen', 0]] }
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
    if (miss.length) { box.className = 'result locked'; box.innerHTML = `<div><b>Fast geschafft!</b><span>Du hast die Prüfung bestanden. Für dein Regenwald-Diplom fehlt dir noch der Stempel „Erforscht“ bei Station ${miss.join(', ')}.</span></div>`; return; }
    box.className = 'result open'; window.lwFertig&&lwFertig(); box.innerHTML = `<div class="finwrap">${diplomHTML()}</div>`; bindDiplom(); return;
  }
  box.className = 'result open'; box.innerHTML = `<div class="rtext"><h3>Das hast du herausgefunden</h3>${s.result}</div>${STAMP(true)}`;
}
function diplomHTML() {
  let name = store.get('name', '');
  const d = new Date(), dat = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  return `<div class="belohn"><img src="img/belohnung.jpg" alt="Gemalter Regenwald im Abendlicht mit Tukan Tico" onerror="this.parentNode.classList.add('noimg')"><div class="bl"><span>Geschafft!</span><small>Du hast drei Regenwälder auf drei Kontinenten erforscht.</small></div>${[12, 30, 52, 70, 88].map((x, i) => `<i class="lat" style="left:${x}%;animation-delay:${i * .7}s"></i>`).join('')}</div><div class="diplom"><div class="dframe"><p class="dsmall">Klasse 7 · Geografie</p><h3>Regenwald-Diplom</h3><p>Hiermit wird bestätigt, dass</p>
  <input id="dname" class="dname" placeholder="Schreibe hier deinen Namen" value="${String(name).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}" aria-label="Dein Name">
  <p>mit Tukan Tico die <b>tropischen Regenwälder</b> in Amazonien, im Kongobecken und auf Borneo erforscht hat.</p>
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
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Deine Reise durch die Regenwälder</h2><p>Mit <b>Tukan Tico</b> reist du durch drei Regenwälder auf drei Kontinenten: von <b>Amazonien</b> über das <b>Kongobecken</b> bis nach <b>Borneo</b>. An jeder Station bekommst du einen <b>Forscherauftrag</b>: Du untersuchst Karten, Fotos und Grafiken und liest im Reisetagebuch. Wenn du alle Aufgaben einer Station gelöst hast, bekommst du den Stempel <b>„Erforscht“</b> – und am Ende dein <b>Regenwald-Diplom</b>.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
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
