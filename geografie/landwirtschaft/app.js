{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('agr_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('agr_' + k, JSON.stringify(v)); } catch (e) {} }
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

/* ================= Hofhund Bodo ================= */
function bodoFig(txt) { return root => { root.innerHTML = `<div class="kidcard"><span class="kid big"><b>B</b><img src="img/bodo.jpg" alt="" onerror="this.remove()"></span><div><b>Hofhund Bodo</b><span>dein Beifahrer im Traktor</span><p>${txt}</p></div></div>`; return ''; }; }

const MLS = `<style>.ml{font-family:Nunito,sans-serif;font-weight:800;font-size:15px;fill:#2a2118;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}.mk{cursor:pointer}.mk circle{transition:r .15s}.mk:hover circle{r:17}.mk.sel circle{fill:#d9822b}</style>`;
function marker(x, y, n, part) { return `<g class="mk hit" data-part="${part}"><circle cx="${x}" cy="${y}" r="15" fill="#2a2118" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="16" fill="#fff">${n}</text></g>`; }

/* ================= Weltkarte: Landwirtschaft weltweit ================= */
const FORMEN = [
  ['reis', 'Nassreisanbau', 'Südostasien, z. B. Vietnam', 'Reis wächst in Feldern, die unter Wasser stehen. Dafür braucht es viel Wärme und sehr viel Regen oder Bewässerung. Oft wird zwei- bis dreimal im Jahr geerntet. Viel Arbeit wird noch von Hand gemacht.'],
  ['plantage', 'Plantagenwirtschaft', 'Tropen, z. B. Elfenbeinküste', 'Auf riesigen Flächen wächst nur eine Nutzpflanze, z. B. Kakao, Bananen, Kaffee oder Ölpalmen. Die Ernte wird vor allem in andere Länder verkauft.'],
  ['nomaden', 'Nomadismus', 'Trockengebiete, z. B. die Sahelzone', 'Hier ist es für Ackerbau zu trocken. Hirtenfamilien ziehen mit ihren Herden von Weide zu Weide und von Wasserstelle zu Wasserstelle.'],
  ['farm', 'Farmwirtschaft in Großbetrieben', 'gemäßigte Zone, z. B. die USA', 'Auf riesigen Feldern wird mit großen Maschinen vor allem Weizen oder Mais angebaut. Wenige Menschen bewirtschaften sehr große Flächen.']
];
function weltFig(root) {
  const M = window.WMAP, P = k => M.pl[k];
  root.innerHTML = `<div class="svgw"><svg viewBox="0 20 ${M.w} ${M.h - 40}" role="img" aria-label="Weltkarte mit vier Formen der Landwirtschaft">${MLS}
  <rect width="${M.w}" height="${M.h}" fill="#a9d3ea"/>${M.c.map(c => `<path d="${c.d}" fill="#efe6d2" stroke="#b9a887" stroke-width=".6"/>`).join('')}
  <line x1="0" x2="${M.w}" y1="${M.eq}" y2="${M.eq}" stroke="#c0392b" stroke-width="1.2" stroke-dasharray="6 5"/><text x="8" y="${M.eq - 5}" class="ml" style="fill:#c0392b;font-size:13px">Äquator</text>
  ${(() => { const [x, y] = P('de'); return `<circle cx="${x}" cy="${y}" r="6" fill="#3f7d3a" stroke="#fff" stroke-width="2"/><text x="${x + 9}" y="${y - 6}" class="ml" style="font-size:13px">Bodos Hof</text>`; })()}
  ${FORMEN.map((f, i) => marker(P(f[0])[0], P(f[0])[1], i + 1, f[0])).join('')}</svg></div>`;
  const INFO = {}; FORMEN.forEach(f => INFO[f[0]] = [`${f[1]} (${f[2]})`, f[3]]);
  infoBox(root, INFO, 'Tippe auf die Zahlen 1 bis 4 und lies, welche Form der Landwirtschaft dort typisch ist.');
  return 'Beispielorte für vier Formen der Landwirtschaft.';
}

/* ================= Deutschlandkarte: Agrarregionen ================= */
const REGIONEN = [
  ['halligen', 'Halligen', 'Weidewirtschaft mit Rindern und Schafen (Fleisch, Milch). Die kleinen Inseln im Wattenmeer werden bei Sturmflut überschwemmt – Ackerbau ist hier kaum möglich.'],
  ['altesland', 'Altes Land', 'Das größte zusammenhängende Obstanbaugebiet Nordeuropas, vor allem Äpfel und Kirschen.'],
  ['suedoldenburg', 'Südoldenburg', 'Hier werden besonders viele Schweine und Hühner gemästet. Die Gegend gilt als Zentrum der intensiven Tierhaltung in Deutschland.'],
  ['boerde', 'Magdeburger Börde', 'Die Böden gehören zu den fruchtbarsten Deutschlands (Lössboden). Angebaut werden vor allem Weizen und Zuckerrüben.'],
  ['thueringen', 'Thüringer Becken', 'Das Ackerbaugebiet Thüringens mit fruchtbaren Böden. Auf den Feldern wachsen vor allem Weizen, Gerste und Raps. Hier ist Bodos Hof!'],
  ['saaleunstrut', 'Saale-Unstrut', 'Das nördlichste Qualitätsweinanbaugebiet Deutschlands – an den sonnigen Hängen von Saale und Unstrut, zum Teil in Thüringen.'],
  ['mosel', 'Moseltal', 'An den steilen, sonnigen Hängen des Flusstals wächst Wein.'],
  ['oberrhein', 'Oberrheintal', 'Das wärmste Gebiet Deutschlands: Hier wachsen Wein, Obst, Gemüse und Tabak.'],
  ['hallertau', 'Hallertau', 'Das größte zusammenhängende Hopfenanbaugebiet der Welt. Hopfen braucht man zum Bierbrauen.'],
  ['bodensee', 'Bodenseeregion', 'Das milde Klima am See eignet sich für Obst und Gemüse, z. B. auf der Insel Reichenau.'],
  ['alpen', 'Bayerische Alpen', 'Grünland und Almwirtschaft: Im Sommer weiden die Rinder auf den Bergwiesen (Milch, Käse, Fleisch).']
];
function deSVG(sel, labels) {
  const M = window.DMAP, P = k => M.pl[k];
  return `<svg viewBox="40 0 ${M.w - 60} ${M.h}" class="dmap" role="img" aria-label="Deutschlandkarte mit Agrarregionen">${MLS}
  <rect width="${M.w}" height="${M.h}" fill="#d6ebf5"/>${M.c.map(c => `<path d="${c.d}" fill="${c.h ? '#f3ecd6' : '#e6e2d6'}" stroke="${c.h ? '#7a6a4a' : '#bdb6a3'}" stroke-width="${c.h ? 1.6 : .8}"/>`).join('')}
  <path d="${M.lk}" fill="#a9d3ea" stroke="#6fa8c9"/><path d="${M.riv}" fill="none" stroke="#4a90c8" stroke-width="1.4"/>
  ${(() => { const [x, y] = P('erfurt'); return `<circle cx="${x}" cy="${y}" r="5" fill="#2a2118"/><text x="${x + 8}" y="${y + 16}" class="ml" style="font-size:13px">Erfurt</text>`; })()}
  ${sel.map((k, i) => { const [x, y] = P(k); const r = REGIONEN.find(r => r[0] === k); return marker(x, y, i + 1, k) + (labels ? `<text x="${x + 20}" y="${y + 5}" class="ml">${r[1]}</text>` : ''); }).join('')}</svg>`;
}
function deFig(sel, first, cap) {
  return root => {
    root.innerHTML = `<div class="svgw dmapw">${deSVG(sel, true)}</div>`;
    const INFO = {}; REGIONEN.forEach(r => INFO[r[0]] = [r[1], r[2]]);
    infoBox(root, INFO, first);
    return cap;
  };
}

/* ================= Stationen ================= */
const BX = {"st4": "<div class=\"bx besser\"><b>Besserwisser</b>Die Kühe bleiben nur den Sommer über auf der Alm. Im Herbst ziehen sie wieder ins Tal. Beim <b>Almabtrieb</b> werden sie oft mit Blumen und Glocken geschmückt – in vielen Orten ist das ein großes Fest.</div>"};
const ST = [
 { id: 'st1', short: 'Landwirtschaft weltweit', title: 'Landwirtschaft weltweit', sub: 'Was wächst wo auf der Erde?', tag: 'Start auf dem Hof',
   album: ['img/plantage_foto.jpg', 'Kakaoplantage in den Tropen'],
   auftrag: 'Bevor die Reise mit dem Traktor losgeht, zeigt dir Bodo auf dem Globus, wie unterschiedlich Landwirtschaft auf der Erde ist. Finde heraus, warum nicht überall alles wächst.',
   notiz: `<p>„Wuff! Ich bin Bodo, der Hofhund“, bellt dein Beifahrer und springt auf den Traktorsitz. „Unser Hof liegt im Thüringer Becken. Bevor wir losfahren, schauen wir uns an, wie die Menschen auf der ganzen Welt ihr Essen anbauen.“</p>
   <p>Die Landwirtschaft hängt stark von der <b>Natur</b> ab. Jede Pflanze braucht bestimmte Bedingungen: genug <b>Wärme</b>, genug <b>Wasser</b>, einen guten <b>Boden</b> und ein passendes <b>Relief</b> – auf steilen Hängen kann kein Mähdrescher fahren. Bananen brauchen es das ganze Jahr feucht und warm, Kartoffeln und Weizen kommen mit kühlerem Klima zurecht.</p>
   <p>Wo es zu kalt ist, lohnt sich Ackerbau nicht mehr. Diese Grenze heißt <b>agronomische Kältegrenze</b>. Wo es zu wenig regnet, liegt die <b>agronomische Trockengrenze</b> – jenseits davon muss man künstlich <b>bewässern</b>. Weil es auf der Erde wärmer wird, verschiebt sich die Kältegrenze langsam in Richtung der Pole.</p>`,
   result: `<ul><li>Landwirtschaft hängt von <b>Temperatur, Niederschlag, Boden und Relief</b> ab.</li><li>Die <b>Kältegrenze</b> und die <b>Trockengrenze</b> zeigen, wo Ackerbau ohne Hilfe nicht mehr möglich ist.</li><li>Typische Formen: <b>Nassreisanbau</b>, <b>Plantagenwirtschaft</b>, <b>Nomadismus</b>, <b>Farmwirtschaft</b> in Großbetrieben.</li></ul>`,
   figs: [bodoFig('Wuff, hallo! Ich bin Bodo. Steig auf den Traktor, wir fahren quer durch Deutschland – und schauen zwischendurch auch in die ganze Welt.'), weltFig,
     tabsFig([
       { t: 'Nassreis', src: 'img/nassreis.jpg', cr: 'ki', alt: 'Grüne Reisfelder in Terrassen, die unter Wasser stehen', h: 'Nassreisanbau', x: 'Die Felder stehen unter Wasser. Reis braucht viel Wärme und sehr viel Wasser.' },
       { t: 'Plantage', src: 'img/plantage.jpg', cr: 'ki', alt: 'Reihen von Kakaobäumen auf einer Plantage', h: 'Plantagenwirtschaft', x: 'Auf großen Flächen wächst nur eine Pflanze, z. B. Kakao oder Bananen.' },
       { t: 'Nomaden', src: 'img/nomaden.jpg', cr: 'ki', alt: 'Ein Hirte zieht mit Rindern und Ziegen durch die trockene Savanne', h: 'Nomadismus', x: 'In Trockengebieten ziehen Hirten mit ihren Herden zu neuen Weiden.' },
       { t: 'Farm', src: 'img/farm.jpg', cr: 'ki', alt: 'Mähdrescher auf einem riesigen Weizenfeld', h: 'Farmwirtschaft', x: 'Riesige Felder, große Maschinen, wenige Menschen.' }
     ], 'Vier Formen der Landwirtschaft. Tippe auf die Namen.')],
   tasks: [
    { type: 'match', q: 'Wo ist welche Form der Landwirtschaft typisch? Die Karte hilft dir.', rows: [['Nassreisanbau', 'Südostasien'], ['Plantagenwirtschaft', 'Tropen'], ['Nomadismus', 'Trockengebiete wie die Sahelzone'], ['Farmwirtschaft in Großbetrieben', 'USA']], opts: ['Südostasien', 'Trockengebiete wie die Sahelzone', 'Tropen', 'USA'] },
    { type: 'sort', q: 'Zu kalt oder zu trocken? Warum ist hier ohne Hilfe kein Ackerbau möglich?', cats: ['zu kalt (Kältegrenze)', 'zu trocken (Trockengrenze)'], items: [['Tundra im Norden Russlands', 0], ['Grönland', 0], ['Hochgebirge über der Baumgrenze', 0], ['Wüste Sahara', 1], ['Sahelzone im Norden', 1], ['Wüsten im Inneren Australiens', 1]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Bananen brauchen das ganze Jahr ein feuchtes und warmes Klima.', true], ['Jenseits der Trockengrenze muss man bewässern.', true], ['Auf steilen Hängen kann man besonders gut mit großen Maschinen arbeiten.', false], ['Die Kältegrenze verschiebt sich durch die Erwärmung der Erde in Richtung Pole.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre die Grenzen der Landwirtschaft. Ergänze den Text.', text: 'Die agronomische {{Kältegrenze}} wird durch die Temperatur bestimmt. Die agronomische {{Trockengrenze}} gibt an, bis wohin genug Regen für den Ackerbau fällt. In sehr trockenen Gebieten muss künstlich {{bewässert}} werden.' }
   ] },

 { id: 'st2', short: 'Genug Essen für alle?', title: 'Genug Essen für alle?', sub: 'Die Ernährung der Menschheit', tag: 'Start auf dem Hof',
   album: ['img/gewaechshaus_foto.jpg', 'Gemüse aus dem Gewächshaus'],
   auftrag: 'Bodo fragt sich: Wie viele Menschen muss die Landwirtschaft eigentlich ernähren? Und reicht das Ackerland dafür?',
   notiz: `<p>„Stell dir vor“, sagt Bodo, „jeden Tag kommen auf der Welt viele tausend Menschen dazu. Und alle wollen satt werden!“</p>
   <p>2025 lebten bereits rund <b>8,2 Milliarden Menschen</b> auf der Erde. Nach den Berechnungen der Vereinten Nationen wächst die Weltbevölkerung noch bis etwa 2084 auf rund <b>10,3 Milliarden</b>. Trotzdem hat nicht jeder genug zu essen: 2025 litten weltweit noch rund <b>645 Millionen Menschen Hunger</b> – das ist etwa jeder dreizehnte Mensch.</p>
   <p>Das Problem: Wasser, Acker- und Weideland gibt es nicht unbegrenzt. Jedes Jahr geht sogar Ackerland verloren, weil der Boden durch Wind und Wasser abgetragen wird oder weil Häuser, Straßen und Gewerbegebiete darauf gebaut werden. Deshalb versuchen die Menschen, mehr aus den Flächen herauszuholen: Sie <b>düngen</b> die Böden, <b>bewässern</b> trockene Felder, bauen Gemüse in <b>Gewächshäusern</b> an und <b>züchten</b> Pflanzen, die Trockenheit oder Kälte besser vertragen. Genauso wichtig: weniger Lebensmittel wegwerfen.</p>`,
   result: `<ul><li>Auf der Erde leben über <b>8 Milliarden Menschen</b>, bis 2084 werden es wohl rund 10,3 Milliarden.</li><li>Trotzdem hungern noch rund <b>645 Millionen Menschen</b> (2025).</li><li>Ackerland ist begrenzt. Hilfen: <b>Düngung, Bewässerung, Gewächshäuser, Züchtung</b> – und weniger Lebensmittel wegwerfen.</li></ul>`,
   figs: [statFig([['8,2 Mrd.', 'Menschen lebten 2025 auf der Erde'], ['10,3 Mrd.', 'werden es wohl um das Jahr 2084 sein'], ['645 Mio.', 'Menschen litten 2025 Hunger']], 'Quellen: Vereinte Nationen (Weltbevölkerungsprognose 2024), Bundeszentrale für politische Bildung, Welternährungsbericht der UN (2026).'),
     picFig('img/gewaechshaus.jpg', 'Ein großes Gewächshaus mit Tomatenpflanzen in langen Reihen', 'Im Gewächshaus wächst Gemüse auch dort, wo es draußen zu kalt wäre.', 'ki')],
   tasks: [
    { type: 'mc', q: 'Wie viele Menschen lebten 2025 ungefähr auf der Erde?', o: ['8,2 Milliarden', '820 Millionen', '82 Milliarden', '2,8 Milliarden'], a: 0 },
    { type: 'multi', q: 'Wie versuchen die Menschen, mehr Nahrung zu erzeugen? Es sind mehrere Antworten richtig.', o: [['Felder bewässern', 1], ['Gemüse in Gewächshäusern anbauen', 1], ['Pflanzen züchten, die Trockenheit besser vertragen', 1], ['Böden düngen', 1], ['Neue Straßen auf Ackerland bauen', 0], ['Mehr Lebensmittel wegwerfen', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Jedes Jahr geht weltweit Ackerland verloren.', true], ['Heute muss kein Mensch auf der Welt mehr hungern.', false], ['Die Weltbevölkerung wächst noch einige Jahrzehnte weiter.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre das Problem. Ergänze den Text.', text: 'Die Zahl der Menschen {{wächst}}, aber Ackerland ist {{begrenzt}}. Außerdem geht Boden verloren, weil er abgetragen oder {{bebaut}} wird.' }
   ] },

 { id: 'st3', short: 'Was wächst wo?', title: 'Was wächst wo in Deutschland?', sub: 'Agrarregionen Deutschlands', tag: 'Quer durch Deutschland',
   album: ['img/boerde.jpg', 'Weizenfelder in der Börde'],
   auftrag: 'Jetzt geht es mit dem Traktor los – einmal quer durch Deutschland! Finde heraus, was in den verschiedenen Agrarregionen produziert wird.',
   notiz: `<p>Der Traktor brummt, Bodo hält die Nase in den Wind. „Riechst du das? Raps!“ Im <b>Thüringer Becken</b> rund um Erfurt liegen große, fruchtbare Felder. Hier wachsen vor allem <b>Weizen, Gerste und Raps</b>. Thüringens Betriebe sind besonders groß: Im Durchschnitt bewirtschaftet jeder Betrieb über 200 Hektar – in ganz Deutschland sind es nur rund 65 Hektar.</p>
   <p>In Deutschland gibt es rund <b>255 000 landwirtschaftliche Betriebe</b>. Sie bewirtschaften zusammen etwa <b>16,6 Millionen Hektar</b> – das ist fast die <b>Hälfte der Fläche Deutschlands</b>. Was wo angebaut wird, hängt von Klima, Boden und Relief ab: In der <b>Magdeburger Börde</b> gibt es besonders fruchtbare Böden für Weizen und Zuckerrüben. In der <b>Hallertau</b> wächst Hopfen, an der <b>Mosel</b> Wein, am <b>Bodensee</b> Obst und Gemüse. Im <b>Oberrheintal</b> ist es so warm, dass sogar Tabak wächst. In <b>Südoldenburg</b> werden sehr viele Schweine gehalten, und auf den <b>Halligen</b> und in den <b>Alpen</b> grasen Rinder und Schafe.</p>`,
   result: `<ul><li>Rund <b>255 000 Betriebe</b> bewirtschaften fast die <b>Hälfte</b> der Fläche Deutschlands.</li><li>Jede Agrarregion hat typische Produkte, z. B. <b>Weizen</b> in der Börde, <b>Hopfen</b> in der Hallertau, <b>Wein</b> an der Mosel.</li><li>Im <b>Thüringer Becken</b> wachsen vor allem Weizen, Gerste und Raps.</li></ul>`,
   figs: [deFig(['halligen', 'suedoldenburg', 'boerde', 'thueringen', 'mosel', 'oberrhein', 'hallertau', 'bodensee', 'alpen'], 'Tippe auf die Zahlen und lies, was in der Region produziert wird.', 'Die Lage der Regionen ist ungefähr eingezeichnet.'),
     picFig('img/boerde.jpg', 'Goldene Weizenfelder bis zum Horizont, dazwischen ein gelbes Rapsfeld', 'Weizen und Raps auf fruchtbaren Böden.', 'ki')],
   tasks: [
    { type: 'match', q: 'Was wird in der Region typischerweise produziert? Die Karte hilft dir.', rows: [['Magdeburger Börde', 'Weizen und Zuckerrüben'], ['Hallertau', 'Hopfen'], ['Moseltal', 'Wein'], ['Südoldenburg', 'Schweinemast'], ['Halligen', 'Weidewirtschaft (Fleisch, Milch)'], ['Oberrheintal', 'Tabak'], ['Bodenseeregion', 'Gemüse und Obst']], opts: ['Gemüse und Obst', 'Hopfen', 'Schweinemast', 'Tabak', 'Weidewirtschaft (Fleisch, Milch)', 'Wein', 'Weizen und Zuckerrüben'] },
    { type: 'multi', q: 'Was wächst vor allem im Thüringer Becken? Es sind mehrere Antworten richtig.', o: [['Weizen', 1], ['Gerste', 1], ['Raps', 1], ['Reis', 0], ['Bananen', 0], ['Hopfen', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Fast die Hälfte der Fläche Deutschlands wird landwirtschaftlich genutzt.', true], ['Thüringer Betriebe sind im Durchschnitt kleiner als in ganz Deutschland.', false], ['In der Magdeburger Börde gibt es besonders fruchtbare Böden.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum in Deutschland nicht überall dasselbe wächst. Ergänze den Text.', text: 'Was in einer Region angebaut wird, hängt vom {{Klima}}, vom {{Boden}} und vom {{Relief}} ab. Auf besonders fruchtbaren Böden wie in der Börde wächst vor allem {{Weizen}}.' }
   ] },

 { id: 'st4', bx: BX['st4'], short: 'Weide statt Acker', title: 'Weide statt Acker', sub: 'Alm und Hallig', tag: 'Quer durch Deutschland',
   album: ['img/alm.jpg', 'Kühe auf der Alm'],
   auftrag: 'Bodo will in die Berge und ans Meer. Finde heraus, warum dort fast nur Viehwirtschaft betrieben wird.',
   notiz: `<p>Erst geht es in den Süden, auf eine <b>Alm</b> in den Bayerischen Alpen. Bodo staunt: „So steil – da kippt ja jeder Traktor um!“ In den Alpen sind die Hänge sehr <b>steil</b>, große Maschinen können dort nicht fahren. Die <b>Bodenschicht ist dünn</b>, und es regnet relativ viel. Deshalb gibt es hier vor allem <b>Grünland</b>: Im Sommer treiben die Sennerinnen und Senner die Kühe auf die Bergwiesen, die Almen. Sie stehen früh auf, melken, machen Käse und mähen die Wiesen oft von Hand.</p>
   <p>Danach geht es ganz in den Norden, auf die <b>Hallig Hooge</b> im Wattenmeer. Halligen sind kleine Inseln ohne Deich. Bei Sturm werden die Weiden <b>überflutet</b> – nur die Häuser auf den künstlichen Hügeln, den Warften, bleiben trocken. Der Boden ist <b>salzig und weich</b>, schwere Maschinen würden einsinken, und das Grundwasser steht hoch. Auch hier gibt es deshalb fast nur <b>Weidewirtschaft</b> mit Rindern und Schafen. Fast alles, was die Menschen brauchen, kommt mit der Fähre. Im Winter kann es sehr einsam sein.</p>`,
   result: `<ul><li>In den <b>Alpen</b>: steile Hänge, dünne Bodenschicht, viel Niederschlag → Almwirtschaft.</li><li>Auf den <b>Halligen</b>: salzige, weiche Böden, hohes Grundwasser, Überflutung bei Sturm → Weidewirtschaft.</li><li>In beiden Gebieten ist Ackerbau kaum möglich, deshalb gibt es <b>Grünland und Viehwirtschaft</b>.</li></ul>`,
   figs: [tabsFig([
     { t: 'Alm', src: 'img/alm.jpg', cr: 'ki', alt: 'Braun-weiße Kühe auf einer steilen Bergwiese, dahinter eine Almhütte und Gipfel', h: 'Almwirtschaft in den Alpen', x: 'Steile Hänge und dünner Boden: Hier weiden im Sommer die Kühe.' },
     { t: 'Hallig', src: 'img/hallig.jpg', cr: 'ki', alt: 'Kühe auf einer flachen grünen Insel, ein Bauernhaus auf einem kleinen Hügel, ringsum Wattenmeer', h: 'Weidewirtschaft auf der Hallig', x: 'Das Haus steht auf einer Warft, damit es bei Sturmflut trocken bleibt.' }
   ], 'Tippe auf „Alm“ und „Hallig“.'), deFig(['halligen', 'alpen'], 'Tippe auf die Zahlen.', '')],
   tasks: [
    { type: 'sort', q: 'Welche Nachteile hat die Natur wo? Sortiere.', cats: ['in den Alpen', 'an der Nordseeküste'], items: [['sehr steiles Gelände', 0], ['dünne Bodenschicht', 0], ['relativ viel Niederschlag', 0], ['salzige und weiche Böden', 1], ['hoher Grundwasserspiegel', 1], ['Überflutung der Weiden bei Sturm', 1]] },
    { type: 'mc', q: 'Warum gibt es in den Alpen und auf den Halligen vor allem Weiden statt Äcker?', o: ['Die Natur macht Ackerbau dort kaum möglich.', 'Dort ist es zu heiß für Getreide.', 'Die Bauern dort mögen keine Felder.', 'Ackerbau ist dort verboten.'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Halligen sind kleine Inseln ohne Deich.', true], ['Auf der Alm stehen die Kühe das ganze Jahr im Stall.', false], ['Auf den Halligen kommen viele Waren mit der Fähre.', true], ['Warften sind künstliche Hügel, auf denen die Häuser stehen.', true]] },
    { type: 'gap', lv: 'p', q: 'Vergleiche Alm und Hallig. Ergänze den Text.', text: 'In den Alpen sind die Hänge zu {{steil}} für große Maschinen. Auf den Halligen ist der Boden {{salzig|weich}}, und bei Sturm werden die Weiden {{überflutet}}. Deshalb gibt es in beiden Gebieten vor allem {{Weidewirtschaft|Viehwirtschaft|Grünland}}.' }
   ] },

 { id: 'st5', short: 'Agrarlandschaften', title: 'Ein buntes Bild', sub: 'Agrarlandschaften in Deutschland', tag: 'Quer durch Deutschland',
   album: ['img/weinberg.jpg', 'Weinberge an Saale und Unstrut'],
   auftrag: 'Auf dem Rückweg nach Thüringen fährt Bodo durch ganz unterschiedliche Landschaften. Finde heraus, welche Wirtschaftsform wo typisch ist.',
   notiz: `<p>Deutschlands Agrarlandschaften sind ein buntes Bild: Auf großen Ebenen wachsen Getreidefelder, an steilen Flusshängen Weinreben, an der Küste grasen Kühe. Die Landwirtinnen und Landwirte nutzen aus, dass jede Pflanze andere Ansprüche an Boden und Klima hat. Auch die Menschen spielen eine Rolle: Gemüse wird gern in der Nähe großer Städte angebaut, weil es frisch zu den Kunden muss.</p>
   <ul><li><b>Grünland</b> (Wiesen und Weiden): Marschen an der Küste, Flussniederungen an Elbe und Weser, Alpenvorland</li><li><b>Ackerbau</b>: Börden und Becken mit fruchtbaren Böden, z. B. die Magdeburger Börde, das <b>Thüringer Becken</b> und die Leipziger Bucht</li><li><b>Gemüseanbau</b>: im Umland großer Städte, am Bodensee</li><li><b>Weinbau</b>: an sonnigen Hängen entlang von Rhein, Mosel, Main – und an <b>Saale und Unstrut</b>. Das ist das nördlichste Qualitätsweinanbaugebiet Deutschlands, ein Teil liegt in Thüringen.</li><li><b>Obstanbau</b>: Altes Land bei Hamburg, Bodensee, Oberrheintal</li><li><b>Hopfenanbau</b>: Hallertau, Bodenseeregion, Saalegebiet</li><li><b>Wald</b> (Forstwirtschaft): in den Mittelgebirgen wie Harz, Schwarzwald oder <b>Thüringer Wald</b></li></ul>`,
   result: `<ul><li><b>Ackerbau</b> in Börden und Becken, <b>Grünland</b> an der Küste und im Alpenvorland, <b>Wald</b> in den Mittelgebirgen.</li><li><b>Wein</b> an sonnigen Flusshängen, <b>Obst</b> im Alten Land und am Bodensee, <b>Gemüse</b> nahe der Städte.</li><li>In Thüringen: Ackerbau im Thüringer Becken, Wein an Saale und Unstrut, Wald im Thüringer Wald.</li></ul>`,
   figs: [tabsFig([
     { t: 'Wein', src: 'img/weinberg.jpg', cr: 'ki', alt: 'Weinberge mit Terrassen an einem sonnigen Hang über einem Fluss', h: 'Weinbau', x: 'Weinreben brauchen viel Sonne. Deshalb stehen sie an Hängen, die nach Süden zeigen.' },
     { t: 'Obst', src: 'img/obst.jpg', cr: 'ki', alt: 'Apfelbäume voller roter Äpfel in langen Reihen', h: 'Obstanbau', x: 'Im Alten Land bei Hamburg wachsen vor allem Äpfel und Kirschen.' },
     { t: 'Gemüse', src: 'img/gemuese.jpg', cr: 'ki', alt: 'Gemüsefelder mit Salat und Kohl in Reihen, im Hintergrund eine Stadt', h: 'Gemüseanbau', x: 'Gemüse muss frisch verkauft werden, deshalb wächst es oft nahe großer Städte.' },
     { t: 'Hopfen', src: 'img/hopfen.jpg', cr: 'ki', alt: 'Hohe Hopfenranken an Drahtgerüsten', h: 'Hopfenanbau', x: 'Hopfen rankt an bis zu sieben Meter hohen Gerüsten. Man braucht ihn zum Bierbrauen.' }
   ], 'Tippe auf die Namen.'), deFig(['altesland', 'thueringen', 'saaleunstrut', 'hallertau', 'bodensee'], 'Tippe auf die Zahlen.', '')],
   tasks: [
    { type: 'match', q: 'Welche Wirtschaftsform ist hier typisch?', rows: [['Thüringer Becken', 'Ackerbau'], ['Saale und Unstrut', 'Weinbau'], ['Altes Land', 'Obstanbau'], ['Hallertau', 'Hopfenanbau'], ['Thüringer Wald', 'Forstwirtschaft'], ['Marschen an der Küste', 'Grünland']], opts: ['Ackerbau', 'Forstwirtschaft', 'Grünland', 'Hopfenanbau', 'Obstanbau', 'Weinbau'] },
    { type: 'mc', q: 'Warum wird Gemüse oft in der Nähe großer Städte angebaut?', o: ['Weil es frisch zu den Kunden muss.', 'Weil es in Städten mehr regnet.', 'Weil der Boden dort am fruchtbarsten ist.', 'Weil Gemüse keine Sonne braucht.'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Saale-Unstrut ist das nördlichste Qualitätsweinanbaugebiet Deutschlands.', true], ['Weinreben wachsen am besten an schattigen Nordhängen.', false], ['In den Mittelgebirgen gibt es viel Wald.', true]] },
    { type: 'gap', lv: 'p', q: 'Beschreibe die Agrarlandschaften Thüringens. Ergänze den Text.', text: 'Im Thüringer {{Becken}} wird vor allem Ackerbau betrieben. An Saale und Unstrut wächst {{Wein}}. Im Thüringer Wald gibt es vor allem {{Wald|Forstwirtschaft}}.' }
   ] },

 { id: 'st6', short: 'Schweine', title: 'Schweine in der Massentierhaltung', sub: 'Intensive Tierhaltung', tag: 'Im Stall',
   album: ['img/schweinestall_foto.jpg', 'Schweine im Maststall'],
   auftrag: 'Bodo besucht einen großen Schweinestall in Südoldenburg. Finde heraus, wie es den Tieren in der Massentierhaltung geht.',
   notiz: `<p>Im Stall ist es warm und laut. Hunderte Schweine stehen dicht an dicht auf Spaltenboden. Bodo zieht die Ohren an: „So viele Schweine auf einmal habe ich noch nie gesehen!“</p>
   <p>In der <b>intensiven Tierhaltung</b>, auch <b>Massentierhaltung</b> genannt, leben sehr viele Tiere auf engem Raum. Sie sollen schnell wachsen, damit Fleisch billig verkauft werden kann. In Deutschland gab es im November 2026 noch rund <b>20,4 Millionen Schweine</b>. Die Zahl der Betriebe mit Schweinen geht seit Jahren stark zurück – die übrigen Betriebe werden immer größer.</p>
   <p>Die Enge macht die Tiere krank: Weil sie <b>wenig Bewegungsfreiheit</b> haben, bilden sich ihre <b>Muskeln zurück</b>, und es kommt zu <b>Bewegungsstörungen</b>. Die Schweine langweilen sich, ihr <b>Sozialverhalten verändert sich</b> – sie beißen sich zum Beispiel gegenseitig in die Ringelschwänze. Deshalb werden oft die <b>Zähne abgeschliffen</b> oder die <b>Schwänze gekürzt</b>. Auf engem Raum verbreiten sich <b>Infektionskrankheiten</b> schnell, dagegen bekommen die Tiere <b>Antibiotika</b> oder Schmerzmittel.</p>
   <p>Wir Menschen essen viel Fleisch: 2025 waren es in Deutschland im Durchschnitt <b>54,9 kg pro Person</b>, davon mehr als die Hälfte Schweinefleisch. Die Deutsche Gesellschaft für Ernährung empfiehlt nur rund <b>15 kg</b> im Jahr.</p>`,
   result: `<ul><li>In der Massentierhaltung leben sehr viele Tiere auf engem Raum.</li><li>Folgen: Muskelrückbildung, Bewegungsstörungen, verändertes Sozialverhalten, Infektionen → Schwänze kürzen, Zähne abschleifen, Antibiotika.</li><li>In Deutschland isst jeder Mensch im Schnitt fast <b>55 kg Fleisch</b> im Jahr – empfohlen sind rund 15 kg.</li></ul>`,
   figs: [picFig('img/schweinestall.jpg', 'Viele rosa Schweine dicht gedrängt in einem großen Stall mit Spaltenboden', 'In einem großen Maststall.', 'ki'),
     statFig([['20,4 Mio.', 'Schweine in Deutschland (November 2026)'], ['54,9 kg', 'Fleisch isst jeder Mensch in Deutschland pro Jahr (2025)'], ['15 kg', 'Fleisch pro Jahr empfiehlt die Deutsche Gesellschaft für Ernährung']], 'Quellen: Statistisches Bundesamt (Dezember 2026), Bundesinformationszentrum Landwirtschaft (2026), Umweltbundesamt.')],
   tasks: [
    { type: 'match', q: 'Wie hängen die Folgen zusammen? Ordne jeder Ursache die Folge zu.', rows: [['wenig Bewegungsfreiheit', 'Muskelrückbildung und Bewegungsstörungen'], ['Langeweile und Enge', 'Tiere beißen sich in die Ringelschwänze'], ['Tiere beißen sich', 'Zähne abschleifen, Schwänze kürzen'], ['viele Tiere auf engem Raum', 'Infektionskrankheiten'], ['Infektionskrankheiten', 'Gabe von Antibiotika']], opts: ['Gabe von Antibiotika', 'Infektionskrankheiten', 'Muskelrückbildung und Bewegungsstörungen', 'Tiere beißen sich in die Ringelschwänze', 'Zähne abschleifen, Schwänze kürzen'] },
    { type: 'multi', q: 'Was bräuchten Schweine, damit es ihnen besser geht? Es sind mehrere Antworten richtig.', o: [['mehr Platz', 1], ['Stroh zum Spielen und Wühlen', 1], ['Auslauf im Freien', 1], ['Kontakt zu anderen Schweinen', 1], ['Rückzugsmöglichkeiten', 1], ['noch mehr Tiere pro Stall', 0], ['mehr Antibiotika', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Die Zahl der Betriebe mit Schweinen nimmt in Deutschland ab.', true], ['In Deutschland wird im Schnitt mehr Fleisch gegessen als empfohlen.', true], ['Die meisten gegessenen Fleischsorten in Deutschland stammen vom Rind.', false]] },
    { type: 'gap', lv: 'p', q: 'Was kannst du als Verbraucher tun? Ergänze den Text.', text: 'Ich kann beim Einkauf auf {{Bio}}-Siegel und die Haltungsform achten, {{regional}} einkaufen und insgesamt {{weniger}} Fleisch essen.' }
   ] },

 { id: 'st7', short: 'Intensiv oder öko?', title: 'Intensiv oder ökologisch?', sub: 'Formen der Tierhaltung', tag: 'Im Stall',
   album: ['img/bioschweine.jpg', 'Schweine mit Auslauf auf dem Biohof'],
   auftrag: 'Zum Vergleich besucht Bodo einen Biohof. Finde heraus, was ökologische und intensive Tierhaltung unterscheidet – und wie man das beim Einkaufen erkennt.',
   notiz: `<p>Auf dem Biohof wühlen die Schweine im Stroh und laufen draußen herum. Bodo darf sogar mitrennen. „Hier gefällt es mir!“, bellt er.</p>
   <p>In der <b>ökologischen Landwirtschaft</b> gelten strenge Regeln: Die Tiere müssen <b>Auslauf</b> haben und sollen ihr natürliches Verhalten ausleben können. Die Zahl der Tiere ist <b>an die Fläche gebunden</b> – ein Hof darf nur so viele Tiere halten, wie er Futter anbauen und Mist auf seinen Feldern verteilen kann. Vorbeugend Medikamente zu geben, ist verboten. Dafür sind die Erträge niedriger und die Produkte teurer. 2025 wurden in Deutschland <b>11,4 Prozent</b> der landwirtschaftlichen Fläche ökologisch bewirtschaftet. Ziel der Bundesregierung sind <b>30 Prozent bis 2030</b>.</p>
   <p>Beim Einkaufen hilft das <b>Haltungsform</b>-Zeichen auf Fleisch und Milch. Es hat fünf Stufen: <b>1 Stall</b> (gesetzlicher Mindeststandard), <b>2 Stall+Platz</b>, <b>3 Frischluftstall</b>, <b>4 Auslauf/Weide</b> und <b>5 Bio</b>. Erst ab Stufe 3 geht es den Tieren deutlich besser. Ein verpflichtendes staatliches Kennzeichen für Schweinefleisch wurde schon mehrmals verschoben – zuletzt auf Oktober 2027.</p>`,
   result: `<ul><li><b>Ökologische Tierhaltung</b>: Auslauf, artgerechte Haltung, Tierzahl an die Fläche gebunden – aber geringere Erträge.</li><li><b>Intensive Tierhaltung</b>: hohe Erträge und billiges Fleisch – aber Tiere und Umwelt leiden.</li><li>Die <b>Haltungsform</b> 1 bis 5 zeigt, wie die Tiere gehalten wurden. 2025 waren 11,4 % der Fläche öko.</li></ul>`,
   figs: [picFig('img/bioschweine.jpg', 'Schweine wühlen auf einer Wiese mit Stroh, im Hintergrund ein offener Stall', 'Auf dem Biohof haben die Schweine Auslauf.', 'ki'),
     barsFig('Haltungsform: die fünf Stufen', [['1 Stall', 1, '#c0392b', 'gesetzlicher Mindeststandard'], ['2 Stall+Platz', 2, '#e07b1f', 'etwas mehr Platz'], ['3 Frischluftstall', 3, '#e6b91e', 'mehr Platz und frische Luft'], ['4 Auslauf/Weide', 4, '#90c226', 'Auslauf ins Freie'], ['5 Bio', 5, '#3f7d3a', 'nach EU-Öko-Verordnung']], '', 'Quelle: Verbraucherzentrale (Dezember 2026). Je höher die Stufe, desto besser die Haltung.', 6.5)],
   tasks: [
    { type: 'match', q: 'Verbinde die Satzteile zu richtigen Aussagen.', rows: [['Mit der intensiven Tierhaltung …', '… erzielen die Landwirte höhere Erträge.'], ['Beim Biolandbau …', '… geht es auch um die Art der Erzeugung.'], ['Krankheiten vorbeugende Medikamente …', '… sind in der Massentierhaltung erlaubt.'], ['In der ökologischen Landwirtschaft …', '… ist ein Auslauf für die Tiere vorgeschrieben.'], ['Artgerechte Tierhaltung …', '… ist ein wichtiges Ziel der ökologischen Landwirtschaft.'], ['Den größten Umsatz …', '… erzielen Produkte aus konventioneller Landwirtschaft.'], ['In der artgerechten Tierhaltung …', '… sollen die Tiere ihr natürliches Verhalten ausleben können.'], ['Die Zahl der Tiere auf einem Biohof …', '… ist an die Fläche gebunden.']], opts: ['… erzielen die Landwirte höhere Erträge.', '… erzielen Produkte aus konventioneller Landwirtschaft.', '… geht es auch um die Art der Erzeugung.', '… ist an die Fläche gebunden.', '… ist ein Auslauf für die Tiere vorgeschrieben.', '… ist ein wichtiges Ziel der ökologischen Landwirtschaft.', '… sind in der Massentierhaltung erlaubt.', '… sollen die Tiere ihr natürliches Verhalten ausleben können.'] },
    { type: 'order', q: 'Ordne die Haltungsformen von der niedrigsten Stufe (1) bis zur höchsten (5).', items: ['Stall', 'Stall+Platz', 'Frischluftstall', 'Auslauf/Weide', 'Bio'] },
    { type: 'sort', q: 'Vorteil oder Nachteil? Sortiere für die ökologische Tierhaltung.', cats: ['Vorteil', 'Nachteil'], items: [['Tierwohl und artgerechte Haltung', 0], ['Schutz von Boden und Wasser', 0], ['Auslauf für die Tiere', 0], ['geringere Erträge', 1], ['höhere Preise im Laden', 1], ['braucht mehr Fläche', 1]] },
    { type: 'gap', lv: 'p', q: 'Löse das Lösungswort aus dem Arbeitsblatt: Was ist das wichtigste Ziel der ökologischen Tierhaltung?', text: 'Das Lösungswort heißt: {{Tierwohl}}' }
   ] },

 { id: 'st8', short: 'Tierhaltung und Umwelt', title: 'Massentierhaltung und Umwelt', sub: 'Die Grenzen des Planeten', tag: 'Im Stall',
   album: ['img/soja_foto.jpg', 'Sojafelder am Rand des Regenwaldes'],
   auftrag: 'Zurück auf dem Hof fragt Bodo: Was hat der Schweinestall eigentlich mit dem Grundwasser, dem Klima und dem Regenwald zu tun? Finde es heraus.',
   notiz: `<p>„Die vielen Tiere müssen ja auch fressen – und sie machen ganz schön viel Mist“, überlegt Bodo. Genau da liegt das Problem.</p>
   <ul><li><b>Gülle:</b> In großen Ställen entsteht mehr Gülle, als die Felder in der Nähe brauchen. Werden die Felder überdüngt, sammelt sich Stickstoff im Boden.</li>
   <li><b>Nitrat:</b> Mikroorganismen im Boden wandeln den Stickstoff in Nitrat um. Das gelangt ins <b>Grundwasser</b>, aus dem wir unser Trinkwasser gewinnen. In Gegenden mit viel Landwirtschaft liegt etwa jede vierte Messstelle über dem Grenzwert von 50 mg pro Liter.</li>
   <li><b>Biogas:</b> Gülle kann auch in einer <b>Biogasanlage</b> vergoren werden. Daraus entstehen Strom und Wärme.</li>
   <li><b>Methan:</b> Rinder bilden beim Verdauen das Treibhausgas Methan. In Deutschland stammen rund <b>drei Viertel</b> des Methans aus der Landwirtschaft. Methan erwärmt das Klima viel stärker als CO₂.</li>
   <li><b>Futterflächen:</b> Für das Tierfutter wird viel <b>Soja</b> angebaut, oft in Südamerika. Dafür werden Regenwald und Savanne abgeholzt. Diese Flächen fehlen dann für Nahrungsmittel – Futter und Nahrung konkurrieren um den Platz.</li>
   <li><b>Wasser:</b> Für den Anbau des Tierfutters wird sehr viel Wasser gebraucht.</li></ul>`,
   result: `<ul><li><b>Gülle</b> → Überdüngung → <b>Nitrat</b> im Grundwasser.</li><li><b>Methan</b> aus den Mägen der Rinder heizt das Klima auf – drei Viertel des Methans in Deutschland stammt aus der Landwirtschaft.</li><li>Für <b>Soja</b>-Futter wird in Südamerika Regenwald gerodet. Futter und Nahrung konkurrieren um die Flächen.</li></ul>`,
   figs: [picFig('img/soja.jpg', 'Riesige Sojafelder, am Rand ein Streifen Regenwald, im Vordergrund Baumstümpfe', 'Sojafelder für Tierfutter, wo früher Regenwald war.', 'ki'),
     statFig([['jede 4.', 'Messstelle in Agrargebieten: Nitrat über dem Grenzwert'], ['76 %', 'des Methans in Deutschland stammen aus der Landwirtschaft (2025)'], ['8,2 %', 'aller Treibhausgase Deutschlands kommen aus der Landwirtschaft (2025)']], 'Quelle: Umweltbundesamt (2026).'),
     picFig('img/biogas.jpg', 'Biogasanlage mit zwei grünen Kuppeln am Rand eines Rapsfeldes', 'In einer Biogasanlage wird aus Gülle und Pflanzen Strom und Wärme.', 'ki')],
   tasks: [
    { type: 'match', q: 'Welche Folge hat die Massentierhaltung für die Umwelt?', rows: [['Gülle', 'Überdüngung der Felder'], ['Nitrat', 'belastet das Grundwasser'], ['Methan', 'heizt das Klima auf'], ['Soja für Tierfutter', 'Abholzung von Regenwald'], ['Futteranbau', 'sehr hoher Wasserverbrauch']], opts: ['Abholzung von Regenwald', 'belastet das Grundwasser', 'heizt das Klima auf', 'sehr hoher Wasserverbrauch', 'Überdüngung der Felder'] },
    { type: 'order', q: 'Wie kommt das Nitrat ins Trinkwasser? Bringe die Sätze in die richtige Reihenfolge.', items: ['In großen Ställen entsteht viel Gülle.', 'Die Gülle wird auf die Felder gebracht – mehr, als die Pflanzen brauchen.', 'Mikroorganismen wandeln den Stickstoff im Boden in Nitrat um.', 'Das Nitrat sickert ins Grundwasser.', 'Aus dem Grundwasser wird Trinkwasser gewonnen.'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Methan entsteht bei der Verdauung von Rindern.', true], ['Für Tierfutter wird in Südamerika Regenwald gerodet.', true], ['Die Landwirtschaft hat keinen Einfluss auf das Klima.', false]] },
    { type: 'gap', lv: 'p', q: 'Erkläre die Flächenkonkurrenz. Ergänze den Text.', text: 'Auf vielen Feldern wächst {{Futter}} für Tiere statt Nahrung für Menschen. Für den Sojaanbau wird in Südamerika {{Regenwald}} gerodet.' }
   ] },

 { id: 'bonus1', short: 'Bonus: Welt auf dem Brot', title: 'Bonus: Die ganze Welt auf dem Brot', sub: 'Woher kommen die Zutaten?', bonus: 1, tag: 'Bonus',
   album: ['img/schokocreme.jpg', 'Zutaten der Nuss-Schoko-Creme'],
   auftrag: 'Beim Frühstück schaut Bodo auf das Glas mit Nuss-Schoko-Creme: Woher kommen eigentlich die Zutaten? Und wer verdient an einer Banane?',
   notiz: `<p>Eine bekannte <b>Nuss-Schoko-Creme</b> besteht vor allem aus Zucker, Palmöl, Haselnüssen, Magermilchpulver und Kakao. Die Zutaten kommen von verschiedenen Kontinenten: Die meisten <b>Haselnüsse</b> stammen aus der <b>Türkei</b>, <b>Kakao</b> aus <b>Westafrika</b> und Südamerika, <b>Palmöl</b> aus <b>Südostasien</b>. Nur Magermilchpulver und Verpackung kommen meist aus der Nähe der Fabrik. Damit die Creme das ganze Jahr verkauft werden kann, werden Haselnüsse auch auf der Südhalbkugel angebaut, z. B. in Chile – dort ist Erntezeit, wenn bei uns Winter ist.</p>
   <p>Auch bei der <b>Banane</b> lohnt ein genauer Blick. Ein Beispiel aus dem Lehrbuch zeigt, wie sich der Preis aufteilt: Der größte Teil geht an den <b>Einzelhandel</b> (42 %), den Großhandel und den Transport. Die <b>Arbeiterinnen und Arbeiter</b> auf der Plantage bekommen nur etwa <b>4 %</b>. Produkte mit dem <b>Fairtrade</b>-Siegel garantieren den Bauern einen Mindestpreis.</p>`,
   result: `<ul><li>Die Zutaten einer Nuss-Schoko-Creme kommen aus der <b>ganzen Welt</b>: Haselnüsse aus der Türkei, Kakao aus Westafrika, Palmöl aus Südostasien.</li><li>Am Preis einer Banane verdienen vor allem <b>Handel und Transport</b>, die Plantagenarbeiter nur wenig.</li><li><b>Fairtrade</b> sorgt für faire Mindestpreise.</li></ul>`,
   figs: [picFig('img/schokocreme.jpg', 'Ein Glas Nuss-Schoko-Creme, daneben Haselnüsse, Kakaobohnen, Palmfrüchte, Zucker und Milchpulver', 'Zutaten aus aller Welt.', 'ki'),
     barsFig('Wer bekommt wie viel vom Bananenpreis?', [['Einzelhandel', 42, '#8a6d4a'], ['Großhandel', 15, '#a08a6a'], ['Schiffstransport', 10, '#4a90c8'], ['Entladen, Transport', 10, '#6fa8c9'], ['Steuern, Zoll', 9, '#999'], ['Plantagenbesitzer', 7, '#e6b91e'], ['Verladung', 3, '#bbb'], ['Arbeiter', 4, '#c0392b']], '%', 'Beispielrechnung aus dem Lehrbuch (Westermann). Die genauen Anteile schwanken.', 45)],
   tasks: [
    { type: 'match', q: 'Woher kommt die Zutat meistens?', rows: [['Haselnüsse', 'Türkei'], ['Kakao', 'Westafrika'], ['Palmöl', 'Südostasien'], ['Magermilchpulver', 'aus der Nähe der Fabrik']], opts: ['aus der Nähe der Fabrik', 'Südostasien', 'Türkei', 'Westafrika'] },
    { type: 'mc', q: 'Wer bekommt im Beispiel den kleinsten Teil vom Bananenpreis?', o: ['die Arbeiter auf der Plantage', 'der Einzelhandel', 'der Großhandel', 'der Schiffstransport'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Haselnüsse werden auch auf der Südhalbkugel angebaut, damit es das ganze Jahr frische gibt.', true], ['Das Fairtrade-Siegel garantiert den Bauern einen Mindestpreis.', true], ['Alle Zutaten der Nuss-Schoko-Creme kommen aus Deutschland.', false]] }
   ] },

 { id: 'bonus2', short: 'Bonus: Essen der Zukunft', title: 'Bonus: Essen der Zukunft', sub: 'Pflanzenfleisch und Insektenburger?', bonus: 1, tag: 'Bonus',
   album: ['img/vertical.jpg', 'Salat aus der Stadtfarm'],
   auftrag: 'Zum Schluss träumt Bodo von der Zukunft: Was essen wir in 30 Jahren? Lerne neue Ideen kennen und wäge ab, was dafür und dagegen spricht.',
   notiz: `<p>Forscherinnen und Forscher überlegen, wie wir in Zukunft alle Menschen ernähren können, ohne die Umwelt zu zerstören. Einige Ideen:</p>
   <ul><li><b>Insekten:</b> Mehlwürmer oder Grillen enthalten viel Eiweiß. Sie brauchen wenig Platz und Futter und erzeugen kaum Treibhausgase. In der EU dürfen einige Insekten seit 2021 als Lebensmittel verkauft werden. Viele Menschen in Europa ekeln sich aber davor.</li>
   <li><b>Fleisch aus Pflanzen:</b> Burger und Würstchen aus Soja, Erbsen oder Weizen, die wie Fleisch schmecken sollen.</li>
   <li><b>Fleisch aus Zellkulturen:</b> Fleisch, das im Labor aus wenigen Tierzellen wächst. Dafür muss kein Tier geschlachtet werden. Es ist aber noch sehr teuer und kaum zu kaufen.</li>
   <li><b>Vertical Farming (Stadtfarmen):</b> Salat und Kräuter wachsen in Hallen in vielen Stockwerken übereinander, unter LED-Licht. Das spart Fläche und Wasser, braucht aber viel Strom.</li>
   <li><b>Algenfarmen:</b> Algen wachsen schnell und sind sehr nahrhaft.</li></ul>`,
   result: `<ul><li>Neue Ideen: <b>Insekten</b>, <b>Pflanzenfleisch</b>, <b>Fleisch aus Zellkulturen</b>, <b>Stadtfarmen</b> und <b>Algen</b>.</li><li>Jede Idee hat Vor- und Nachteile, z. B. wenig Treibhausgase, aber Ekel oder hoher Strombedarf.</li></ul>`,
   figs: [tabsFig([
     { t: 'Insekten', src: 'img/insekten.jpg', cr: 'ki', alt: 'Ein Burger mit einem Patty aus Insekten, daneben eine Schale mit gerösteten Mehlwürmern', h: 'Insekten', x: 'Viel Eiweiß, wenig Platzbedarf – aber viele ekeln sich.' },
     { t: 'Stadtfarm', src: 'img/vertical.jpg', cr: 'ki', alt: 'Salatpflanzen wachsen in vielen Regalen übereinander unter lila LED-Licht', h: 'Vertical Farming', x: 'Spart Fläche und Wasser, braucht aber viel Strom.' }
   ], 'Tippe auf die Namen.')],
   tasks: [
    { type: 'match', q: 'Was ist was?', rows: [['Fleisch aus Zellkulturen', 'wächst im Labor aus Tierzellen'], ['Vertical Farming', 'Pflanzen wachsen in Stockwerken unter LED-Licht'], ['Pflanzenfleisch', 'Burger aus Soja oder Erbsen'], ['Insekten', 'Mehlwürmer und Grillen als Eiweißquelle']], opts: ['Burger aus Soja oder Erbsen', 'Mehlwürmer und Grillen als Eiweißquelle', 'Pflanzen wachsen in Stockwerken unter LED-Licht', 'wächst im Labor aus Tierzellen'] },
    { type: 'sort', q: 'Insekten als Nahrung: Was spricht dafür, was dagegen?', cats: ['pro', 'contra'], items: [['enthalten viel Eiweiß', 0], ['brauchen wenig Platz und Futter', 0], ['erzeugen kaum Treibhausgase', 0], ['vermehren sich schnell', 0], ['viele Menschen in Europa ekeln sich', 1], ['ungewohnt im Geschmack', 1]] },
    { type: 'multi', q: 'Welche Vorteile hat Vertical Farming? Es sind mehrere Antworten richtig.', o: [['spart Fläche', 1], ['spart Wasser', 1], ['Ernte das ganze Jahr', 1], ['braucht keinen Strom', 0], ['Pflanzen brauchen kein Licht', 0]] }
   ] },

 { id: 'final', short: 'Traktor-Führerschein', title: 'Die Prüfung zum Traktor-Führerschein', sub: 'Zeig, was du gelernt hast', final: 1, tag: 'Prüfung',
   auftrag: 'Zurück auf dem Hof im Thüringer Becken: Beantworte die Fragen und hol dir deinen Traktor-Führerschein!',
   figs: [deFig(['thueringen', 'boerde', 'hallertau', 'mosel', 'suedoldenburg', 'halligen'], 'Erinnerst du dich? Tippe auf die Zahlen.', 'Unsere Reise durch Deutschland.')],
   tasks: [
    { type: 'match', q: 'Was passt zusammen?', rows: [['Nassreisanbau', 'Südostasien'], ['Hallertau', 'Hopfen'], ['Hallig', 'Weidewirtschaft'], ['Thüringer Becken', 'Ackerbau'], ['Südoldenburg', 'Schweinemast'], ['Saale-Unstrut', 'Weinbau']], opts: ['Ackerbau', 'Hopfen', 'Schweinemast', 'Südostasien', 'Weidewirtschaft', 'Weinbau'] },
    { type: 'mc', q: 'Was zeigt die agronomische Trockengrenze?', o: ['bis wohin genug Regen für den Ackerbau fällt', 'wo es zu kalt für Ackerbau ist', 'die Grenze zwischen zwei Ländern', 'wo die Wüste anfängt zu regnen'], a: 0 },
    { type: 'order', q: 'Ordne die Haltungsformen von 1 bis 5.', items: ['Stall', 'Stall+Platz', 'Frischluftstall', 'Auslauf/Weide', 'Bio'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['In den Alpen gibt es vor allem Grünland, weil die Hänge zu steil für Äcker sind.', true], ['Nitrat aus Gülle kann ins Grundwasser gelangen.', true], ['In der ökologischen Landwirtschaft dürfen beliebig viele Tiere auf einem Hof leben.', false], ['Fast die Hälfte Deutschlands wird landwirtschaftlich genutzt.', true]] },
    { type: 'sort', q: 'Intensive oder ökologische Tierhaltung?', cats: ['intensiv', 'ökologisch'], items: [['hohe Erträge, billiges Fleisch', 0], ['viele Tiere auf engem Raum', 0], ['vorbeugende Medikamente erlaubt', 0], ['Auslauf vorgeschrieben', 1], ['Tierzahl an die Fläche gebunden', 1], ['Haltungsform 5', 1]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, wie Massentierhaltung dem Klima schadet. Ergänze den Text.', text: 'Rinder bilden beim Verdauen das Treibhausgas {{Methan}}. Für Tierfutter aus {{Soja}} wird in Südamerika Regenwald gerodet.' }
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
  if (!done(s)) { box.className = 'result locked'; box.innerHTML = `<div><b>Das hast du herausgefunden</b><span>Löse alle Aufgaben dieser Station – dann erscheint hier dein Ergebnis mit Bodos Stempel.</span></div>`; return; }
  if (s.final) {
    const miss = ST.filter(x => !x.final && !x.bonus && !done(x)).map(x => NUM(x));
    if (miss.length) { box.className = 'result locked'; box.innerHTML = `<div><b>Fast geschafft!</b><span>Du hast die Prüfung bestanden. Für deinen Traktor-Führerschein fehlen dir noch die Stempel von Station ${miss.join(', ')}.</span></div>`; return; }
    box.className = 'result open'; window.lwFertig&&lwFertig(); box.innerHTML = `<div class="finwrap">${diplomHTML()}</div>`; bindDiplom(); return;
  }
  box.className = 'result open'; box.innerHTML = `<div class="rtext"><h3>Das hast du herausgefunden</h3>${s.result}</div>${albumPic(s)}${STAMP(true)}`;
}
const albumPic = s => s.album ? `<figure class="apic"><img src="${s.album[0]}" alt="${s.album[1]}" onerror="this.parentNode.classList.add('noimg')"><figcaption>${s.album[1]}</figcaption></figure>` : '';
function diplomHTML() {
  let name = store.get('name', '');
  const d = new Date(), dat = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  const pics = ST.filter(s => s.album && done(s));
  return `<div class="belohn"><img src="img/belohnung.jpg" alt="Gemalter Traktor mit Hofhund Bodo im Abendlicht auf einem Feld" onerror="this.parentNode.classList.add('noimg')"><div class="bl"><span>Geschafft!</span><small>Du bist einmal quer durch Deutschland und um die Welt gefahren.</small></div></div><div class="diplom album"><div class="dframe"><p class="dsmall">Klasse 7 · Geografie</p><h3>Traktor-Führerschein</h3>
  <input id="dname" class="dname" placeholder="Schreibe hier deinen Namen" value="${String(name).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}" aria-label="Dein Name">
  <p>ist mit Hofhund Bodo durch die <b>Landwirtschaft in Deutschland und der Welt</b> gefahren und hat alle Prüfungen bestanden.</p>
  <div class="agrid">${pics.map(s => `<figure><img src="${s.album[0]}" alt="${s.album[1]}" onerror="this.style.visibility='hidden'"><figcaption><b>${NUM(s)}</b> ${s.album[1]}</figcaption></figure>`).join('')}</div>
  <p class="dsmall">${totalStars()} von ${ST.length * 3} Sternen · ${dat}</p></div>
  <div class="acts"><button class="btn" id="dprint">Führerschein drucken</button></div></div>`;
}
function bindDiplom() {
  const n = $('#dname'); if (n) n.oninput = () => store.set('name', n.value);
  const p = $('#dprint'); if (p) p.onclick = () => { try { window.print(); } catch (e) { } };
}
function startView() {
  $('#hero').hidden = false;
  const next = ST.findIndex(s => !done(s) && !s.bonus);
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Mit dem Traktor unterwegs</h2><p>Mit <b>Hofhund Bodo</b> startest du auf einem Hof im <b>Thüringer Becken</b>. Ihr schaut euch an, wie Landwirtschaft auf der ganzen Welt funktioniert, fahrt quer durch Deutschlands Agrarregionen und besucht Schweineställe und einen Biohof. An jeder Station bekommst du einen <b>Forscherauftrag</b>. Für jede geschaffte Station gibt es Bodos <b>Stempel</b> – und am Ende deinen <b>Traktor-Führerschein</b>.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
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
