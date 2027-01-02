{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('saf_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('saf_' + k, JSON.stringify(v)); } catch (e) {} }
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

/* ================= Fotografin Jule ================= */
function juleFig(txt) { return root => { root.innerHTML = `<div class="kidcard"><span class="kid big"><b>J</b><img src="img/jule.jpg" alt="" onerror="this.remove()"></span><div><b>Tierfotografin Jule</b><span>deine Reisebegleiterin</span><p>${txt}</p></div></div>`; return ''; }; }

/* ================= Afrika-Karte mit allen Parks ================= */
// [Ort, Name, Land, Station, Versatz des Schildes dx, dy]
const PARKS = [
  ['serengeti', 'Serengeti', 'Tansania', 'st2', -150, -95],
  ['kruger', 'Kruger', 'Südafrika', 'st3', 110, 30],
  ['etosha', 'Etosha', 'Namibia', 'st4', -150, -30],
  ['gorilla', 'Bwindi und Virunga', 'Uganda, Ruanda, DR Kongo', 'st5', -190, -30],
  ['okavango', 'Okavango-Delta', 'Botswana', 'st6', -10, 120],
  ['kili', 'Kilimandscharo', 'Tansania', 'st7', 68, 110],
  ['mara', 'Masai Mara', 'Kenia', 'st8', 40, -120],
  ['tsavo', 'Tsavo', 'Kenia', 'st9', 100, -34]
];
function afrikaSVG(cur) {
  const M = window.AMAP, D = id => typeof done === 'function' && ST.find(s => s.id === id) && done(ST.find(s => s.id === id));
  const items = PARKS.map(([k, n, land, sid, dx, dy]) => {
    const [x, y] = M.pl[k], lx = x + dx, ly = y + dy, nr = ST.findIndex(s => s.id === sid) + 1, ok = D(sid), on = cur === sid;
    const w = Math.max(n.length, 6) * 10.5 + 52;
    return `<g class="park ${on ? 'on' : ''}"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="#2a2118" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="#c0392b" stroke="#fff" stroke-width="2"/>
      <a href="#${sid}"><rect x="${lx - w / 2}" y="${ly - 20}" width="${w}" height="40" rx="20" fill="${ok ? '#1f8a4c' : on ? '#d9822b' : '#fff'}" stroke="#2a2118" stroke-width="2.5"/>
      <circle cx="${lx - w / 2 + 20}" cy="${ly}" r="14" fill="${ok || on ? '#fff' : '#2a2118'}"/><text x="${lx - w / 2 + 20}" y="${ly + 6}" text-anchor="middle" class="mn" style="fill:${ok || on ? '#2a2118' : '#fff'}">${nr}</text>
      <text x="${lx - w / 2 + 40}" y="${ly + 6}" class="mn" style="fill:${ok || on ? '#fff' : '#2a2118'}">${n}</text></a></g>`;
  }).join('');
  return `<svg viewBox="40 150 820 990" class="amap" role="img" aria-label="Afrika-Karte mit den Nationalparks der Safari"><style>.mn{font-family:Nunito,sans-serif;font-weight:800;font-size:17px}.ml{font-family:Nunito,sans-serif;font-weight:800;font-size:15px;fill:#2a2118;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}</style>
  <rect x="0" y="0" width="${M.w}" height="${M.h}" fill="#a9d3ea"/>
  ${M.c.map(c => `<path d="${c.d}" fill="${c.h ? '#e9c77b' : '#efe6d2'}" stroke="#b9a887" stroke-width=".8"/>`).join('')}
  <path d="${M.lk}" fill="#a9d3ea" stroke="#6fa8c9" stroke-width=".8"/>
  <path d="${M.riv}" fill="none" stroke="#2f7fd8" stroke-width="1.3"/>
  <line x1="0" x2="${M.w}" y1="${M.eq}" y2="${M.eq}" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="8 6"/><text x="52" y="${M.eq - 6}" class="ml" style="fill:#c0392b">Äquator</text>
  ${items}</svg>`;
}
function afrikaFig(cur, txt) { return root => { root.innerHTML = `<div class="svgw amapw">${afrikaSVG(cur)}</div><div class="legende"><span><i style="background:#e9c77b"></i>Länder mit Nationalparks unserer Reise</span><span><i style="background:#c0392b;border-radius:50%"></i>Lage des Parks</span></div>`; return txt || 'Tippe auf ein Schild, um zur Station zu springen.'; }; }

/* ================= Größenvergleich ================= */
function groesseFig(root) {
  const D = [['Nationalpark Hainich (Thüringen)', 75, '#3f7d3a'], ['Thüringen (ganzes Bundesland)', 16200, '#8a6d4a'], ['Serengeti (Tansania)', 14760, '#d9822b'], ['Kruger (Südafrika)', 19600, '#d9822b'], ['Etosha (Namibia)', 22270, '#d9822b']];
  const max = 22270, W = 520;
  root.innerHTML = `<div class="svgw"><svg viewBox="0 0 900 ${70 + D.length * 70}" role="img" aria-label="Größenvergleich von Nationalparks mit Thüringen"><rect width="900" height="${70 + D.length * 70}" fill="#fff"/>
  <text x="24" y="36" font-family="Fredoka,Nunito" font-weight="600" font-size="22" fill="#2a2118">Wie groß sind die Nationalparks?</text>
  ${D.map(([n, v, c], i) => { const y = 62 + i * 70, w = Math.max(4, v / max * W); return `<text x="24" y="${y + 18}" font-family="Nunito" font-weight="800" font-size="17" fill="#2a2118">${n}</text><rect x="24" y="${y + 28}" width="${w}" height="26" rx="6" fill="${c}"/><text x="${34 + w}" y="${y + 48}" font-family="Nunito" font-weight="800" font-size="17" fill="#2a2118">${v.toLocaleString('de-DE')} km²</text>`; }).join('')}
  </svg></div>`;
  return 'Gerundete Werte. Der Hainich ist so klein, dass sein Balken kaum zu sehen ist.';
}

/* ================= Große Tierwanderung (Ostafrika-Karte) ================= */
const WANDER = [
  ['ndutu', 'Dezember bis März: im Süden', 'Nach den Regenfällen wächst im Süden der Serengeti frisches, kurzes Gras. Hier bringen die Gnus in wenigen Wochen Hunderttausende Kälber zur Welt.'],
  ['grumeti', 'Mai bis Juli: nach Westen', 'Im Süden wird es trocken. Die Herden ziehen nach Westen und Norden. Am Grumeti-Fluss lauern die ersten Krokodile.'],
  ['mara', 'August bis Oktober: im Norden', 'In der Trockenzeit gibt es nur im Norden genug Wasser und Gras. Die Tiere durchqueren den Mara-Fluss bis nach Kenia, in die Masai Mara.'],
  ['lobo', 'November: zurück nach Süden', 'Mit den ersten Regenfällen ziehen die Herden im Osten wieder nach Süden. Der Kreis beginnt von vorn.']
];
function wanderFig(root) {
  const M = window.EMAP, P = k => M.pl[k];
  const pts = WANDER.map(w => P(w[0]));
  const arc = (a, b, bend) => { const mx = (a[0] + b[0]) / 2 + bend[0], my = (a[1] + b[1]) / 2 + bend[1]; return `<path d="M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}" fill="none" stroke="#7b4a1a" stroke-width="5" stroke-linecap="round" marker-end="url(#ah)" opacity=".85"/>`; };
  const shrink = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [[a[0] + dx / l * r, a[1] + dy / l * r], [b[0] - dx / l * r, b[1] - dy / l * r]]; };
  const segs = [[0, 1, [-60, 10]], [1, 2, [-40, -10]], [2, 3, [50, -10]], [3, 0, [60, 10]]].map(([i, j, bd]) => { const [a, b] = shrink(pts[i], pts[j], 26); return arc(a, b, bd); }).join('');
  root.innerHTML = `<div class="svgw emapw"><svg viewBox="60 150 760 640" role="img" aria-label="Karte der großen Tierwanderung in der Serengeti und der Masai Mara"><defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#7b4a1a"/></marker></defs>
  <style>.ml{font-family:Nunito,sans-serif;font-weight:800;font-size:19px;fill:#2a2118;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}.wz{cursor:pointer}.wz circle{transition:r .2s}.wz.sel circle{fill:#d9822b}</style>
  <rect width="${M.w}" height="${M.h}" fill="#efe6d2"/>
  ${M.c.map(c => `<path d="${c.d}" fill="${c.h ? '#f3e3b5' : '#efe6d2'}" stroke="#8a6d4a" stroke-width="2" stroke-dasharray="${c.h ? '0' : '0'}"/>`).join('')}
  <path d="${M.lk}" fill="#a9d3ea" stroke="#6fa8c9" stroke-width="1.5"/>
  <text x="170" y="430" class="ml" style="fill:#2f6f9f">Viktoriasee</text>
  <text x="560" y="250" class="ml" style="font-size:24px;fill:#8a6d4a">KENIA</text><text x="560" y="760" class="ml" style="font-size:24px;fill:#8a6d4a">TANSANIA</text>
  <circle cx="${P('kili')[0]}" cy="${P('kili')[1]}" r="7" fill="#fff" stroke="#2a2118" stroke-width="3"/><text x="${P('kili')[0]}" y="${P('kili')[1] - 14}" text-anchor="middle" class="ml">Kilimandscharo</text>
  <circle cx="${P('nairobi')[0]}" cy="${P('nairobi')[1]}" r="6" fill="#2a2118"/><text x="${P('nairobi')[0] + 12}" y="${P('nairobi')[1] + 6}" class="ml">Nairobi</text>
  <circle cx="${P('arusha')[0]}" cy="${P('arusha')[1]}" r="6" fill="#2a2118"/><text x="${P('arusha')[0] - 12}" y="${P('arusha')[1] + 6}" text-anchor="end" class="ml">Arusha</text>
  <text x="${P('mara')[0] - 34}" y="${P('mara')[1] + 8}" class="ml" text-anchor="end">Masai Mara</text><text x="${P('seronera')[0] + 150}" y="${P('seronera')[1] + 10}" class="ml">Serengeti</text>
  ${segs}
  ${pts.map(([x, y], i) => `<g class="wz hit" data-part="w${i}"><circle cx="${x}" cy="${y}" r="22" fill="#2a2118" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="22" fill="#fff">${i + 1}</text></g>`).join('')}
  </svg></div>`;
  const INFO = {}; WANDER.forEach((w, i) => INFO['w' + i] = [w[1], w[2]]);
  infoBox(root, INFO, 'Tippe auf die Zahlen 1 bis 4 und verfolge die Wanderung durch das Jahr.');
  return 'Die Lage der Herden ist ungefähr eingezeichnet – jedes Jahr ist es etwas anders, je nachdem, wo es regnet.';
}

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

/* ================= Höhenstufen am Kilimandscharo ================= */
const HOEHE = [
  ['gipfel', 'über 5 000 m: Gipfel', 'Eis, Schnee und Fels. Nachts friert es fast immer. Die letzten Gletscher schmelzen.'],
  ['wueste', 'ca. 4 000 bis 5 000 m: Hochgebirgswüste', 'Kaum Pflanzen, nur Flechten und Moose. Tagsüber heiß, nachts eiskalt – fast wie in einer Wüste.'],
  ['heide', 'ca. 2 800 bis 4 000 m: Heide und Moorland', 'Baumheide, Gräser und seltsame Riesenpflanzen wie die Riesensenezien.'],
  ['regen', 'ca. 1 800 bis 2 800 m: Bergregenwald', 'Hier regnet es am meisten. Dichter Wald mit Farnen, Moosen und Affen.'],
  ['kultur', 'unter 1 800 m: Savanne und Ackerland', 'Am Fuß des Berges leben viele Menschen. Sie bauen Bananen, Kaffee und Mais an.']
];
function hoeheFig(root) {
  root.innerHTML = `<div class="hoehe">${HOEHE.map(([k, n], i) => `<button class="hz hit" data-part="${k}" style="--c:${['#f2f4f7', '#b8a58c', '#9fae6a', '#3f7d3a', '#d9b45a'][i]};--t:${i < 2 ? '#2a2118' : '#fff'}"><b>${n.split(': ')[1]}</b><span>${n.split(':')[0]}</span></button>`).join('')}</div>`;
  const INFO = {}; HOEHE.forEach(h => INFO[h[0]] = [h[1], h[2]]);
  infoBox(root, INFO, 'Tippe auf eine Stufe und lies, wie es dort aussieht. Die Höhenangaben sind ungefähre Werte.');
  return '';
}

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

/* ================= Stationen ================= */
const BX = {"st4": "<div class=\"bx rekord\"><b>Rekord</b>Die Etosha-Pfanne ist rund 4 800 km² groß – fast doppelt so groß wie das Saarland.</div>", "st5": "<div class=\"bx besser\"><b>Besserwisser</b>Gorillas sind nach Schimpansen und Bonobos unsere nächsten Verwandten im Tierreich. Wie wir können sie Gefühle zeigen, lachen und mit Werkzeugen umgehen.</div>"};
const ST = [
 { id: 'st1', short: 'Was ist ein Nationalpark?', title: 'Was ist ein Nationalpark?', sub: 'Schutzgebiete für die Natur', tag: 'Reisestart',
   album: ['img/foto/jule.jpg', 'Jule auf Safari'],
   auftrag: 'Jule bereitet ihre Safari vor. Finde heraus, was ein Nationalpark ist, welche Regeln dort gelten und wo die Parks unserer Reise liegen.',
   notiz: `<p>„Ich bin Jule, Tierfotografin“, stellt sich deine Begleiterin vor. „Für ein Buch soll ich die schönsten Tiere Afrikas fotografieren. Kommst du mit? Unsere Reise führt durch acht berühmte Schutzgebiete.“</p>
   <p>Ein <b>Nationalpark</b> ist ein großes Gebiet, in dem die <b>Natur geschützt</b> wird. Tiere und Pflanzen sollen sich dort möglichst ungestört entwickeln. Menschen dürfen den Park besuchen, um die Natur zu erleben, aber sie müssen sich an <b>Regeln</b> halten: auf den Wegen bleiben, keine Tiere füttern, nichts mitnehmen und keinen Müll zurücklassen. <b>Ranger</b> passen auf die Tiere auf, kontrollieren die Regeln und erklären Besuchern den Park.</p>
   <p>Nationalparks gibt es auf der ganzen Welt – auch bei uns. Der einzige Nationalpark in Thüringen ist der <b>Hainich</b> mit seinen alten Buchenwäldern. Teile davon gehören seit 2011 zum <b>UNESCO-Weltnaturerbe</b>. Viele afrikanische Parks sind riesig: Der Kruger-Nationalpark in Südafrika ist sogar <b>größer als ganz Thüringen</b>.</p>`,
   result: `<ul><li>Ein <b>Nationalpark</b> ist ein großes Schutzgebiet, in dem sich die Natur ungestört entwickeln soll.</li><li>Besucher müssen sich an Regeln halten. <b>Ranger</b> schützen die Tiere und kontrollieren die Regeln.</li><li>Viele Nationalparks in Afrika sind riesig – einige sind größer als Thüringen.</li></ul>`,
   figs: [juleFig('Hallo, ich bin Jule! Ich fotografiere Tiere in ganz Afrika. Für jede Station, die du schaffst, bekommst du ein Foto für dein Safari-Album.'), afrikaFig('st1', 'Unsere Reiseroute. Tippe auf ein Schild, um später direkt zur Station zu springen.'), groesseFig],
   tasks: [
    { type: 'mc', q: 'Was ist ein Nationalpark?', o: ['ein großes Gebiet, in dem die Natur geschützt wird', 'ein großer Zoo mit Gehegen', 'ein Freizeitpark mit Tieren', 'ein Wald, in dem viel Holz gefällt wird'], a: 0 },
    { type: 'sort', q: 'Was ist im Nationalpark erlaubt, was ist verboten? Sortiere.', cats: ['erlaubt', 'verboten'], items: [['Tiere beobachten und fotografieren', 0], ['auf den Wegen wandern', 0], ['mit einem Ranger auf Safari fahren', 0], ['Tiere füttern', 1], ['Pflanzen ausreißen und mitnehmen', 1], ['Müll liegen lassen', 1], ['Tiere jagen', 1]] },
    { type: 'match', q: 'In welchem Land liegt der Park? Die Karte hilft dir.', rows: [['Serengeti', 'Tansania'], ['Kruger-Nationalpark', 'Südafrika'], ['Etosha', 'Namibia'], ['Okavango-Delta', 'Botswana']], opts: ['Botswana', 'Namibia', 'Südafrika', 'Tansania'] },
    { type: 'tf', q: 'Richtig oder falsch? Schau dir auch den Größenvergleich an.', items: [['Der Kruger-Nationalpark ist größer als Thüringen.', true], ['In Thüringen gibt es keinen Nationalpark.', false], ['Ranger passen auf die Tiere im Park auf.', true], ['Der Hainich ist größer als die Serengeti.', false]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, was ein Nationalpark ist. Ergänze den Text.', text: 'Ein Nationalpark ist ein großes Gebiet, in dem die {{Natur}} geschützt wird. Besucher müssen sich an {{Regeln}} halten. {{Ranger|Ranger*innen|Rangerinnen}} passen auf die Tiere auf. Der einzige Nationalpark in Thüringen heißt {{Hainich}}.' }
   ] },

 { id: 'st2', short: 'Serengeti', title: 'Die große Tierwanderung', sub: 'Serengeti, Tansania', tag: 'Serengeti',
   album: ['img/foto/gnus.jpg', 'Gnus überqueren den Mara-Fluss'],
   auftrag: 'Jule will das berühmteste Schauspiel Afrikas fotografieren: die große Tierwanderung. Finde heraus, warum die Tiere wandern und wo sie im Lauf des Jahres sind.',
   notiz: `<p>„Hörst du das Donnern?“, flüstert Jule. Vor euch ziehen unzählige <b>Gnus</b>, dazu <b>Zebras</b> und <b>Gazellen</b>, über die Ebene. Der Name Serengeti kommt aus der Sprache der Massai und bedeutet <b>„endlose Ebene“</b>. Der Nationalpark ist mit knapp 15 000 km² fast so groß wie Thüringen.</p>
   <p>Die Tiere wandern das ganze Jahr in einem großen <b>Kreis</b> zwischen der Serengeti in <b>Tansania</b> und der <b>Masai Mara</b> in <b>Kenia</b>. Sie folgen dem <b>Regen</b>, denn nur wo es geregnet hat, wächst frisches Gras. In der Trockenzeit finden sie nur im Norden genug Wasser und Futter. Unterwegs müssen sie gefährliche Flüsse durchqueren, in denen <b>Krokodile</b> lauern, und an Land jagen <b>Löwen</b> und <b>Hyänen</b>.</p>
   <p>„Wie viele Gnus es sind, wissen nicht einmal die Forscher genau“, erzählt Jule. „Lange hieß es, über eine Million. Eine neue Zählung mit Satellitenbildern kam 2025 aber nur auf etwa 600 000.“</p>`,
   result: `<ul><li>Gnus, Zebras und Gazellen wandern in einem <b>Kreis</b> zwischen der Serengeti (Tansania) und der Masai Mara (Kenia).</li><li>Sie folgen dem <b>Regen</b>, weil dort frisches Gras wächst.</li><li>Im Süden kommen die Kälber zur Welt, in der Trockenzeit ziehen die Herden in den Norden.</li></ul>`,
   figs: [picFig('img/gnuwanderung.jpg', 'Eine Herde Gnus springt durch einen braunen Fluss, am Ufer liegt ein Krokodil', 'Am Mara-Fluss: Die Gnus müssen durch das Wasser.', 'ki'), wanderFig],
   tasks: [
    { type: 'mc', q: 'Warum wandern die Gnus?', o: ['Sie folgen dem Regen, weil dort frisches Gras wächst.', 'Sie fliehen vor den Touristen.', 'Sie suchen kühlere Gebiete im Gebirge.', 'Sie wandern zum Meer, um zu trinken.'], a: 0 },
    { type: 'order', q: 'Bringe die Tierwanderung in die richtige Reihenfolge. Beginne im Dezember.', items: ['Im Süden der Serengeti werden die Kälber geboren.', 'Die Herden ziehen nach Westen.', 'Die Tiere durchqueren den Mara-Fluss nach Norden.', 'In der Masai Mara in Kenia finden sie in der Trockenzeit Futter.', 'Mit dem Regen ziehen sie zurück nach Süden.'] },
    { type: 'match', q: 'Wo sind die Herden ungefähr? Die Karte hilft dir.', rows: [['Dezember bis März', 'im Süden der Serengeti'], ['August bis Oktober', 'im Norden, in der Masai Mara'], ['November', 'auf dem Weg zurück nach Süden']], opts: ['auf dem Weg zurück nach Süden', 'im Norden, in der Masai Mara', 'im Süden der Serengeti'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Serengeti bedeutet „endlose Ebene“.', true], ['Die Wanderung führt durch Tansania und Kenia.', true], ['An den Flüssen lauern Krokodile.', true], ['Die Gnus bleiben das ganze Jahr an derselben Stelle.', false]] },
    { type: 'gap', lv: 'p', q: 'Erkläre die große Tierwanderung. Ergänze den Text.', text: 'Gnus, Zebras und Gazellen wandern in einem großen {{Kreis}} zwischen Tansania und {{Kenia}}. Sie folgen dem {{Regen}}, denn nur dort wächst frisches {{Gras}}.' }
   ] },

 { id: 'st3', short: 'Kruger', title: 'Die Big Five und die Wilderer', sub: 'Kruger-Nationalpark, Südafrika', tag: 'Kruger',
   album: ['img/nashorn.jpg', 'Nashörner im Kruger-Park'],
   auftrag: 'Jule möchte die „Big Five“ fotografieren. Lerne die fünf Tiere kennen und finde heraus, warum Nashörner besonders geschützt werden müssen.',
   notiz: `<p>Der <b>Kruger-Nationalpark</b> im Nordosten Südafrikas ist eines der ältesten Schutzgebiete Afrikas – er wurde schon 1898 gegründet. Hier leben die berühmten <b>Big Five</b>: <b>Löwe, Leopard, Elefant, Büffel und Nashorn</b>. Der Name stammt von Großwildjägern. Für sie waren diese fünf Tiere am gefährlichsten zu jagen. Heute „jagen“ Besucher sie nur noch mit der Kamera.</p>
   <p>Die größte Gefahr für die Nashörner sind <b>Wilderer</b>. Sie töten die Tiere illegal wegen ihres <b>Horns</b>. Das Horn besteht aus <b>Keratin</b> – genau wie deine Fingernägel. Trotzdem wird es in manchen Ländern Asiens teuer als angebliche Medizin oder als Schmuck verkauft.</p>
   <p>2025 wurden in ganz Südafrika <b>352 Nashörner</b> gewildert, 16 Prozent weniger als im Jahr davor. Im Kruger-Park aber hat sich die Zahl <b>fast verdoppelt</b>: von 88 auf 175. Ranger kämpfen dagegen: Sie gehen auf <b>Patrouille</b>, setzen <b>Spürhunde</b>, <b>Drohnen</b> und Kameras ein. Manchmal sägen Tierärzte den Nashörnern sogar das Horn ab. Das tut nicht weh und wächst nach – aber für Wilderer ist das Tier dann wertlos.</p>`,
   result: `<ul><li>Die <b>Big Five</b> sind Löwe, Leopard, Elefant, Büffel und Nashorn.</li><li><b>Wilderer</b> töten Nashörner wegen ihres Horns, obwohl es nur aus Keratin besteht.</li><li>Ranger schützen die Tiere mit Patrouillen, Spürhunden und Drohnen. Im Kruger-Park wurden 2025 trotzdem fast doppelt so viele Nashörner gewildert wie 2024.</li></ul>`,
   figs: [tabsFig([
     { t: 'Löwe', src: 'img/loewe.jpg', cr: 'ki', alt: 'Ein Löwe liegt im Gras der Savanne', h: 'Löwe', x: 'Lebt als einzige Großkatze in Gruppen, den Rudeln. Die Weibchen jagen meist gemeinsam.' },
     { t: 'Leopard', src: 'img/leopard.jpg', cr: 'ki', alt: 'Ein Leopard liegt auf einem Ast', h: 'Leopard', x: 'Ein scheuer Einzelgänger. Er zieht seine Beute oft auf einen Baum, damit Löwen und Hyänen sie nicht stehlen.' },
     { t: 'Elefant', src: 'img/elefant.jpg', cr: 'ki', alt: 'Ein Elefant in der Savanne', h: 'Afrikanischer Elefant', x: 'Das größte Landtier der Erde. Im Kruger-Park leben besonders viele Elefanten.' },
     { t: 'Büffel', src: 'img/bueffel.jpg', cr: 'ki', alt: 'Ein Kaffernbüffel steht im Gras', h: 'Kaffernbüffel', x: 'Lebt in großen Herden. Fühlt er sich bedroht, kann er sehr gefährlich werden.' },
     { t: 'Nashorn', src: 'img/nashorn.jpg', cr: 'ki', alt: 'Ein Breitmaulnashorn und ein Spitzmaulnashorn', h: 'Nashorn', x: 'In Afrika gibt es zwei Arten: das Breitmaul- und das Spitzmaulnashorn. Beide werden wegen ihres Horns gewildert.' }
   ], 'Die Big Five: Tippe auf die Namen.'),
   barsFig('Gewilderte Nashörner', [['Südafrika 2024', 420, '#8a6d4a'], ['Südafrika 2025', 352, '#3f7d3a', '16 % weniger'], ['Kruger 2024', 88, '#e0a24a'], ['Kruger 2025', 175, '#c0392b', 'fast doppelt so viele']], 'Tiere', 'Quelle: Umweltministerium Südafrika (DFFE), Februar 2026.'),
   picFig('img/spuerhund.jpg', 'Eine Rangerin mit einem Spürhund auf Patrouille in der Savanne', 'Ranger mit Spürhund auf der Suche nach Wilderern.', 'ki')],
   tasks: [
    { type: 'multi', q: 'Welche Tiere gehören zu den Big Five? Wähle alle fünf aus.', o: [['Löwe', 1], ['Leopard', 1], ['Elefant', 1], ['Büffel', 1], ['Nashorn', 1], ['Giraffe', 0], ['Zebra', 0], ['Nilpferd', 0], ['Gnu', 0]] },
    { type: 'mc', q: 'Warum töten Wilderer Nashörner?', o: ['wegen ihres Horns, das teuer verkauft wird', 'weil Nashörner Felder zerstören', 'wegen ihres Fleisches', 'weil sie Menschen angreifen'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch? Schau dir auch das Diagramm an.', items: [['Das Horn besteht aus Keratin, wie unsere Fingernägel.', true], ['In ganz Südafrika wurden 2025 weniger Nashörner gewildert als 2024.', true], ['Im Kruger-Park ist die Wilderei 2025 zurückgegangen.', false], ['Ranger setzen Spürhunde und Drohnen gegen Wilderer ein.', true]] },
    { type: 'gap', lv: 'p', q: 'Beschreibe das Diagramm. Ergänze den Text.', text: 'In ganz Südafrika wurden 2025 {{352}} Nashörner gewildert. Das sind weniger als 2024. Im Kruger-Park dagegen hat sich die Zahl fast {{verdoppelt}}: von 88 auf {{175}}.' }
   ] },

 { id: 'st4', bx: BX['st4'], short: 'Etosha', title: 'Treffpunkt Wasserloch', sub: 'Etosha-Nationalpark, Namibia', tag: 'Etosha',
   album: ['img/foto/wasserloch.jpg', 'Am Wasserloch in Etosha'],
   auftrag: 'Jule baut ihre Kamera an einem Wasserloch auf. Finde heraus, warum sich hier in der Trockenzeit so viele Tiere treffen.',
   notiz: `<p>Mitten im Etosha-Nationalpark liegt eine riesige, flache <b>Salzpfanne</b>. Sie ist so hell, dass man sie sogar aus dem Weltall sieht. Der Name Etosha bedeutet in der Sprache der Menschen hier <b>„großer weißer Platz“</b>. Vor langer Zeit war hier ein großer See. Heute ist die Pfanne fast immer <b>trocken</b>, nur nach starkem Regen steht für kurze Zeit flaches Wasser darin.</p>
   <p>Fast der ganze Regen fällt zwischen <b>Oktober und März</b>. In der langen <b>Trockenzeit</b> trocknen Pfützen und Flüsse aus. Dann gibt es nur noch an den <b>Wasserlöchern</b> Wasser. Elefanten, Zebras, Giraffen, Oryxantilopen und Nashörner kommen zum Trinken – und die Löwen warten schon. „Hier muss ich gar nicht suchen“, lacht Jule. „Die Tiere kommen zu mir!“ An manchen Wasserlöchern sind nachts Lampen an, damit Besucher die Tiere auch im Dunkeln beobachten können.</p>`,
   result: `<ul><li>In Etosha liegt eine große, meist trockene <b>Salzpfanne</b>. Etosha bedeutet „großer weißer Platz“.</li><li>In der <b>Trockenzeit</b> gibt es nur an den <b>Wasserlöchern</b> Wasser.</li><li>Dort treffen sich viele Tiere – auch die Raubtiere, die auf Beute warten.</li></ul>`,
   figs: [picFig('img/wasserloch.jpg', 'Elefanten, Zebras und Giraffen trinken an einem Wasserloch, im Hintergrund eine weiße Salzpfanne', 'Ein Wasserloch am Rand der Etosha-Pfanne.', 'ki'), statFig([['22 270 km²', 'groß ist der Etosha-Nationalpark'], ['fast ¼', 'des Parks ist Salzpfanne'], ['Okt.–März', 'fällt fast der ganze Regen']])],
   tasks: [
    { type: 'mc', q: 'Warum treffen sich in der Trockenzeit so viele Tiere an den Wasserlöchern?', o: ['Nur dort gibt es noch Wasser.', 'Dort ist es kühler.', 'Die Ranger füttern die Tiere dort.', 'Dort gibt es keine Raubtiere.'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Etosha bedeutet „großer weißer Platz“.', true], ['Die Salzpfanne ist das ganze Jahr ein tiefer See.', false], ['Fast der ganze Regen fällt zwischen Oktober und März.', true], ['Löwen warten an den Wasserlöchern auf Beute.', true]] },
    { type: 'sort', q: 'Regenzeit oder Trockenzeit? Sortiere.', cats: ['Regenzeit (Okt.–März)', 'Trockenzeit (Apr.–Sept.)'], items: [['Das Gras wird grün.', 0], ['In der Pfanne steht flaches Wasser.', 0], ['Die Tiere verteilen sich im ganzen Park.', 0], ['Pfützen trocknen aus.', 1], ['Die Tiere drängen sich an den Wasserlöchern.', 1], ['Der Boden ist staubig und das Gras gelb.', 1]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum Wasserlöcher so wichtig sind. Ergänze den Text.', text: 'In der {{Trockenzeit}} trocknen Pfützen und Flüsse aus. Dann finden die Tiere nur noch an den {{Wasserlöchern}} Wasser. Dort warten auch die {{Löwen|Raubtiere}} auf Beute.' }
   ] },

 { id: 'st5', bx: BX['st5'], short: 'Berggorillas', title: 'Besuch bei den Berggorillas', sub: 'Bwindi und Virunga', tag: 'Bwindi',
   album: ['img/berggorillas.jpg', 'Eine Berggorilla-Familie'],
   auftrag: 'Jule darf eine Stunde lang eine Gorilla-Familie fotografieren. Finde heraus, wo Berggorillas leben und warum sie eine Erfolgsgeschichte des Naturschutzes sind.',
   notiz: `<p>Es ist feucht und kühl. Seit Stunden kämpft ihr euch mit den Rangern durch den dichten <b>Bergregenwald</b>. Plötzlich bleibt der Ranger stehen: Vor euch sitzt ein riesiger <b>Silberrücken</b>, der Anführer der Gorilla-Familie.</p>
   <p><b>Berggorillas</b> gibt es nur noch an zwei Orten der Welt: in den <b>Virunga-Vulkanen</b>, wo Ruanda, Uganda und die DR Kongo aneinandergrenzen, und im <b>Bwindi-Nationalpark</b> in Uganda. In den 1980er-Jahren lebten in den Virunga-Bergen nur noch etwa <b>250</b> Tiere. Heute sind es in beiden Gebieten zusammen <b>mehr als 1 000</b>. Das ist eine der größten Erfolgsgeschichten des Naturschutzes – trotzdem sind die Berggorillas noch immer <b>stark gefährdet</b>.</p>
   <p>Geholfen haben Ranger, Tierärzte und der <b>Tourismus</b>. Wer die Gorillas besuchen will, braucht eine teure Erlaubnis: In Ruanda kostet sie <b>1 500 US-Dollar</b>, in Uganda 800. In Ruanda gehen <b>10 Prozent</b> der Einnahmen an die Dörfer rund um den Park, zum Beispiel für Schulen und Wasserleitungen. So haben die Menschen dort einen Grund, die Gorillas zu schützen. Für Besucher gelten strenge <b>Regeln</b>: höchstens eine Stunde bleiben, Abstand halten, eine Maske tragen und nicht kommen, wenn man krank ist – denn Gorillas können sich mit unseren Krankheiten anstecken.</p>`,
   result: `<ul><li>Berggorillas leben nur in den <b>Virunga-Vulkanen</b> und im <b>Bwindi-Nationalpark</b>.</li><li>Ihre Zahl ist von etwa 250 (Virunga, 1980er-Jahre) auf heute <b>mehr als 1 000</b> gestiegen.</li><li>Das Geld der Touristen hilft beim Schutz und den Dörfern. Für Besucher gelten strenge Regeln.</li></ul>`,
   figs: [picFig('img/berggorillas.jpg', 'Eine Berggorilla-Familie mit Silberrücken und Jungtier im Bergregenwald', 'Ein Silberrücken mit seiner Familie im Bergregenwald.', 'ki'), statFig([['ca. 250', 'Berggorillas in den Virunga-Bergen in den 1980er-Jahren'], ['über 1 000', 'Berggorillas heute (Virunga und Bwindi zusammen)'], ['10 %', 'der Einnahmen gehen in Ruanda an die Dörfer am Park']], 'Quellen: Max-Planck-Institut für evolutionäre Anthropologie, IUCN (2026), Rwanda Development Board.')],
   tasks: [
    { type: 'mc', q: 'Wo leben Berggorillas?', o: ['nur in den Virunga-Vulkanen und im Bwindi-Nationalpark', 'in ganz Afrika', 'in der Serengeti', 'in den Wüsten Namibias'], a: 0 },
    { type: 'sort', q: 'Wie verhältst du dich beim Gorilla-Besuch richtig? Sortiere.', cats: ['richtig', 'falsch'], items: [['Abstand halten', 0], ['eine Maske tragen', 0], ['leise sein', 0], ['zu Hause bleiben, wenn ich erkältet bin', 0], ['den Gorillas Bananen geben', 1], ['mit Blitz fotografieren', 1], ['einen ganzen Tag bei den Gorillas bleiben', 1]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Heute leben mehr Berggorillas als in den 1980er-Jahren.', true], ['Berggorillas sind nicht mehr gefährdet.', false], ['Ein Teil des Geldes der Touristen geht an die Dörfer am Park.', true], ['Gorillas können sich mit Krankheiten von Menschen anstecken.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, wie der Tourismus den Gorillas hilft. Ergänze den Text.', text: 'Besucher zahlen viel Geld für eine {{Erlaubnis}}. Davon werden Ranger und Tierärzte bezahlt. In Ruanda gehen {{10}} Prozent an die {{Dörfer}} am Park. So haben die Menschen einen Grund, die Gorillas zu {{schützen}}.' }
   ] },

 { id: 'st6', short: 'Okavango', title: 'Ein Fluss, der nie das Meer erreicht', sub: 'Okavango-Delta, Botswana', tag: 'Okavango',
   album: ['img/okavango.jpg', 'Elefanten im Okavango-Delta'],
   auftrag: 'Jule fährt mit einem Einbaum durch ein riesiges Sumpfgebiet mitten im trockenen Botswana. Finde heraus, woher das Wasser kommt.',
   notiz: `<p>Leise gleitet euer <b>Mokoro</b>, ein schmales Boot, durch Schilf und Seerosen. Neben euch planschen <b>Elefanten</b>, im Wasser tauchen <b>Flusspferde</b> auf. Dabei liegt das Okavango-Delta mitten in der trockenen <b>Kalahari</b>!</p>
   <p>Der <b>Okavango</b> entspringt im regenreichen Hochland von <b>Angola</b>. Er fließt Hunderte Kilometer nach Süden – aber er erreicht nie das Meer. Stattdessen fächert er sich in Botswana in viele Arme auf und <b>versickert und verdunstet</b> in der Kalahari. So entsteht ein riesiges Binnendelta.</p>
   <p>Das Besondere: Es regnet in Angola von etwa November bis April. Das Wasser braucht aber rund <b>vier Monate</b> bis ins Delta. Deshalb ist das Delta am vollsten, wenn in Botswana <b>Trockenzeit</b> ist – etwa von <b>Juni bis August</b>. Dann kommen Tiere von weit her, um hier zu trinken und zu fressen. Das Delta ist ein großes Schutzgebiet und seit 2014 <b>UNESCO-Weltnaturerbe</b>.</p>`,
   result: `<ul><li>Der <b>Okavango</b> kommt aus Angola und <b>versickert und verdunstet</b> in der Kalahari, statt ins Meer zu fließen.</li><li>Das Wasser braucht etwa vier Monate. Deshalb ist das Delta mitten in der <b>Trockenzeit</b> am vollsten.</li><li>Dann zieht das Delta Tiere aus der ganzen Umgebung an.</li></ul>`,
   figs: [picFig('img/okavango.jpg', 'Elefanten waten durch flaches Wasser im Okavango-Delta, im Vordergrund ein schmales Holzboot', 'Mit dem Mokoro durch das Okavango-Delta.', 'ki'), afrikaFig('st6', 'Der Okavango fließt aus Angola nach Botswana. Folge der blauen Linie vom Hochland bis ins Delta.')],
   tasks: [
    { type: 'mc', q: 'Wohin fließt der Okavango?', o: ['Er versickert und verdunstet in der Kalahari.', 'in den Atlantischen Ozean', 'in den Indischen Ozean', 'in den Viktoriasee'], a: 0 },
    { type: 'order', q: 'Bringe den Weg des Wassers in die richtige Reihenfolge.', items: ['Im Hochland von Angola regnet es viel.', 'Der Okavango fließt nach Süden.', 'In Botswana fächert er sich in viele Arme auf.', 'Das Wasser versickert und verdunstet in der Kalahari.'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Das Okavango-Delta liegt in Botswana.', true], ['Das Delta ist in der Regenzeit von Botswana am vollsten.', false], ['Das Wasser braucht etwa vier Monate bis ins Delta.', true], ['Ein Mokoro ist ein schmales Boot.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre das Besondere am Okavango-Delta. Ergänze den Text.', text: 'Der Okavango entspringt in {{Angola}}. Das Wasser braucht etwa vier {{Monate}} bis ins Delta. Deshalb ist das Delta mitten in der {{Trockenzeit}} am vollsten, und viele {{Tiere}} kommen zum Trinken.' }
   ] },

 { id: 'st7', short: 'Kilimandscharo', title: 'Vom Regenwald zum Gletscher', sub: 'Kilimandscharo, Tansania', tag: 'Kilimandscharo',
   album: ['img/foto/kilimandscharo.jpg', 'Der Kilimandscharo'],
   auftrag: 'Jule steigt auf den höchsten Berg Afrikas. Unterwegs fotografiert sie ganz verschiedene Landschaften. Finde heraus, warum sich die Natur mit der Höhe verändert.',
   notiz: `<p>Der <b>Kilimandscharo</b> in Tansania ist mit <b>5 895 Metern</b> der höchste Berg Afrikas – und ein schlafender Vulkan. Er liegt nur gut 300 Kilometer südlich des Äquators. Trotzdem liegt auf seinem Gipfel Eis!</p>
   <p>Je höher man steigt, desto <b>kälter</b> wird es. Deshalb wachsen in jeder Höhe andere Pflanzen. Diese Bereiche heißen <b>Höhenstufen</b>. Am Fuß des Berges liegen Savanne und Felder, darüber folgt der <b>Bergregenwald</b>, dann <b>Heide und Moorland</b>, eine fast leere <b>Hochgebirgswüste</b> und schließlich der <b>Gipfel</b> mit Fels und Eis. „Das kennst du schon aus den Alpen“, sagt Jule. „Auch dort ändern sich die Pflanzen mit der Höhe.“</p>
   <p>Die <b>Gletscher</b> auf dem Gipfel schmelzen schnell. Seit 1912 sind schon etwa <b>85 Prozent</b> des Eises verschwunden. Forscher erwarten, dass das Eis in wenigen Jahrzehnten ganz weg sein könnte.</p>`,
   result: `<ul><li>Der Kilimandscharo ist mit <b>5 895 m</b> der höchste Berg Afrikas.</li><li>Mit der Höhe wird es kälter – deshalb gibt es <b>Höhenstufen</b>: Savanne und Felder, Bergregenwald, Heide und Moorland, Hochgebirgswüste, Gipfel mit Eis.</li><li>Seit 1912 sind etwa <b>85 %</b> des Gletschereises geschmolzen.</li></ul>`,
   figs: [picFig('img/kilimandscharo.jpg', 'Der Kilimandscharo mit schneebedecktem Gipfel, davor Savanne mit Elefanten', 'Der Kilimandscharo, vom Amboseli-Nationalpark in Kenia aus gesehen.', 'ki'), hoeheFig],
   tasks: [
    { type: 'order', q: 'Ordne die Höhenstufen von unten nach oben.', items: ['Savanne und Ackerland', 'Bergregenwald', 'Heide und Moorland', 'Hochgebirgswüste', 'Gipfel mit Fels und Eis'] },
    { type: 'mc', q: 'Warum ändern sich die Pflanzen mit der Höhe?', o: ['Je höher man steigt, desto kälter wird es.', 'Oben gibt es mehr Tiere, die die Pflanzen fressen.', 'Oben ist der Boden fruchtbarer.', 'Oben regnet es immer am meisten.'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Der Kilimandscharo ist der höchste Berg Afrikas.', true], ['Auf dem Kilimandscharo gibt es kein Eis, weil er am Äquator liegt.', false], ['Seit 1912 sind etwa 85 Prozent des Gletschereises verschwunden.', true], ['Im Bergregenwald regnet es besonders viel.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre die Höhenstufen. Ergänze den Text.', text: 'Je höher man steigt, desto {{kälter}} wird es. Deshalb wachsen in jeder Höhe andere {{Pflanzen}}. Diese Bereiche heißen {{Höhenstufen}}. Auf dem Gipfel schmelzen die {{Gletscher}}.' }
   ] },

 { id: 'st8', short: 'Tourismus', title: 'Safari-Tourismus: Fluch oder Segen?', sub: 'Masai Mara, Kenia', tag: 'Masai Mara',
   album: ['img/safarijeeps.jpg', 'Safari-Jeeps in der Masai Mara'],
   auftrag: 'In der Masai Mara steht Jule nicht allein am Fluss – Dutzende Safari-Jeeps warten mit ihr auf die Gnus. Bilde dir eine eigene Meinung: Hilft der Tourismus den Tieren oder schadet er?',
   notiz: `<p>„Hier ist ja mehr los als im Supermarkt am Samstag!“, staunt Jule. Am Ufer des Mara-Flusses drängen sich Jeeps voller Touristen. Alle wollen sehen, wie die Gnus durch den Fluss springen.</p>
   <p>Für viele Länder in Afrika ist der <b>Safari-Tourismus</b> sehr wichtig. Die Besucher bezahlen Eintritt, übernachten in Lodges und buchen Touren. Davon werden <b>Ranger</b> bezahlt, und viele Menschen finden <b>Arbeit</b>, zum Beispiel als Fahrer, Köchin oder Guide. Wenn die Tiere Geld bringen, lohnt es sich, sie zu schützen.</p>
   <p>Doch der Tourismus hat auch Schattenseiten. Wenn zu viele Jeeps die Tiere umringen, werden sie <b>gestört</b> – manche Gnus trauen sich dann nicht mehr an den Fluss. Fahrzeuge fahren neben den Wegen und zerstören das Gras. Es entsteht <b>Müll</b>, und für die <b>Flugreise</b> nach Afrika wird viel CO₂ ausgestoßen, das dem Klima schadet. Und nicht immer kommt das Geld bei den Menschen an, die neben dem Park leben.</p>`,
   result: `<ul><li><b>Vorteile:</b> Geld für den Naturschutz, Arbeitsplätze, ein Grund, die Tiere zu schützen.</li><li><b>Nachteile:</b> Störung der Tiere, Schäden an der Natur, Müll, CO₂ durch Flugreisen.</li><li>Wichtig ist ein <b>sanfter Tourismus</b> mit Regeln, der Natur und Menschen vor Ort nützt.</li></ul>`,
   figs: [picFig('img/safarijeeps.jpg', 'Viele Safari-Jeeps stehen am Ufer eines Flusses und beobachten eine Herde Gnus', 'Am Mara-Fluss wird es manchmal eng.', 'ki')],
   tasks: [
    { type: 'sort', q: 'Vorteil oder Nachteil des Safari-Tourismus? Sortiere.', cats: ['Vorteil', 'Nachteil'], items: [['Geld für Ranger und Naturschutz', 0], ['Arbeitsplätze für die Menschen vor Ort', 0], ['Die Menschen haben einen Grund, die Tiere zu schützen.', 0], ['Jeeps umringen die Tiere und stören sie.', 1], ['Fahrzeuge zerstören das Gras neben den Wegen.', 1], ['Für die Flugreise wird viel CO₂ ausgestoßen.', 1], ['Es entsteht mehr Müll.', 1]] },
    { type: 'multi', q: 'Wie geht sanfter Tourismus? Es sind mehrere Antworten richtig.', o: [['Die Jeeps bleiben auf den Wegen.', 1], ['Nur wenige Fahrzeuge dürfen gleichzeitig zu einem Tier.', 1], ['Man bucht Lodges, die Menschen aus der Region beschäftigen.', 1], ['Man fährt ganz nah an die Löwen heran, damit das Foto gut wird.', 0], ['Man füttert die Tiere, damit sie näher kommen.', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Der Tourismus bringt Geld, mit dem Ranger bezahlt werden.', true], ['Touristen stören die Tiere nie.', false], ['Eine Flugreise nach Afrika schadet dem Klima.', true]] },
    { type: 'gap', lv: 'p', q: 'Deine Meinung: Ergänze den Satz mit je einem Vorteil und einem Nachteil.', text: 'Ein Vorteil des Safari-Tourismus ist, dass er {{Geld|Arbeitsplätze|Arbeit}} bringt. Ein Nachteil ist, dass die {{Tiere|Natur}} gestört werden.' }
   ] },

 { id: 'st9', short: 'Mensch und Wildtier', title: 'Wenn Elefanten das Feld leerfressen', sub: 'Tsavo, Kenia', tag: 'Tsavo',
   album: ['img/bienenzaun.jpg', 'Ein Bienenzaun schützt das Feld'],
   auftrag: 'Am Rand des Tsavo-Nationalparks trifft Jule eine Bäuerin. Elefanten haben ihr Feld zerstört. Finde heraus, wie ein ungewöhnlicher Zaun hilft.',
   notiz: `<p>Mama Grace zeigt auf ihr Maisfeld. „Letzte Nacht waren die Elefanten da“, seufzt sie. „In einer Nacht haben sie fast alles gefressen.“ Viele Menschen leben direkt am Rand der Nationalparks. Die Tiere halten sich nicht an Grenzen. Elefanten fressen die Felder leer, Löwen reißen Ziegen und Kühe. So entstehen <b>Konflikte zwischen Menschen und Wildtieren</b>. Manchmal werden die Tiere dann aus Wut getötet.</p>
   <p>Forscher in Kenia haben eine kluge Lösung gefunden: den <b>Bienenzaun</b>. Elefanten haben große Angst vor <b>Bienen</b>, weil die Stiche an Rüssel und Augen sehr weh tun. Deshalb werden rund um das Feld Bienenstöcke an einem Draht aufgehängt. Läuft ein Elefant dagegen, schaukeln die Stöcke, und die Bienen schwärmen aus. In einer Studie über neun Jahre hielten die Zäune <b>etwa drei von vier Elefanten</b> fern, in der Erntezeit sogar bis zu 86 Prozent. Und die Bäuerinnen können zusätzlich <b>Honig</b> verkaufen.</p>`,
   result: `<ul><li>Am Rand der Parks gibt es <b>Konflikte</b>: Elefanten fressen Felder leer, Raubtiere reißen Vieh.</li><li><b>Bienenzäune</b> halten etwa drei von vier Elefanten fern, weil Elefanten Angst vor Bienen haben.</li><li>Die Menschen verkaufen zusätzlich Honig – so haben Mensch und Tier etwas davon.</li></ul>`,
   figs: [picFig('img/bienenzaun.jpg', 'Bienenstöcke hängen an einem Draht um ein Maisfeld, dahinter steht ein Elefant', 'Ein Bienenzaun rund um ein Feld am Rand des Tsavo-Nationalparks.', 'ki')],
   tasks: [
    { type: 'mc', q: 'Warum funktioniert der Bienenzaun?', o: ['Elefanten haben Angst vor Bienenstichen.', 'Der Draht steht unter Strom.', 'Elefanten mögen den Geruch von Honig nicht.', 'Die Bienen fressen die Pflanzen, die Elefanten mögen.'], a: 0 },
    { type: 'order', q: 'Wie funktioniert der Bienenzaun? Bringe die Sätze in die richtige Reihenfolge.', items: ['Bienenstöcke werden an einem Draht rund um das Feld aufgehängt.', 'Ein Elefant läuft gegen den Draht.', 'Die Bienenstöcke schaukeln, die Bienen schwärmen aus.', 'Der Elefant bekommt Angst und dreht um.', 'Die Bäuerin erntet ihren Mais und verkauft auch Honig.'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Wildtiere halten sich nicht an die Grenzen der Parks.', true], ['Bienenzäune halten etwa drei von vier Elefanten fern.', true], ['Bienenzäune verletzen die Elefanten schwer.', false]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum der Bienenzaun Menschen und Tieren hilft. Ergänze den Text.', text: 'Der Bienenzaun schützt die {{Felder}} vor den Elefanten. Die Bäuerinnen können außerdem {{Honig}} verkaufen. Weil die Menschen weniger Schaden haben, töten sie seltener {{Elefanten}}.' }
   ] },

 { id: 'bonus1', short: 'Bonus: Wimmelbild', title: 'Bonus: Safari-Wimmelbild', sub: 'Wer versteckt sich hier?', bonus: 1, tag: 'Bonus',
   album: ['img/wimmelbild.jpg', 'Das Safari-Wimmelbild'],
   auftrag: 'Jule hat ein Panoramafoto gemacht – aber wo sind die Tiere? Finde alle versteckten Tiere im Bild.',
   notiz: `<p>„Auf Safari muss man genau hinschauen“, sagt Jule. „Viele Tiere sind super getarnt. Ein Leopard im Baum sieht von Weitem aus wie ein Ast!“</p>`,
   figs: [],
   tasks: [
    { type: 'finden', q: 'Finde alle Tiere im Bild. Tippe sie an.', img: 'img/wimmelbild.jpg', alt: 'Ein gemaltes Savannen-Panorama mit vielen versteckten Tieren', items: [['Leopard', 18, 10, 7], ['Elefant', 50, 27, 7], ['Chamäleon', 92, 15, 6], ['Löwin', 25, 45, 7], ['Gepard', 77, 42, 6], ['Erdmännchen', 10, 72, 8], ['Nilpferd', 37, 71, 8], ['Krokodil', 76, 82, 9]] }
   ] },

 { id: 'bonus2', short: 'Bonus: Packliste', title: 'Bonus: Die Packliste der Ranger', sub: 'Was kommt in den Rucksack?', bonus: 1, tag: 'Bonus',
   album: ['img/rucksack.jpg', 'Der Ranger-Rucksack'],
   auftrag: 'Jule darf einen Tag lang mit den Rangern auf Patrouille gehen. Hilf ihr, den Rucksack richtig zu packen.',
   notiz: `<p>„Morgen früh um fünf geht es los“, sagt Ranger Joseph. „Wir laufen den ganzen Tag durch den Busch. Pack nur ein, was du wirklich brauchst – und nichts, was die Tiere stört.“</p>
   <p>In der Savanne ist es tagsüber heiß, die Sonne ist sehr stark, und es gibt kaum Schatten. Ranger tragen <b>gedeckte Farben</b> wie Khaki oder Olivgrün, damit sie die Tiere nicht erschrecken. Grelle Farben fallen auf, und dunkles Blau oder Schwarz lockt sogar <b>Tsetsefliegen</b> an, deren Stiche Krankheiten übertragen können. In Kenia und Tansania sind <b>Plastiktüten</b> verboten.</p>`,
   result: `<ul><li>Ranger packen Wasser, Sonnenschutz, Fernglas, Funkgerät, Karte und Erste-Hilfe-Set ein.</li><li>Sie tragen gedeckte Farben und füttern niemals Tiere.</li></ul>`,
   figs: [picFig('img/rucksack.jpg', 'Ein Rucksack mit Fernglas, Wasserflasche, Hut und Funkgerät liegt im Gras', 'Was gehört in den Rucksack?', 'ki')],
   tasks: [
    { type: 'sort', q: 'Einpacken oder zu Hause lassen? Sortiere.', cats: ['einpacken', 'zu Hause lassen'], items: [['Wasserflasche', 0], ['Sonnenhut und Sonnencreme', 0], ['Fernglas', 0], ['Funkgerät', 0], ['Karte oder GPS-Gerät', 0], ['Erste-Hilfe-Set', 0], ['Taschenlampe', 0], ['Futter für die Tiere', 1], ['laute Musikbox', 1], ['knallbuntes T-Shirt', 1], ['Plastiktüten', 1]] },
    { type: 'mc', q: 'Warum tragen Ranger Kleidung in Khaki oder Olivgrün?', o: ['Damit sie nicht auffallen und die Tiere nicht erschrecken.', 'Weil sie billiger ist.', 'Damit die Tiere sie besser sehen.', 'Weil sie Tsetsefliegen anlockt.'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Man sollte Wildtiere niemals füttern.', true], ['Dunkelblaue Kleidung lockt Tsetsefliegen an.', true], ['In Kenia darf man überall Plastiktüten benutzen.', false]] }
   ] },

 { id: 'bonus3', short: 'Bonus: Gefährdete Tiere', title: 'Bonus: Gefährdete Tierarten', sub: 'Die Rote Liste', bonus: 1, tag: 'Bonus',
   album: ['img/foto/wildhund.jpg', 'Afrikanische Wildhunde'],
   auftrag: 'Für ihr Buch macht Jule eine Seite über bedrohte Tiere. Finde heraus, wie stark die Tiere gefährdet sind.',
   notiz: `<p>Die Weltnaturschutzunion <b>IUCN</b> führt die <b>Rote Liste</b>. Darin steht, wie stark Tier- und Pflanzenarten bedroht sind. Die wichtigsten Stufen sind: <b>gefährdet</b> – <b>stark gefährdet</b> – <b>vom Aussterben bedroht</b>. Danach kommt nur noch <b>ausgestorben</b>.</p>
   <p>Viele Tiere Afrikas stehen auf der Roten Liste. Die Gründe sind fast immer dieselben: Ihr <b>Lebensraum</b> verschwindet, weil Menschen Felder, Straßen und Siedlungen bauen. Dazu kommen <b>Wilderei</b> und <b>Konflikte mit Menschen</b>. Schutzgebiete wie die Nationalparks sind deshalb für viele Arten überlebenswichtig.</p>`,
   result: `<ul><li>Die <b>Rote Liste</b> der IUCN zeigt, wie stark Arten bedroht sind.</li><li>Gründe: Verlust des Lebensraums, Wilderei, Konflikte mit Menschen.</li><li>Nationalparks sind für viele bedrohte Arten überlebenswichtig.</li></ul>`,
   figs: [tabsFig([
     { t: 'Spitzmaulnashorn', src: 'img/nashorn.jpg', cr: 'ki', alt: 'Nashörner in der Savanne', h: 'Spitzmaulnashorn: vom Aussterben bedroht', x: 'Wird wegen seines Horns gewildert. Die Zahl ist durch strengen Schutz wieder leicht gestiegen.' },
     { t: 'Waldelefant', src: 'img/waldelefant.jpg', cr: 'ki', alt: 'Ein Waldelefant im Regenwald', h: 'Afrikanischer Waldelefant: vom Aussterben bedroht', x: 'Lebt im Regenwald Zentralafrikas. Seine Zahl ist in 31 Jahren um mehr als 86 Prozent gesunken, vor allem durch Wilderei wegen des Elfenbeins.' },
     { t: 'Wildhund', src: 'img/wildhund.jpg', cr: 'ki', alt: 'Afrikanische Wildhunde mit geflecktem Fell', h: 'Afrikanischer Wildhund: stark gefährdet', x: 'Jagt im Rudel und braucht riesige Gebiete. Er stirbt oft an Krankheiten von Haushunden oder wird von Bauern getötet.' },
     { t: 'Gepard', src: 'img/gepard.jpg', cr: 'ki', alt: 'Ein Gepard sitzt im hohen Gras', h: 'Gepard: gefährdet', x: 'Das schnellste Landtier der Erde. Sein Lebensraum wird immer kleiner.' },
     { t: 'Giraffe', src: 'img/giraffe.jpg', cr: 'ki', alt: 'Eine Giraffe frisst Blätter von einer Akazie', h: 'Giraffe: gefährdet', x: 'Ihre Zahl ist in den letzten Jahrzehnten deutlich gesunken – durch Wilderei und weil ihr Lebensraum verschwindet.' }
   ], 'Tippe auf die Namen und lies die Steckbriefe.')],
   tasks: [
    { type: 'order', q: 'Ordne die Stufen der Roten Liste von „wenig bedroht“ bis „verschwunden“.', items: ['gefährdet', 'stark gefährdet', 'vom Aussterben bedroht', 'ausgestorben'] },
    { type: 'match', q: 'Wie stark ist das Tier gefährdet? Die Steckbriefe helfen dir.', rows: [['Spitzmaulnashorn', 'vom Aussterben bedroht'], ['Afrikanischer Wildhund', 'stark gefährdet'], ['Gepard', 'gefährdet'], ['Berggorilla', 'stark gefährdet']], opts: ['gefährdet', 'stark gefährdet', 'vom Aussterben bedroht'] },
    { type: 'raten', q: 'Jules Fotos: Wer bin ich? Lies die Hinweise und tippe auf das richtige Tier.', items: [
      { n: 'Gepard', img: 'img/foto/gepard.jpg', alt: 'Foto eines Geparden im Gras', o: ['Leopard', 'Gepard', 'Löwe', 'Wildhund'], clues: ['Ich lebe in der offenen Savanne.', 'Ich bin das schnellste Landtier der Erde.', 'Unter meinen Augen habe ich schwarze „Tränenstreifen“.'], fact: 'Geparden jagen am Tag und erreichen für kurze Zeit über 90 km/h. Sie sind gefährdet.' },
      { n: 'Afrikanischer Wildhund', img: 'img/foto/wildhund.jpg', alt: 'Foto von drei Afrikanischen Wildhunden', o: ['Hyäne', 'Schakal', 'Afrikanischer Wildhund', 'Gepard'], clues: ['Ich jage im Rudel.', 'Ich habe riesige, runde Ohren.', 'Mein Fell ist bunt gefleckt – kein Tier sieht genau gleich aus.'], fact: 'Wildhunde brauchen riesige Gebiete. Sie sind stark gefährdet.' },
      { n: 'Waldelefant', img: 'img/foto/waldelefant.jpg', alt: 'Foto eines Elefanten im Regenwald', o: ['Savannenelefant', 'Waldelefant', 'Asiatischer Elefant', 'Nashorn'], clues: ['Ich lebe im Regenwald Zentralafrikas.', 'Ich bin kleiner als mein Verwandter in der Savanne.', 'Meine Stoßzähne zeigen eher gerade nach unten.'], fact: 'Waldelefanten werden wegen ihres Elfenbeins gewildert. Sie sind vom Aussterben bedroht.' },
      { n: 'Giraffe', img: 'img/foto/giraffe.jpg', alt: 'Foto einer Giraffe an einer Akazie', o: ['Okapi', 'Zebra', 'Giraffe', 'Gnu'], clues: ['Ich fresse Blätter von hohen Bäumen.', 'Ich bin das höchste Tier der Erde.', 'Mein Hals hat genauso viele Wirbel wie deiner: sieben.'], fact: 'Die Zahl der Giraffen ist deutlich gesunken. Sie gelten als gefährdet.' }
    ] },
    { type: 'multi', q: 'Warum sind so viele Tiere in Afrika bedroht? Es sind mehrere Antworten richtig.', o: [['Ihr Lebensraum verschwindet.', 1], ['Wilderer töten sie.', 1], ['Bauern töten sie, weil sie Vieh oder Felder schädigen.', 1], ['Es ist ihnen in Afrika zu warm.', 0], ['Touristen nehmen sie mit nach Hause.', 0]] }
   ] },

 { id: 'final', short: 'Safari-Prüfung', title: 'Die Safari-Prüfung', sub: 'Zeig, was du gelernt hast', final: 1, tag: 'Prüfung',
   auftrag: 'Jule stellt ihr Safari-Album zusammen. Beantworte die Fragen – dann bekommst du dein eigenes Album mit allen Fotos.',
   figs: [picFig('img/belohnung.jpg', 'Ein aufgeschlagenes Safari-Album mit Tierbildern auf einem Jeep in der Abendsonne', 'Fast fertig: Jules Safari-Album.', 'ki'), afrikaFig('final', 'Deine Reise durch Afrikas Nationalparks.')],
   tasks: [
    { type: 'match', q: 'Was hast du wo erlebt?', rows: [['Serengeti', 'große Tierwanderung'], ['Kruger-Nationalpark', 'Big Five und Kampf gegen Wilderer'], ['Etosha', 'Tiere am Wasserloch'], ['Bwindi und Virunga', 'Berggorillas'], ['Okavango-Delta', 'Fluss, der in der Kalahari versickert'], ['Kilimandscharo', 'Höhenstufen und schmelzende Gletscher']], opts: ['Berggorillas', 'Big Five und Kampf gegen Wilderer', 'Fluss, der in der Kalahari versickert', 'große Tierwanderung', 'Höhenstufen und schmelzende Gletscher', 'Tiere am Wasserloch'] },
    { type: 'mc', q: 'Was ist ein Nationalpark?', o: ['ein großes Schutzgebiet für die Natur', 'ein Zoo mit großen Gehegen', 'ein Gebiet für die Jagd', 'eine Stadt mit vielen Parks'], a: 0 },
    { type: 'multi', q: 'Welche Tiere gehören zu den Big Five?', o: [['Löwe', 1], ['Leopard', 1], ['Elefant', 1], ['Büffel', 1], ['Nashorn', 1], ['Gepard', 0], ['Giraffe', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Die Gnus folgen bei ihrer Wanderung dem Regen.', true], ['Die Zahl der Berggorillas ist gestiegen.', true], ['Das Okavango-Delta ist in der Regenzeit Botswanas am vollsten.', false], ['Bienenzäune halten Elefanten von Feldern fern.', true], ['Safari-Tourismus hat nur Vorteile.', false]] },
    { type: 'sort', q: 'Hilft das den Tieren oder schadet es ihnen?', cats: ['hilft', 'schadet'], items: [['Ranger-Patrouillen', 0], ['Bienenzäune', 0], ['Geld aus dem Tourismus für die Dörfer', 0], ['Wilderei', 1], ['Jeeps, die die Tiere umringen', 1], ['Verlust des Lebensraums', 1]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum Nationalparks wichtig sind. Ergänze den Text.', text: 'In Nationalparks wird die {{Natur}} geschützt. Viele {{bedrohte|gefährdete}} Tierarten könnten ohne sie nicht überleben. {{Ranger|Ranger*innen}} schützen die Tiere vor Wilderern. Das Geld aus dem {{Tourismus}} hilft beim Schutz.' }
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
const STAMP = (big) => `<svg class="stamp ${big ? 'big' : ''}" viewBox="0 0 120 120" aria-label="Im Album"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="2"/><path id="stp" d="M11,60 a49 49 0 0 1 98 0" fill="none"/><text font-family="Fredoka,Nunito" font-weight="600" font-size="15" fill="currentColor" letter-spacing="1.5"><textPath href="#stp" startOffset="50%" text-anchor="middle">IM ALBUM</textPath></text><path d="M36,66 l16,16 l32,-32" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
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
  if (!done(s)) { box.className = 'result locked'; box.innerHTML = `<div><b>Das hast du herausgefunden</b><span>Löse alle Aufgaben dieser Station – dann erscheint hier dein Ergebnis, und Jules Foto kommt in dein Safari-Album.</span></div>`; return; }
  if (s.final) {
    const miss = ST.filter(x => !x.final && !x.bonus && !done(x)).map(x => NUM(x));
    if (miss.length) { box.className = 'result locked'; box.innerHTML = `<div><b>Fast geschafft!</b><span>Du hast die Prüfung bestanden. Für dein Safari-Album fehlen dir noch die Fotos von Station ${miss.join(', ')}.</span></div>`; return; }
    box.className = 'result open'; window.lwFertig&&lwFertig(); box.innerHTML = `<div class="finwrap">${diplomHTML()}</div>`; bindDiplom(); return;
  }
  box.className = 'result open'; box.innerHTML = `<div class="rtext"><h3>Das hast du herausgefunden</h3>${s.result}</div>${albumPic(s)}${STAMP(true)}`;
}
const albumPic = s => s.album ? `<figure class="apic"><img src="${s.album[0]}" alt="${s.album[1]}" onerror="this.parentNode.classList.add('noimg')"><figcaption>${s.album[1]}</figcaption></figure>` : '';
function diplomHTML() {
  let name = store.get('name', '');
  const d = new Date(), dat = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  const pics = ST.filter(s => s.album && done(s));
  return `<div class="belohn"><img src="img/belohnung.jpg" alt="Gemalte Savanne im Abendlicht mit Jule und ihrer Kamera" onerror="this.parentNode.classList.add('noimg')"><div class="bl"><span>Geschafft!</span><small>Du hast acht Schutzgebiete in Afrika besucht.</small></div></div><div class="diplom album"><div class="dframe"><p class="dsmall">Klasse 7 · Geografie</p><h3>Mein Safari-Album</h3>
  <input id="dname" class="dname" placeholder="Schreibe hier deinen Namen" value="${String(name).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}" aria-label="Dein Name">
  <p>war mit Tierfotografin Jule auf Safari durch <b>Afrikas Nationalparks</b>.</p>
  <div class="agrid">${pics.map(s => `<figure><img src="${s.album[0]}" alt="${s.album[1]}" onerror="this.style.visibility='hidden'"><figcaption><b>${NUM(s)}</b> ${s.album[1]}</figcaption></figure>`).join('')}</div>
  <p class="dsmall">${totalStars()} von ${ST.length * 3} Sternen · ${dat}</p></div>
  <div class="acts"><button class="btn" id="dprint">Album drucken</button></div></div>`;
}
function bindDiplom() {
  const n = $('#dname'); if (n) n.oninput = () => store.set('name', n.value);
  const p = $('#dprint'); if (p) p.onclick = () => { try { window.print(); } catch (e) { } };
}
function startView() {
  $('#hero').hidden = false;
  const next = ST.findIndex(s => !done(s) && !s.bonus);
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Auf Safari durch Afrika</h2><p>Mit <b>Tierfotografin Jule</b> reist du durch acht berühmte Schutzgebiete Afrikas: von der <b>Serengeti</b> über den <b>Kruger-Nationalpark</b> und die <b>Berggorillas</b> bis zum <b>Kilimandscharo</b>. An jeder Station bekommst du einen <b>Forscherauftrag</b>. Wenn du alle Aufgaben gelöst hast, kommt Jules Foto in dein <b>Safari-Album</b> – und nach der Prüfung kannst du dein Album ausdrucken.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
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
