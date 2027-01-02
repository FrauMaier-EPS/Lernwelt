{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('kol_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kol_' + k, JSON.stringify(v)); } catch (e) {} }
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

/* ================= Balken (Wilderei) ================= */
function barsFig(title, rows, unit, note, max) {
  return root => {
    const W = 520, mx = max || Math.max(...rows.map(r => r[1]));
    root.innerHTML = `<div class="svgw"><svg viewBox="0 0 900 ${70 + rows.length * 62}" role="img" aria-label="${title}"><rect width="900" height="${70 + rows.length * 62}" fill="#fff"/>
    <text x="24" y="36" font-family="Fredoka,Nunito" font-weight="600" font-size="22" fill="#2a2118">${title}</text>
    ${rows.map(([n, v, c, t], i) => { const y = 64 + i * 62, w = v / mx * W; return `<text x="24" y="${y + 30}" font-family="Nunito" font-weight="800" font-size="18" fill="#2a2118">${n}</text><rect x="190" y="${y + 6}" width="${w}" height="38" rx="7" fill="${c}"/><text x="${200 + w}" y="${y + 32}" font-family="Nunito" font-weight="800" font-size="18" fill="#2a2118">${v} ${unit}${t ? ` <tspan font-weight="700" font-size="15" fill="#6d5d47">${t}</tspan>` : ''}</text>`; }).join('')}
    </svg></div>`;
    return note;
  };
}
function statFig(items, note) { return root => { root.innerHTML = `<div class="bigstat">${items.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>`; return note || ''; }; }


/* ================= Wimmelbild: Tiere finden ================= */
R2.finden = function (t, c) {
  const found = new Set();
  c.insertAdjacentHTML('beforeend', `<div class="wimmel"><div class="picw wimw"><img class="pic" src="${t.img}" alt="${t.alt}" ${IMGERR}><span class="ph">Bild folgt</span><span class="credit">KI-Bild</span></div><div class="fl">${t.items.map((it, i) => `<span data-i="${i}">${it[0]}</span>`).join('')}</div><p class="hint fhint">Tippe im Bild auf ein Tier.</p></div><div class="fb" aria-live="polite"></div>`);
  const w = $('.wimw', c), hint = $('.fhint', c);
  w.style.position = 'relative';
  w.addEventListener('click', e => {
    if (!t.items.length || w.classList.contains('noimg')) return;
    const r = $('img', w).getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    const i = t.items.findIndex(it => Math.hypot(x - it[1], (y - it[2]) * r.height / r.width) < it[3]);
    if (i < 0) { hint.textContent = 'Da ist kein gesuchtes Tier. Schau genau hin!'; return; }
    if (found.has(i)) return;
    found.add(i); $(`.fl span[data-i="${i}"]`, c).classList.add('ok');
    w.insertAdjacentHTML('beforeend', `<i class="fmark" style="left:${t.items[i][1]}%;top:${t.items[i][2]}%"></i>`);
    hint.textContent = `Gefunden: ${t.items[i][0]}! Noch ${t.items.length - found.size}.`;
    if (found.size === t.items.length) fb(c, { ok: true, msg: 'Alle Tiere gefunden – tolle Fotos!' });
  });
  if (!t.items.length) hint.textContent = 'Das Wimmelbild kommt bald. Dann kannst du hier auf Tiersuche gehen.';
};

/* ================= Ama aus Accra ================= */
function amaFig(txt) { return root => { root.innerHTML = `<div class="kidcard"><span class="kid big"><b>A</b><img src="img/ama.jpg" alt="" onerror="this.remove()"></span><div><b>Ama aus Accra</b><span>deine Zeitreise-Begleiterin</span><p>${txt}</p></div></div>`; return ''; }; }

const MLS = `<style>.ml{font-family:Nunito,sans-serif;font-weight:800;font-size:15px;fill:#2a2118;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}.mk{cursor:pointer}.mk circle{transition:r .15s}.mk:hover circle{r:17}.mk.sel circle{fill:#d9822b}.cty{cursor:pointer;transition:opacity .2s}.cty:hover{filter:brightness(1.07)}.cty.sel{stroke:#2a2118;stroke-width:2.4}.fade .cty:not(.on){opacity:.25}</style>`;
function marker(x, y, n, part) { return `<g class="mk hit" data-part="${part}"><circle cx="${x}" cy="${y}" r="15" fill="#2a2118" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="16" fill="#fff">${n}</text></g>`; }

/* Ländernamen Afrika */
const LAND = { DZA: 'Algerien', AGO: 'Angola', BEN: 'Benin', BWA: 'Botsuana', BFA: 'Burkina Faso', BDI: 'Burundi', CMR: 'Kamerun', CPV: 'Kap Verde', CAF: 'Zentralafrikanische Republik', TCD: 'Tschad', COM: 'Komoren', COD: 'Demokratische Republik Kongo', COG: 'Republik Kongo', CIV: 'Côte d’Ivoire (Elfenbeinküste)', DJI: 'Dschibuti', EGY: 'Ägypten', GNQ: 'Äquatorialguinea', ERI: 'Eritrea', SWZ: 'Eswatini', ETH: 'Äthiopien', GAB: 'Gabun', GMB: 'Gambia', GHA: 'Ghana', GIN: 'Guinea', GNB: 'Guinea-Bissau', KEN: 'Kenia', LSO: 'Lesotho', LBR: 'Liberia', LBY: 'Libyen', MDG: 'Madagaskar', MWI: 'Malawi', MLI: 'Mali', MRT: 'Mauretanien', MUS: 'Mauritius', MAR: 'Marokko', MOZ: 'Mosambik', NAM: 'Namibia', NER: 'Niger', NGA: 'Nigeria', RWA: 'Ruanda', STP: 'São Tomé und Príncipe', SEN: 'Senegal', SYC: 'Seychellen', SLE: 'Sierra Leone', SOM: 'Somalia', SOL: 'Somaliland (Norden Somalias)', ZAF: 'Südafrika', SDS: 'Südsudan', SDN: 'Sudan', TZA: 'Tansania', TGO: 'Togo', TUN: 'Tunesien', UGA: 'Uganda', SAH: 'Westsahara', ZMB: 'Sambia', ZWE: 'Simbabwe' };

/* Kolonialmächte um 1914 (vereinfacht, mit heutigen Grenzen) */
const MACHT = {
  gb: ['Großbritannien', '#e4736a', 'EGY SDN SDS KEN UGA NGA GHA SLE GMB ZAF ZWE ZMB MWI BWA LSO SWZ SOL MUS SYC'],
  fr: ['Frankreich', '#5d8fd8', 'MAR DZA TUN MRT SEN MLI GIN CIV BFA BEN NER TCD CAF COG GAB MDG DJI COM'],
  de: ['Deutschland', '#9f7ac6', 'TGO CMR NAM TZA RWA BDI'],
  be: ['Belgien', '#e8b84a', 'COD'],
  pt: ['Portugal', '#4fb58a', 'AGO MOZ GNB CPV STP'],
  it: ['Italien', '#7cc6cf', 'LBY ERI SOM'],
  es: ['Spanien', '#ee9fc4', 'SAH GNQ'],
  frei: ['unabhängig', '#fffdf6', 'ETH LBR']
};
const HEUTE = { TGO: 'Togo und der Osten Ghanas', CMR: 'Kamerun', NAM: 'Namibia („Deutsch-Südwestafrika“)', TZA: 'Tansania („Deutsch-Ostafrika“)', RWA: 'Ruanda (gehörte zu „Deutsch-Ostafrika“)', BDI: 'Burundi (gehörte zu „Deutsch-Ostafrika“)' };

/* Amtssprachen heute (europäische Sprachen) */
const SPRACHE = {
  en: ['Englisch', '#e4736a', 'GHA NGA SLE GMB LBR KEN UGA TZA SDS SDN ZAF ZWE ZMB MWI BWA LSO SWZ NAM MUS'],
  fr: ['Französisch', '#5d8fd8', 'SEN MLI GIN CIV BFA BEN TGO NER TCD CAF COG COD GAB MDG DJI COM'],
  pt: ['Portugiesisch', '#4fb58a', 'AGO MOZ GNB CPV STP'],
  es: ['Spanisch', '#ee9fc4', 'GNQ'],
  beide: ['Englisch und Französisch', '#a98ad6', 'CMR RWA BDI SYC'],
  keine: ['keine europäische Amtssprache', '#e6dcc4', 'MAR DZA TUN LBY EGY MRT ETH ERI SOM SOL']
};
const SPRINFO = { GHA: 'Englisch. Daneben sprechen die Menschen viele eigene Sprachen, z. B. Twi, Ewe und Ga.', TGO: 'Französisch. Viele Menschen sprechen außerdem Ewe – wie in Ghana auf der anderen Seite der Grenze.', CMR: 'Englisch und Französisch – Kamerun war erst deutsch, dann teils britisch, teils französisch.', RWA: 'Kinyarwanda, Englisch, Französisch und Swahili.', BDI: 'Kirundi, Französisch und Englisch.', TZA: 'Swahili und Englisch.', KEN: 'Swahili und Englisch.', SDN: 'Arabisch und Englisch.', GNQ: 'Spanisch, daneben Französisch und Portugiesisch.', ETH: 'Amharisch und weitere eigene Sprachen – Äthiopien war nie lange Kolonie.', SOM: 'Somali und Arabisch.', SOL: 'Somali und Arabisch.', SYC: 'Seychellenkreol, Englisch und Französisch.', ERI: 'Tigrinya, Arabisch und Englisch werden im Alltag und in Behörden benutzt.', MAR: 'Arabisch und Tamazight (Berbersprache). Viele Menschen sprechen aber auch Französisch.', DZA: 'Arabisch und Tamazight. Viele Menschen sprechen auch Französisch.', TUN: 'Arabisch. Viele Menschen sprechen auch Französisch.' };

function groupOf(TAB, iso) { for (const k in TAB) if (TAB[k][2].split(' ').includes(iso)) return k; return null; }
function afSVG(TAB, view, extra) {
  const M = window.AFMAP;
  return `<svg viewBox="${view || `0 0 ${M.w} ${M.h}`}" role="img" aria-label="Karte von Afrika">${MLS}
  <rect x="-200" y="-200" width="${M.w + 400}" height="${M.h + 400}" fill="#b9dcef"/>
  ${[...M.c].sort((a, b) => (a.i === 'SAH') - (b.i === 'SAH')).map(c => { const g = groupOf(TAB, c.i); return g ? `<path class="cty" data-part="${c.i}" data-g="${g}" d="${c.d}" fill="${TAB[g][1]}" stroke="#6d6250" stroke-width=".8"/>` : `<path d="${c.d}" fill="#ddd8cc" stroke="#b9b2a2" stroke-width=".6"/>`; }).join('')}
  <path d="${M.lk}" fill="#b9dcef" stroke="#7fb3d0" stroke-width=".7"/>${extra || ''}</svg>`;
}
function legend(TAB) { return `<div class="ctrl legend">${Object.entries(TAB).map(([k, v]) => `<button data-lg="${k}" aria-pressed="false"><i style="background:${v[1]}"></i>${v[0]}</button>`).join('')}</div>`; }
function mapFig(TAB, infoFn, first, cap, aria) {
  return root => {
    root.innerHTML = `${legend(TAB)}<div class="svgw afmapw" aria-label="${aria}">${afSVG(TAB)}</div>`;
    const svg = $('svg', root), INFO = {};
    $$('.cty', root).forEach(p => INFO[p.dataset.part] = infoFn(p.dataset.part, p.dataset.g));
    const show = infoBox(root, INFO, first);
    $$('[data-lg]', root).forEach(b => b.onclick = () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      $$('[data-lg]', root).forEach(x => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', on);
      svg.classList.toggle('fade', on);
      $$('.cty', root).forEach(p => p.classList.toggle('on', on && p.dataset.g === b.dataset.lg));
    });
    return cap;
  };
}
const kolonienFig = mapFig(MACHT, (iso, g) => [LAND[iso] || iso, g === 'frei' ? 'Um 1914 unabhängig – kein europäisches Land konnte es erobern.' : `Um 1914 eine Kolonie von <b>${MACHT[g][0]}</b>.${HEUTE[iso] ? ' Heute: ' + HEUTE[iso] + '.' : ''}`],
  'Tippe auf ein Land oder auf eine Farbe oben.', 'Afrika um 1914 – vereinfacht, mit den heutigen Grenzen.', 'Afrika um 1914');
const sprachenFig = mapFig(SPRACHE, (iso, g) => [LAND[iso] || iso, 'Amtssprache: ' + (SPRINFO[iso] || SPRACHE[g][0] + '.')],
  'Tippe auf ein Land oder auf eine Farbe oben.', 'Europäische Amtssprachen in Afrika heute (vereinfacht).', 'Amtssprachen in Afrika');

/* Westafrika: Ghana, Togo und die Ewe */
function eweFig(root) {
  const M = window.AFMAP, P = k => M.pl[k];
  const TAB = { g: ['Ghana', '#e4736a', 'GHA'], t: ['Togo', '#5d8fd8', 'TGO'] };
  const Z = 'stroke-width:.9px;font-size:4.2px';
  const lab = (k, t, dx, dy) => { const [x, y] = P(k); return `<circle cx="${x}" cy="${y}" r="1.3" fill="#2a2118"/><text x="${x + dx}" y="${y + dy}" class="ml" style="${Z}">${t}</text>`; };
  const [ex, ey] = P('ewe');
  const extra = `<ellipse cx="${ex}" cy="${ey + 2}" rx="11" ry="9" fill="#f2c14e" fill-opacity=".55" stroke="#b8860b" stroke-width=".6" stroke-dasharray="2 1.4"/>
  <text x="${ex + 12}" y="${ey - 6}" class="ml" style="${Z}">Gebiet der Ewe</text>
  ${lab('accra', 'Accra', -5, 6)}${lab('lome', 'Lomé', 2.5, 6)}${lab('kumasi', 'Kumasi', -15, -2.5)}
  <text x="125" y="292" class="ml" style="stroke-width:1px;font-size:6px">GHANA</text><text x="155.5" y="288" class="ml" style="stroke-width:1px;font-size:4.6px">TOGO</text>`;
  root.innerHTML = `<div class="svgw afmapw zoom">${afSVG(TAB, '82 236 130 105', extra)}</div>`;
  infoBox(root, { GHA: ['Ghana', 'Früher die britische Kolonie „Goldküste“. Amtssprache: Englisch. Der Osten gehörte vor 1914 zur deutschen Kolonie Togo.'], TGO: ['Togo', 'Erst deutsche Kolonie, nach dem Ersten Weltkrieg französisch. Amtssprache: Französisch.'] }, 'Tippe auf Ghana oder Togo.');
  return 'Die Grenze zwischen Ghana und Togo läuft mitten durch das Gebiet der Ewe (vereinfacht).';
}

/* Dreieckshandel */
const HANDEL = [
  ['h1', '1. Von Europa nach Afrika', 'Die Schiffe brachten <b>Waffen, Stoffe, Alkohol, Eisenwaren und Glasperlen</b> an die Küste Westafrikas. Dafür bekamen die Händler gefangene Menschen.'],
  ['h2', '2. Von Afrika nach Amerika', 'Die gefangenen Menschen wurden in Ketten über den Atlantik verschleppt – eine Reise von mehreren Wochen. In Amerika wurden sie als Sklavinnen und Sklaven verkauft.'],
  ['h3', '3. Von Amerika nach Europa', 'Auf den Plantagen mussten die Versklavten <b>Zucker, Baumwolle, Tabak und Kaffee</b> erzeugen. Die Schiffe brachten diese Waren nach Europa.']
];
function handelFig(root) {
  const M = window.ATMAP, P = k => M.pl[k];
  const [ex, ey] = P('europa'), [ax, ay] = P('westafrika'), [kx, ky] = P('karibik'), [bx, by] = P('brasilien'), [nx, ny] = P('nordamerika');
  const arr = (id, d, col, mx, my, n) => `<g class="hit" data-part="${id}"><path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" marker-end="url(#ah${n})" opacity=".9"/><path d="${d}" fill="none" stroke="transparent" stroke-width="26"/>${marker(mx, my, n, id)}</g>`;
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 ${M.w} ${M.h}" role="img" aria-label="Karte des Dreieckshandels über den Atlantik">${MLS}
  <defs>${['#7a5c3e', '#c0392b', '#2f7d5a'].map((c, i) => `<marker id="ah${i + 1}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0L10,5L0,10Z" fill="${c}"/></marker>`).join('')}</defs>
  <rect width="${M.w}" height="${M.h}" fill="#b9dcef"/>${M.c.map(c => `<path d="${c.d}" fill="#efe6d2" stroke="#b9a887" stroke-width=".6"/>`).join('')}
  <line x1="0" x2="${M.w}" y1="${M.eq}" y2="${M.eq}" stroke="#7a8a96" stroke-width="1" stroke-dasharray="5 5"/><text x="8" y="${M.eq - 5}" class="ml" style="fill:#5b6b77;font-size:12px">Äquator</text>
  ${arr('h1', `M${ex - 8},${ey + 18} Q${ex - 120},${(ey + ay) / 2} ${ax - 22},${ay - 14}`, '#7a5c3e', ex - 92, (ey + ay) / 2, 1)}
  ${arr('h2', `M${ax - 26},${ay + 4} Q${(ax + kx) / 2},${ay + 60} ${kx + 30},${ky + 22}`, '#c0392b', (ax + kx) / 2 + 10, ay + 12, 2)}
  <path d="M${ax - 20},${ay + 18} Q${(ax + bx) / 2 + 30},${(ay + by) / 2 + 30} ${bx + 18},${by - 8}" fill="none" stroke="#c0392b" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round" marker-end="url(#ah2)" opacity=".85"/>
  ${arr('h3', `M${nx + 30},${ny - 8} Q${(nx + ex) / 2},${ny - 120} ${ex - 26},${ey + 4}`, '#2f7d5a', (nx + ex) / 2, ny - 72, 3)}
  <text x="${ex + 8}" y="${ey - 12}" class="ml">Europa</text><text x="${ax + 12}" y="${ay - 40}" class="ml">Afrika</text>
  <text x="${nx - 70}" y="${ny - 22}" class="ml">Amerika</text><text x="${kx - 60}" y="${ky + 40}" class="ml" style="font-size:12px">Karibik</text><text x="${bx - 20}" y="${by + 26}" class="ml" style="font-size:12px">Brasilien</text>
  <circle cx="${ax}" cy="${ay}" r="5" fill="#2a2118" stroke="#fff" stroke-width="2"/><text x="${ax + 8}" y="${ay + 20}" class="ml" style="font-size:12px">Cape Coast</text></svg></div>`;
  const INFO = {}; HANDEL.forEach(h => INFO[h[0]] = [h[1], h[2]]);
  infoBox(root, INFO, 'Tippe auf die Zahlen 1 bis 3 und verfolge den Weg der Schiffe.');
  return 'Der Dreieckshandel zwischen Europa, Afrika und Amerika (vereinfacht). Die meisten Menschen wurden nach Brasilien und in die Karibik verschleppt.';
}

/* Zeitleiste */
function zeitFig(rows, cap) {
  return root => { root.innerHTML = `<div class="zeit">${rows.map(([j, t]) => `<div><b>${j}</b><span>${t}</span></div>`).join('')}</div>`; return cap || ''; };
}

/* ================= Stationen ================= */
const BX = {"st4": "<div class=\"bx besser\"><b>Besserwisser</b>In der Flagge Ghanas steht ein <b>schwarzer Stern</b>. Er ist das Zeichen für die Freiheit Afrikas. Man sieht ihn auch oben auf dem Unabhängigkeitstor in Accra.</div>", "st5": "<div class=\"bx achtung\"><b>Achtung, nicht verwechseln!</b>Die <b>Amtssprache</b> ist die Sprache des Staates. Die <b>Muttersprache</b> lernt ein Kind zu Hause in der Familie. Bei Ama ist die Amtssprache Englisch, ihre Muttersprachen sind Ga und Twi.</div>"};
const ST = [
 { id: 'st1', short: 'Was ist Kolonialismus?', title: 'Was ist Kolonialismus?', sub: 'Heute in Accra', tag: 'Zeitreise-Start',
   album: ['img/accra.jpg', 'Accra, die Hauptstadt Ghanas'],
   auftrag: 'Ama holt dich in Accra ab. Bevor eure Zeitreise beginnt, will sie wissen: Weißt du, was eine Kolonie ist? Finde heraus, was Kolonialismus bedeutet.',
   notiz: `<p>„Akwaaba – willkommen in Ghana!“, ruft Ama. „Ich bin 13 und wohne in Accra, unserer Hauptstadt. Mein Opa erzählt oft, dass Ghana früher gar nicht Ghana hieß, sondern <b>Goldküste</b> – und dass hier die Briten bestimmt haben. Komm mit, wir reisen in die Vergangenheit!“</p>
   <p>Eine <b>Kolonie</b> ist ein Gebiet, das von einem fremden Staat beherrscht wird. Dieser Staat heißt <b>Kolonialmacht</b>. Die Menschen, die dort schon lange lebten, durften kaum noch mitbestimmen. Wenn Staaten sich so fremde Gebiete aneignen, spricht man von <b>Kolonialismus</b>.</p>
   <p>Warum wollten europäische Staaten Kolonien? Sie wollten an <b>Rohstoffe</b> wie Gold, Kautschuk oder Kakao kommen, ihre eigenen Waren verkaufen und als mächtiges Land gelten. Viele Europäer hielten sich außerdem für „besser“ als die Menschen in Afrika. Mit dieser <b>rassistischen</b> Einstellung rechtfertigten sie Unterdrückung und Gewalt.</p>
   <p>Ghana war bis <b>1957</b> eine britische Kolonie. Die Folgen der Kolonialzeit spürt man bis heute – bei den Grenzen, den Sprachen und dem Handel.</p>`,
   result: `<ul><li>Eine <b>Kolonie</b> ist ein Gebiet, das von einem fremden Staat, der <b>Kolonialmacht</b>, beherrscht wird.</li><li>Europäische Staaten wollten <b>Rohstoffe</b>, neue <b>Absatzmärkte</b> und <b>Macht</b>.</li><li>Gerechtfertigt wurde das mit der <b>rassistischen</b> Idee, Europäer seien überlegen.</li><li>Ghana hieß früher <b>Goldküste</b> und war bis 1957 britische Kolonie.</li></ul>`,
   figs: [amaFig('Akwaaba! Ich bin Ama aus Accra. Ich nehme dich mit auf eine Zeitreise durch die Geschichte meines Landes und ganz Afrikas.'),
     picFig('img/accra.jpg', 'Gemalte Ansicht von Accra mit Häusern, Palmen und dem Meer', 'Accra, die Hauptstadt Ghanas, liegt am Atlantik.', 'ki'),
     cardFig('Wichtige Begriffe', [['Kolonie', 'Gebiet, das von einem fremden Staat beherrscht wird'], ['Kolonialmacht', 'Staat, der Kolonien besitzt'], ['Kolonialismus', 'Aneignung und Beherrschung fremder Gebiete'], ['Rohstoff', 'Stoff aus der Natur, z. B. Gold oder Kakao']])],
   tasks: [
    { type: 'match', q: 'Was bedeuten die Begriffe? Ordne zu.', rows: [['Kolonie', 'Gebiet, das von einem fremden Staat beherrscht wird'], ['Kolonialmacht', 'Staat, der Kolonien besitzt'], ['Rohstoff', 'Stoff aus der Natur, z. B. Gold'], ['Goldküste', 'früherer Name von Ghana']], opts: ['früherer Name von Ghana', 'Gebiet, das von einem fremden Staat beherrscht wird', 'Staat, der Kolonien besitzt', 'Stoff aus der Natur, z. B. Gold'] },
    { type: 'multi', q: 'Warum wollten europäische Staaten Kolonien? Tippe alle richtigen Gründe an.', o: [['an Rohstoffe wie Gold und Kakao kommen', 1], ['eigene Waren verkaufen', 1], ['als mächtiges Land gelten', 1], ['den Menschen in Afrika Urlaub ermöglichen', 0], ['die afrikanischen Sprachen lernen', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['In einer Kolonie bestimmt ein fremder Staat.', true], ['Die Menschen in den Kolonien durften alles mitbestimmen.', false], ['Ghana war bis 1957 eine britische Kolonie.', true], ['Viele Europäer hielten sich für „besser“ – das war rassistisch.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, was Kolonialismus ist. Ergänze den Text.', text: 'Eine {{Kolonie}} ist ein Gebiet, das von einem fremden Staat beherrscht wird. Dieser Staat heißt {{Kolonialmacht}}. Ghana hieß früher {{Goldküste}}.' }
   ] },

 { id: 'st2', short: 'Sklavenhandel', title: 'Verschleppt über den Atlantik', sub: 'Zeitreise ins Jahr 1750', tag: 'Cape Coast',
   album: ['img/capecoast.jpg', 'Cape Coast Castle in Ghana'],
   auftrag: 'Ama bringt dich nach Cape Coast, eine Stadt an der Küste. Dort steht eine große weiße Burg. Finde heraus, was hier vor fast 300 Jahren geschah.',
   notiz: `<p>„Diese Burg sieht schön aus“, sagt Ama leise. „Aber hier wurden früher Menschen eingesperrt, bevor man sie auf Schiffe brachte. Viele Familien in Amerika haben Vorfahren, die von hier verschleppt wurden.“</p>
   <p>Vom 16. bis zum 19. Jahrhundert betrieben europäische Händler den <b>transatlantischen Sklavenhandel</b>. Sie kauften gefangene Menschen von afrikanischen Händlern oder ließen sie entführen. An der Goldküste gab es etwa 40 Burgen und Festungen, in denen die Menschen eingesperrt wurden. Durch das „Tor ohne Wiederkehr“ mussten sie auf die Schiffe.</p>
   <p>Der Handel verlief wie ein <b>Dreieck</b>: Europa → Afrika → Amerika → Europa. In Amerika mussten die Versklavten auf <b>Plantagen</b> arbeiten – ohne Lohn, ohne Rechte, oft ein Leben lang. Ihre Kinder waren ebenfalls Sklaven.</p>
   <p>Insgesamt wurden etwa <b>12,5 Millionen Menschen</b> über den Atlantik verschleppt. Fast zwei Millionen starben schon während der Überfahrt. Afrika verlor dadurch viele junge Menschen.</p>`,
   result: `<ul><li>Beim <b>Dreieckshandel</b> fuhren die Schiffe von Europa nach Afrika, von Afrika nach Amerika und zurück nach Europa.</li><li>Etwa <b>12,5 Millionen</b> Menschen wurden aus Afrika nach Amerika verschleppt, vor allem nach Brasilien und in die Karibik.</li><li>Auf den <b>Plantagen</b> erzeugten sie Zucker, Baumwolle, Tabak und Kaffee für Europa.</li></ul>`,
   figs: [handelFig,
     statFig([['12,5 Mio.', 'Menschen wurden zwischen 1500 und etwa 1870 über den Atlantik verschleppt'], ['fast 2 Mio.', 'starben schon auf der Überfahrt'], ['ca. 40', 'Burgen und Festungen gab es an der Goldküste']], 'Quelle: Slave Voyages Database (Rice University); UNESCO.'),
     picFig('img/capecoast.jpg', 'Die weiße Burg Cape Coast Castle am Meer mit Kanonen auf der Mauer', 'Cape Coast Castle gehört heute zum UNESCO-Welterbe. Es erinnert an den Sklavenhandel.', 'ki')],
   tasks: [
    { type: 'sort', q: 'Welche Ladung transportierten die Schiffe auf welcher Strecke?', cats: ['Europa → Afrika', 'Afrika → Amerika', 'Amerika → Europa'], items: [['Waffen', 0], ['Stoffe und Glasperlen', 0], ['gefangene Menschen', 1], ['Zucker', 2], ['Baumwolle', 2], ['Tabak', 2]] },
    { type: 'order', q: 'Bringe die Stationen des Dreieckshandels in die richtige Reihenfolge.', items: ['Schiffe fahren mit Waffen und Stoffen von Europa los.', 'An der Küste Westafrikas werden gefangene Menschen gekauft.', 'Die Menschen werden über den Atlantik verschleppt.', 'In Amerika müssen sie auf Plantagen arbeiten.', 'Zucker und Baumwolle werden nach Europa gebracht.'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Die versklavten Menschen bekamen für ihre Arbeit einen guten Lohn.', false], ['Etwa 12,5 Millionen Menschen wurden über den Atlantik verschleppt.', true], ['Die meisten Menschen wurden nach Deutschland gebracht.', false], ['Cape Coast Castle erinnert heute an den Sklavenhandel.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre den Dreieckshandel. Ergänze den Text.', text: 'Von Europa brachten die Schiffe Waffen und {{Stoffe}} nach Afrika. Von dort wurden Menschen nach {{Amerika}} verschleppt. Auf den {{Plantagen}} mussten sie Zucker und Baumwolle erzeugen.' }
   ] },

 { id: 'st3', short: 'Wettlauf um Afrika', title: 'Der Wettlauf um Afrika', sub: 'Zeitreise nach Berlin, 1884', tag: 'Berlin',
   album: ['img/konferenz.jpg', 'Die Berliner Konferenz 1884/85'],
   auftrag: 'Plötzlich steht ihr in Berlin, im Winter 1884. An einem langen Tisch sitzen Männer vor einer großen Afrikakarte. Ama ist empört: „Wo sind denn die Afrikaner?“ Finde heraus, was hier entschieden wurde.',
   notiz: `<p>„Die reden über unseren Kontinent – und niemand aus Afrika ist dabei!“, flüstert Ama.</p>
   <p>Um 1870 beherrschten die Europäer erst etwa ein Zehntel Afrikas, meist Gebiete an der Küste. Dann begann ein regelrechter <b>Wettlauf um Afrika</b>: Jede Kolonialmacht wollte möglichst viel Land.</p>
   <p>Damit es darüber keinen Krieg zwischen den europäischen Staaten gab, lud der deutsche Reichskanzler <b>Otto von Bismarck</b> zur <b>Berliner Konferenz</b> ein (November 1884 bis Februar 1885). Vertreter aus 14 Staaten legten Regeln fest, wie Afrika aufgeteilt werden sollte. <b>Kein einziger Afrikaner</b> war eingeladen.</p>
   <p>Bis <b>1914</b> war fast ganz Afrika aufgeteilt. Nur <b>Äthiopien</b> und <b>Liberia</b> blieben unabhängig. Auch Deutschland hatte Kolonien: <b>Togo</b>, <b>Kamerun</b>, <b>Deutsch-Südwestafrika</b> (heute Namibia) und <b>Deutsch-Ostafrika</b> (heute vor allem Tansania).</p>`,
   result: `<ul><li>Auf der <b>Berliner Konferenz 1884/85</b> legten europäische Staaten Regeln für die Aufteilung Afrikas fest – ohne Afrikaner.</li><li>Bis <b>1914</b> war fast ganz Afrika Kolonie. Nur <b>Äthiopien</b> und <b>Liberia</b> blieben unabhängig.</li><li>Die größten Kolonialmächte waren <b>Großbritannien</b> und <b>Frankreich</b>. Auch <b>Deutschland</b> hatte Kolonien.</li></ul>`,
   figs: [kolonienFig, statFig([['ca. 10 %', 'Afrikas waren um 1870 in europäischer Hand'], ['fast 90 %', 'waren es um 1914'], ['2', 'Länder blieben unabhängig: Äthiopien und Liberia']], 'Quellen: bpb; Planet Wissen (WDR).')],
   tasks: [
    { type: 'match', q: 'Welche Kolonialmacht herrschte um 1914 hier? Die Karte hilft dir.', rows: [['Ghana', 'Großbritannien'], ['Côte d’Ivoire', 'Frankreich'], ['Namibia', 'Deutschland'], ['Demokratische Republik Kongo', 'Belgien'], ['Angola', 'Portugal'], ['Libyen', 'Italien']], opts: ['Belgien', 'Deutschland', 'Frankreich', 'Großbritannien', 'Italien', 'Portugal'] },
    { type: 'multi', q: 'Welche Länder waren um 1914 unabhängig? Tippe alle richtigen an.', o: [['Äthiopien', 1], ['Liberia', 1], ['Ghana', 0], ['Kenia', 0], ['Togo', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Auf der Berliner Konferenz waren viele afrikanische Könige dabei.', false], ['Otto von Bismarck lud zur Konferenz nach Berlin ein.', true], ['Auch Deutschland hatte Kolonien in Afrika, z. B. Togo und Kamerun.', true], ['Frankreich und Großbritannien besaßen die meisten Kolonien.', true]] },
    { type: 'gap', lv: 'p', q: 'Fasse zusammen. Ergänze den Text.', text: 'Auf der Berliner {{Konferenz}} 1884/85 legten europäische Staaten Regeln für die Aufteilung Afrikas fest. Bis 1914 blieben nur Äthiopien und {{Liberia}} unabhängig. Deutsche Kolonien waren zum Beispiel Togo und {{Kamerun}}.' }
   ] },

 { id: 'st4', bx: BX['st4'], short: 'Grenzen mit dem Lineal', title: 'Grenzen mit dem Lineal', sub: 'Zeitreise ins Jahr 1957', tag: 'Grenze Ghana–Togo',
   album: ['img/blackstar.jpg', 'Das Unabhängigkeitstor in Accra'],
   auftrag: 'Zurück in Ghana: Ama besucht mit dir ihre Tante, die direkt an der Grenze zu Togo wohnt. „Meine Cousins drüben in Togo sprechen dieselbe Sprache wie wir – aber in der Schule lernen sie Französisch!“ Finde heraus, warum.',
   notiz: `<p>Die Kolonialmächte zogen die Grenzen ihrer Kolonien oft am Schreibtisch in Europa – manchmal mit dem <b>Lineal</b> entlang von Breiten- und Längenkreisen. Auf die Menschen, die dort lebten, nahmen sie kaum Rücksicht.</p>
   <p>Ein Beispiel ist das Volk der <b>Ewe</b>. Sein Gebiet lag in der deutschen Kolonie Togo. Nach dem Ersten Weltkrieg teilten Großbritannien und Frankreich diese Kolonie unter sich auf. Heute leben die Ewe in <b>zwei Staaten</b>: in Ghana und in Togo.</p>
   <p>Umgekehrt wurden viele verschiedene Völker in <b>einem</b> Staat zusammengefasst – mit unterschiedlichen Sprachen und Religionen. Das führte später immer wieder zu <b>Streit und Konflikten</b>.</p>
   <p><b>1957</b> wurde Ghana als erstes Land südlich der Sahara unabhängig. Im <b>„Jahr Afrikas“ 1960</b> folgten 17 weitere Staaten. Die alten Kolonialgrenzen blieben aber bestehen: Die afrikanischen Staaten beschlossen <b>1964</b>, sie nicht mehr zu verändern – aus Angst vor neuen Kriegen.</p>`,
   result: `<ul><li>Viele Grenzen wurden von den Kolonialmächten <b>ohne Rücksicht auf die Völker</b> gezogen.</li><li>Manche Völker wie die <b>Ewe</b> leben heute in zwei Staaten, andere Völker wurden in einem Staat zusammengefasst. Das führt bis heute zu <b>Konflikten</b>.</li><li>Ghana wurde <b>1957</b> unabhängig, <b>1960</b> folgten 17 Staaten. Die Grenzen blieben.</li></ul>`,
   figs: [eweFig, zeitFig([['1884/85', 'Berliner Konferenz: Regeln für die Aufteilung Afrikas'], ['1914', 'Fast ganz Afrika ist Kolonie'], ['1957', 'Ghana wird als erstes Land südlich der Sahara unabhängig'], ['1960', '„Jahr Afrikas“: 17 Staaten werden unabhängig'], ['1964', 'Die afrikanischen Staaten beschließen: Die Grenzen bleiben']], 'Quelle: bpb.'),
     picFig('img/blackstar.jpg', 'Das große Unabhängigkeitstor in Accra mit einem schwarzen Stern oben', 'Das Unabhängigkeitstor in Accra erinnert an das Jahr 1957.', 'ki')],
   tasks: [
    { type: 'order', q: 'Bringe die Ereignisse in die richtige zeitliche Reihenfolge.', items: ['Berliner Konferenz', 'Fast ganz Afrika ist Kolonie (1914)', 'Ghana wird unabhängig (1957)', '„Jahr Afrikas“ mit 17 neuen Staaten (1960)'] },
    { type: 'multi', q: 'Welche Folgen hatten die Grenzen aus der Kolonialzeit? Tippe alle richtigen an.', o: [['Manche Völker leben heute in zwei Staaten.', 1], ['Verschiedene Völker wurden in einem Staat zusammengefasst.', 1], ['Es kam immer wieder zu Streit und Konflikten.', 1], ['Jedes Volk bekam einen eigenen Staat.', 0], ['Die Grenzen folgen immer Flüssen und Gebirgen.', 0]] },
    { type: 'mc', q: 'Warum sprechen Amas Cousins in Togo in der Schule Französisch?', o: ['Togo wurde nach dem Ersten Weltkrieg französisch verwaltet.', 'Französisch ist die Sprache der Ewe.', 'In Togo wohnen nur Menschen aus Frankreich.', 'Alle Kinder in Afrika lernen Französisch.'], a: 0 },
    { type: 'gap', lv: 'p', q: 'Erkläre die Grenzziehung am Beispiel der Ewe. Ergänze den Text.', text: 'Die Kolonialmächte zogen Grenzen oft mit dem {{Lineal}}. Das Volk der {{Ewe}} lebt deshalb heute in Ghana und in Togo. Ghana wurde im Jahr {{1957}} unabhängig.' }
   ] },

 { id: 'st5', bx: BX['st5'], short: 'Sprachen', title: 'Welche Sprache spricht man wo?', sub: 'Zurück in der Gegenwart', tag: 'Schule in Accra',
   album: ['img/schule.jpg', 'Unterricht in einer Schule in Ghana'],
   auftrag: 'Ama nimmt dich mit in ihre Schule. Der Unterricht ist auf Englisch – in der Pause spricht sie aber Twi mit ihren Freundinnen. Finde heraus, warum in Afrika so oft europäische Sprachen gesprochen werden.',
   notiz: `<p>„Zu Hause spreche ich Ga und Twi, in der Schule Englisch“, erzählt Ama. „Viele Kinder in Ghana wachsen mit drei Sprachen auf!“</p>
   <p>In Afrika werden sehr viele Sprachen gesprochen – allein südlich der Sahara zwischen <b>1200 und 2000</b>. Trotzdem ist in vielen Staaten eine europäische Sprache <b>Amtssprache</b>. Das ist die Sprache, die in Behörden, vor Gericht und an weiterführenden Schulen benutzt wird.</p>
   <p>Meistens ist es die Sprache der früheren <b>Kolonialmacht</b>: In den ehemals britischen Kolonien ist es <b>Englisch</b>, in den französischen <b>Französisch</b>, in den portugiesischen <b>Portugiesisch</b>. Eine gemeinsame Amtssprache hilft, wenn in einem Land viele verschiedene Völker leben. Viele finden aber auch, dass afrikanische Sprachen dadurch zu wenig wertgeschätzt werden.</p>`,
   result: `<ul><li>Eine <b>Amtssprache</b> wird in Behörden, Gerichten und Schulen benutzt.</li><li>In vielen afrikanischen Staaten ist das die Sprache der früheren <b>Kolonialmacht</b>: Englisch, Französisch oder Portugiesisch.</li><li>Daneben sprechen die Menschen viele <b>afrikanische Sprachen</b>, in Ghana z. B. Twi, Ewe und Ga.</li></ul>`,
   figs: [sprachenFig, picFig('img/schule.jpg', 'Gemalte Schulklasse in Ghana: Kinder in Schuluniformen an Holztischen', 'Unterricht in Ghana: Die Amtssprache Englisch ist auch die Schulsprache.', 'ki')],
   tasks: [
    { type: 'sort', q: 'Welche Amtssprache hat das Land? Die Karte hilft dir.', cats: ['Englisch', 'Französisch', 'Portugiesisch'], items: [['Ghana', 0], ['Nigeria', 0], ['Kenia', 0], ['Senegal', 1], ['Côte d’Ivoire', 1], ['Togo', 1], ['Angola', 2], ['Mosambik', 2]] },
    { type: 'match', q: 'Frühere Kolonialmacht und Amtssprache: Was passt zusammen?', rows: [['Großbritannien', 'Englisch'], ['Frankreich', 'Französisch'], ['Portugal', 'Portugiesisch'], ['Spanien', 'Spanisch']], opts: ['Englisch', 'Französisch', 'Portugiesisch', 'Spanisch'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['In Afrika gibt es nur wenige Sprachen.', false], ['In Ghana ist Englisch die Amtssprache.', true], ['Viele Kinder in Ghana sprechen mehrere Sprachen.', true], ['In Kamerun sind Englisch und Französisch Amtssprachen.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, woher die Amtssprachen kommen. Ergänze den Text.', text: 'In vielen Staaten Afrikas ist die Sprache der früheren {{Kolonialmacht}} Amtssprache. In Ghana ist das {{Englisch}}, im Nachbarland Togo {{Französisch}}.' }
   ] },

 { id: 'st6', short: 'Rohstoffe und Kakao', title: 'Rohstoffe damals und heute', sub: 'Auf der Kakaofarm', tag: 'Kakaofarm bei Kumasi',
   album: ['img/kakao.jpg', 'Kakaobohnen trocknen in der Sonne'],
   auftrag: 'Ama besucht mit dir die Kakaofarm ihres Onkels bei Kumasi. „Meine Schokolade kommt aus Europa“, lacht sie, „obwohl der Kakao von hier stammt!“ Finde heraus, wie das sein kann.',
   notiz: `<p>In der Kolonialzeit mussten die Kolonien vor allem <b>Rohstoffe</b> liefern: Gold, Kakao, Kautschuk, Baumwolle, Palmöl oder Diamanten. Daraus wurden in Europa <b>Fertigprodukte</b> wie Schokolade, Reifen oder Kleidung hergestellt – und mit viel Gewinn verkauft. Diese Waren aus Übersee nannte man damals <b>Kolonialwaren</b>.</p>
   <p>Dieses Muster gibt es bis heute: Viele afrikanische Länder verkaufen vor allem Rohstoffe. Ghana exportiert zum Beispiel <b>Gold</b> und <b>Kakao</b>. <b>Côte d’Ivoire und Ghana</b> erzeugen zusammen etwa die <b>Hälfte</b> des Kakaos der Welt. Mehr als ein Drittel der Kakaobohnen wird aber in <b>Europa</b> verarbeitet.</p>
   <p>Das meiste Geld verdienen deshalb die Firmen, die Schokolade herstellen und verkaufen. Viele Kakaobauern sind arm, obwohl sie hart arbeiten. Ghana versucht, mehr Kakao selbst zu verarbeiten, damit mehr Geld im Land bleibt.</p>`,
   result: `<ul><li>Die Kolonien lieferten <b>Rohstoffe</b>, in Europa wurden daraus <b>Fertigprodukte</b> hergestellt.</li><li>Côte d’Ivoire und Ghana erzeugen etwa die <b>Hälfte</b> des Kakaos der Welt.</li><li>Der Gewinn entsteht vor allem bei der <b>Verarbeitung</b> und im <b>Verkauf</b>, nicht beim Anbau.</li></ul>`,
   figs: [barsFig('Anteil an der Kakaoernte der Welt (2024/25)', [['Côte d’Ivoire', 36, '#c98a4b'], ['Ghana', 13, '#e4736a'], ['Ecuador', 12, '#7cc6cf'], ['andere Länder', 39, '#b9b2a2']], '%', 'Quellen: Internationale Kakaoorganisation (ICCO); Schweizer Plattform für Nachhaltigen Kakao. Werte gerundet.', 40),
     tabsFig([
       { t: 'Kakao', src: 'img/kakao.jpg', cr: 'ki', alt: 'Kakaobohnen trocknen auf Holzgestellen in der Sonne', h: 'Kakao', x: 'Die Bohnen werden geerntet, gegoren und in der Sonne getrocknet. Dann gehen sie per Schiff vor allem nach Europa.' },
       { t: 'Gold', src: 'img/gold.jpg', cr: 'ki', alt: 'Goldnuggets und Goldstaub auf einer Hand', h: 'Gold', x: 'Gold gab der Goldküste ihren Namen. Es ist bis heute Ghanas wichtigstes Exportgut.' }
     ], 'Rohstoffe aus Ghana. Tippe auf die Namen.')],
   tasks: [
    { type: 'sort', q: 'Rohstoff oder Fertigprodukt?', cats: ['Rohstoff', 'Fertigprodukt'], items: [['Kakaobohnen', 0], ['Gold', 0], ['Baumwolle', 0], ['Schokolade', 1], ['T-Shirt', 1], ['Goldkette', 1]] },
    { type: 'order', q: 'Der Weg der Kakaobohne: Bringe die Schritte in die richtige Reihenfolge.', items: ['Kakaofrüchte werden in Ghana geerntet.', 'Die Bohnen werden in der Sonne getrocknet.', 'Ein Schiff bringt die Bohnen nach Europa.', 'In einer Fabrik wird Schokolade hergestellt.', 'Die Schokolade wird im Supermarkt verkauft.'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Côte d’Ivoire und Ghana erzeugen zusammen etwa die Hälfte des Kakaos der Welt.', true], ['Die Kakaobauern verdienen das meiste Geld an der Schokolade.', false], ['Schon in der Kolonialzeit lieferten die Kolonien vor allem Rohstoffe.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum viel Geld in Europa bleibt. Ergänze den Text.', text: 'Afrikanische Länder verkaufen oft {{Rohstoffe}} wie Kakao. In Europa werden daraus {{Fertigprodukte}} wie Schokolade hergestellt. Dabei entsteht der größte {{Gewinn}}.' }
   ] },

 { id: 'bonus1', short: 'Bonus: Fairtrade', title: 'Bonus: Schokolade mit Siegel', sub: 'Was ändert Fairtrade?', bonus: 1, tag: 'Bonus',
   album: ['img/fairtrade.jpg', 'Faire Schokolade im Supermarkt'],
   auftrag: 'Zum Abschied schenkt Ama dir eine Tafel Schokolade mit einem Siegel. „Kauf so eine“, sagt sie. „Dann bekommt mein Onkel mehr für seinen Kakao.“ Finde heraus, was hinter dem Siegel steckt.',
   notiz: `<p>Das <b>Fairtrade-Siegel</b> zeigt: Bei diesem Produkt gelten Regeln für einen gerechteren Handel.</p>
   <ul><li><b>Mindestpreis:</b> Die Bauern bekommen mindestens einen festen Preis, auch wenn der Preis auf dem Weltmarkt fällt.</li>
   <li><b>Prämie:</b> Zusätzlich gibt es Geld für die Gemeinschaft. Die Bauern entscheiden gemeinsam, ob sie davon z. B. Schulen, Brunnen oder Schulungen bezahlen.</li>
   <li><b>Regeln:</b> Ausbeuterische Kinderarbeit ist verboten. Es gibt Regeln zum Schutz der Umwelt.</li></ul>
   <p>In Côte d’Ivoire bekommen Fairtrade-Kooperativen zurzeit etwa <b>600 Euro mehr pro Tonne Kakao</b> als andere (Stand 2026). Faire Schokolade ist im Laden deshalb oft etwas teurer.</p>`,
   figs: [picFig('img/fairtrade.jpg', 'Gemalte Tafeln Schokolade im Supermarktregal, eine mit einem runden Siegel mit Kakaofrucht und Händen', 'Ein Siegel auf der Verpackung zeigt fairen Handel.', 'ki'),
     cardFig('Fairtrade auf einen Blick', [['Mindestpreis', 'fester Preis als Sicherheit'], ['Prämie', 'Geld für Schulen, Brunnen, Schulungen'], ['Regeln', 'keine ausbeuterische Kinderarbeit, Umweltschutz']])],
   tasks: [
    { type: 'multi', q: 'Was regelt Fairtrade? Tippe alle richtigen an.', o: [['einen Mindestpreis für die Bauern', 1], ['eine Prämie für Gemeinschaftsprojekte', 1], ['ein Verbot ausbeuterischer Kinderarbeit', 1], ['dass Schokolade billiger wird', 0], ['dass nur Europäer Kakao anbauen dürfen', 0]] },
    { type: 'mc', q: 'Wofür nutzen Bauerngruppen die Fairtrade-Prämie zum Beispiel?', o: ['für den Bau einer Schule oder eines Brunnens', 'für Werbung in Europa', 'für neue Grenzen', 'für den Bau von Burgen'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Faire Schokolade ist oft etwas teurer.', true], ['Mit dem Mindestpreis sind die Bauern besser vor fallenden Preisen geschützt.', true], ['Auch Kinder in Deutschland können mit ihrem Einkauf etwas bewirken.', true]] }
   ] },

 { id: 'final', short: 'Zeitreise-Pass', title: 'Die Prüfung zum Zeitreise-Pass', sub: 'Zeig, was du gelernt hast', final: 1, tag: 'Prüfung',
   auftrag: 'Eure Zeitreise ist zu Ende. Ama hat dir einen Zeitreise-Pass vorbereitet. Beantworte die Fragen – dann bekommst du deinen Pass!',
   figs: [kolonienFig],
   tasks: [
    { type: 'match', q: 'Was passt zusammen?', rows: [['Kolonie', 'von einem fremden Staat beherrscht'], ['Dreieckshandel', 'Europa – Afrika – Amerika'], ['Berliner Konferenz', '1884/85'], ['Ewe', 'Volk in Ghana und Togo'], ['Amtssprache in Ghana', 'Englisch'], ['Fairtrade', 'Mindestpreis und Prämie']], opts: ['1884/85', 'Englisch', 'Europa – Afrika – Amerika', 'Mindestpreis und Prämie', 'Volk in Ghana und Togo', 'von einem fremden Staat beherrscht'] },
    { type: 'mc', q: 'Welche beiden Länder waren um 1914 nicht Kolonie?', o: ['Äthiopien und Liberia', 'Ghana und Togo', 'Kenia und Nigeria', 'Angola und Namibia'], a: 0 },
    { type: 'order', q: 'Bringe die Ereignisse in die richtige Reihenfolge.', items: ['transatlantischer Sklavenhandel', 'Berliner Konferenz', 'Ghana wird unabhängig', '„Jahr Afrikas“'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Viele Grenzen in Afrika wurden ohne Rücksicht auf die Völker gezogen.', true], ['In ehemals französischen Kolonien ist oft Französisch Amtssprache.', true], ['Ghana verkauft heute vor allem Fertigprodukte wie Schokolade.', false], ['Auch Deutschland hatte Kolonien in Afrika.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre eine Folge der Kolonialzeit. Ergänze den Text.', text: 'Bis heute verkaufen viele afrikanische Länder vor allem {{Rohstoffe}}. Die Grenzen stammen oft aus der {{Kolonialzeit}}.' }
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
const STAMP = (big) => `<svg class="stamp ${big ? 'big' : ''}" viewBox="0 0 120 120" aria-label="Im Pass"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="2"/><path id="stp" d="M11,60 a49 49 0 0 1 98 0" fill="none"/><text font-family="Fredoka,Nunito" font-weight="600" font-size="15" fill="currentColor" letter-spacing="1.5"><textPath href="#stp" startOffset="50%" text-anchor="middle">IM PASS</textPath></text><path d="M36,66 l16,16 l32,-32" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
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
  if (!s.result && !s.final) { box.className = 'result'; box.innerHTML = done(s) ? `<div class="rtext"><h3>Geschafft!</h3><p>Du hast diese Bonusstation geschafft.</p></div>${albumPic(s)}${STAMP(true)}` : ''; return; }
  if (!done(s)) { box.className = 'result locked'; box.innerHTML = `<div><b>Das hast du herausgefunden</b><span>Löse alle Aufgaben dieser Station – dann erscheint hier dein Ergebnis mit Amas Stempel.</span></div>`; return; }
  if (s.final) {
    const miss = ST.filter(x => !x.final && !x.bonus && !done(x)).map(x => NUM(x));
    if (miss.length) { box.className = 'result locked'; box.innerHTML = `<div><b>Fast geschafft!</b><span>Du hast die Prüfung bestanden. Für deinen Zeitreise-Pass fehlen dir noch die Stempel von Station ${miss.join(', ')}.</span></div>`; return; }
    box.className = 'result open'; window.lwFertig&&lwFertig(); box.innerHTML = `<div class="finwrap">${diplomHTML()}</div>`; bindDiplom(); return;
  }
  box.className = 'result open'; box.innerHTML = `<div class="rtext"><h3>Das hast du herausgefunden</h3>${s.result}</div>${albumPic(s)}${STAMP(true)}`;
}
const albumPic = s => s.album ? `<figure class="apic"><img src="${s.album[0]}" alt="${s.album[1]}" onerror="this.parentNode.classList.add('noimg')"><figcaption>${s.album[1]}</figcaption></figure>` : '';
function diplomHTML() {
  let name = store.get('name', '');
  const d = new Date(), dat = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  const pics = ST.filter(s => s.album && done(s));
  return `<div class="belohn"><img src="img/belohnung.jpg" alt="Gemalte Szene: Ama winkt am Strand bei Sonnenuntergang" onerror="this.parentNode.classList.add('noimg')"><div class="bl"><span>Geschafft!</span><small>Du bist mit Ama durch die Geschichte Afrikas gereist.</small></div></div><div class="diplom album"><div class="dframe"><p class="dsmall">Klasse 7 · Geografie</p><h3>Zeitreise-Pass</h3>
  <input id="dname" class="dname" placeholder="Schreibe hier deinen Namen" value="${String(name).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}" aria-label="Dein Name">
  <p>ist mit Ama aus Accra durch die <b>Geschichte des Kolonialismus in Afrika</b> gereist und hat alle Prüfungen bestanden.</p>
  <div class="agrid">${pics.map(s => `<figure><img src="${s.album[0]}" alt="${s.album[1]}" onerror="this.style.visibility='hidden'"><figcaption><b>${NUM(s)}</b> ${s.album[1]}</figcaption></figure>`).join('')}</div>
  <p class="dsmall">${totalStars()} von ${ST.length * 3} Sternen · ${dat}</p></div>
  <div class="acts"><button class="btn" id="dprint">Pass drucken</button></div></div>`;
}
function bindDiplom() {
  const n = $('#dname'); if (n) n.oninput = () => store.set('name', n.value);
  const p = $('#dprint'); if (p) p.onclick = () => { try { window.print(); } catch (e) { } };
}
function startView() {
  $('#hero').hidden = false;
  const next = ST.findIndex(s => !done(s) && !s.bonus);
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Eine Zeitreise mit Ama</h2><p><b>Ama</b> ist 13 und wohnt in <b>Accra</b>, der Hauptstadt Ghanas. Sie nimmt dich mit auf eine Zeitreise: zu den Burgen des Sklavenhandels, nach Berlin ins Jahr 1884, an die Grenze zu Togo und auf die Kakaofarm ihres Onkels. Du erfährst, was Kolonialismus ist und welche Folgen er bis heute hat. Für jede geschaffte Station gibt es Amas <b>Stempel</b> – und am Ende deinen <b>Zeitreise-Pass</b>.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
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
