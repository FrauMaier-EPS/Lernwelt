{
/* ================= Grundlagen ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('med_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('med_' + k, JSON.stringify(v)); } catch (e) {} }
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

/* ================= Olivenbauer Nikos ================= */
function nikosFig(txt) { return root => { root.innerHTML = `<div class="kidcard"><span class="kid big"><b>N</b><img src="img/nikos.jpg" alt="" onerror="this.remove()"></span><div><b>Nikos</b><span>Olivenbauer auf Kreta</span><p>${txt}</p></div></div>`; return ''; }; }

/* ================= Klimadiagramme ================= */
const KLIMA = {
  malaga: { n: 'Málaga', land: 'Spanien', hm: 7, lage: '37° N / 4° W', T: 18.7, N: 512, t: [12.4, 13.0, 14.7, 16.6, 19.6, 23.3, 25.8, 26.5, 23.7, 19.7, 15.7, 13.3], p: [62, 50, 66, 41, 23, 4, 0, 3, 25, 61, 79, 88] },
  erfurt: { n: 'Erfurt', land: 'Deutschland', hm: 316, lage: '51° N / 11° O', T: 9.1, N: 537, t: [0, 1.1, 4.4, 8.9, 12.8, 16.1, 18.3, 18.3, 13.9, 9.4, 4.4, 1.1], p: [25, 23, 36, 36, 64, 56, 81, 58, 46, 38, 41, 33] },
  palma: { n: 'Palma (Mallorca)', land: 'Spanien', hm: 5, lage: '40° N / 3° O', T: 16.6, N: 438, t: [10.3, 10.4, 12.0, 13.6, 17.0, 21.2, 24.0, 24.6, 21.8, 18.3, 14.1, 11.4], p: [43, 32, 28, 39, 30, 16, 7, 21, 51, 67, 51, 53] }
};
const MO = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const fmt = v => String(v).replace('.', ',');
function klimaSVG(k) {
  const K = KLIMA[k], x0 = 60, cw = 36, s = 6.2, top = 40, y0 = 72 + top * s;
  let g = '';
  for (let v = 0; v <= top; v += 10) g += `<line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0 - v * s}" y2="${y0 - v * s}" stroke="#ddd"/><text x="${x0 - 8}" y="${y0 - v * s + 6}" text-anchor="end" class="ka r">${v}</text><text x="${x0 + 12 * cw + 8}" y="${y0 - v * s + 6}" class="ka b">${v * 2}</text>`;
  const bars = K.p.map((n, i) => n ? `<rect x="${x0 + i * cw + 6}" y="${y0 - n / 2 * s}" width="${cw - 12}" height="${n / 2 * s}" fill="#2f7fd8"/>` : '').join('');
  const line = K.t.map((t, i) => `${x0 + i * cw + cw / 2},${y0 - t * s}`).join(' ');
  return `<svg viewBox="0 0 600 ${y0 + 40}" class="klima" role="img" aria-label="Klimadiagramm ${K.n}: Jahresmitteltemperatur ${fmt(K.T)} °C, Jahresniederschlag ${K.N} mm"><style>.ka{font-family:Nunito,sans-serif;font-weight:800;font-size:15px}.ka.r{fill:#c0392b}.ka.b{fill:#2f7fd8}</style>
  <rect width="600" height="${y0 + 40}" fill="#fff"/>
  <text x="${x0}" y="24" font-family="Fredoka,Nunito" font-weight="600" font-size="21" fill="#2a2118">${K.n} (${K.land})</text>
  <text x="${x0}" y="44" font-family="Nunito" font-weight="700" font-size="14" fill="#6d5d47">${K.hm} m ü. M. · ${K.lage}</text>
  <text x="${x0 + 12 * cw}" y="24" text-anchor="end" class="ka r">T = ${fmt(K.T)} °C</text><text x="${x0 + 12 * cw}" y="44" text-anchor="end" class="ka b">N = ${K.N} mm</text>
  <text x="${x0 - 8}" y="62" text-anchor="end" class="ka r" style="font-size:13px">°C</text><text x="${x0 + 12 * cw + 8}" y="62" class="ka b" style="font-size:13px">mm</text>
  ${g}${bars}<polyline points="${line}" fill="none" stroke="#c0392b" stroke-width="3.5"/>
  <line x1="${x0}" x2="${x0 + 12 * cw}" y1="${y0}" y2="${y0}" stroke="#2a2118" stroke-width="2"/>
  ${MO.map((m, i) => `<text x="${x0 + i * cw + cw / 2}" y="${y0 + 24}" text-anchor="middle" class="ka" fill="#2a2118">${m}</text>`).join('')}</svg>`;
}
const KCAP = 'Rote Linie: Temperatur in °C. Blaue Säulen: Niederschlag in mm.';
function klimaFig(k, txt) { return root => { root.innerHTML = `<div class="svgw">${klimaSVG(k)}</div>`; return txt || KCAP; }; }
function vergleichFig(a, b, txt) {
  return root => {
    root.innerHTML = `<div class="ctrl" role="tablist">${[a, b].map((k, i) => `<button data-k="${k}" aria-pressed="${!i}">${KLIMA[k].n}</button>`).join('')}<button data-k="beide" aria-pressed="false">beide</button></div><div class="svgw kv"></div>`;
    const box = $('.kv', root);
    const show = k => { box.innerHTML = k === 'beide' ? `<div class="kpair">${klimaSVG(a)}${klimaSVG(b)}</div>` : klimaSVG(k); $$('[data-k]', root).forEach(x => x.setAttribute('aria-pressed', x.dataset.k === k)); };
    $$('[data-k]', root).forEach(x => x.onclick = () => show(x.dataset.k)); show(a);
    return txt || KCAP;
  };
}

/* ================= Stationen ================= */
const BX = {"st1": "<div class=\"bx achtung\"><b>Achtung, nicht verwechseln!</b><b>Subtropen</b> sind nicht die <b>Tropen</b>. Die subtropische Zone liegt <b>zwischen</b> der tropischen Zone im Süden und der gemäßigten Zone, in der Deutschland liegt.</div>", "st2": "<div class=\"zv\" style=\"--zc:#2f7fd8\"><div class=\"zt\">Regen im Vergleich (Jahr und Juli)</div><div class=\"zr\"><span>Málaga im Jahr</span><i style=\"--w:95.3%\"></i><b>512 mm</b></div><div class=\"zr\"><span>Erfurt im Jahr</span><i style=\"--w:100.0%\"></i><b>537 mm</b></div><div class=\"zr\"><span>Málaga im Juli</span><i style=\"--w:1.5%\"></i><b>0 mm</b></div><div class=\"zr\"><span>Erfurt im Juli</span><i style=\"--w:15.1%\"></i><b>81 mm</b></div><p class=\"zn\">Werte aus den Klimadiagrammen dieser Station.</p></div>", "st3": "<div class=\"bx tipp\"><b>Tipp</b>Merkhilfe: <b>hart wie Leder</b> = wenig Verdunstung. Ölbaum, Steineiche und Lorbeer sind typische <b>Hartlaubgewächse</b>.</div><div class=\"fig nk\"><div class=\"kidcard\"><span class=\"kid big\"><b>N</b><img src=\"img/nikos.jpg\" alt=\"\" onerror=\"this.remove()\"></span><div><b>Nikos</b><span>sagt:</span><p>Schau dir bei jeder Pflanze an, wo sie Wasser holt (Wurzeln) und wo sie Wasser spart (Blätter, Borke). Dann findest du die Anpassung schnell.</p></div></div></div>", "st4": "<div class=\"bx besser\"><b>Besserwisser</b>Die Agave blüht nur einmal in ihrem Leben. Ihr Blütenstand wird mehrere Meter hoch. Danach stirbt die Pflanze ab, aber an ihrem Fuß wachsen schon junge Agaven nach.</div>", "st5": "<div class=\"bx achtung\"><b>Achtung, nicht verwechseln!</b><b>Kulturpflanze</b> heißt: Der Mensch baut sie zur Ernährung an. <b>Dauerkultur</b> heißt: Sie wird einmal gepflanzt und viele Jahre geerntet. Die Olive ist beides.</div>", "st6": "<div class=\"bx rekord\"><b>Rekord</b>Stell dir das „Plastikmeer“ bei Almería so vor: <b>30 000 Hektar</b> Gewächshäuser sind ungefähr so viel Fläche wie <b>42 000 Fußballfelder</b>.</div>", "st7": "<div class=\"fig nk\"><div class=\"kidcard\"><span class=\"kid big\"><b>N</b><img src=\"img/nikos.jpg\" alt=\"\" onerror=\"this.remove()\"></span><div><b>Nikos</b><span>sagt:</span><p>Eine Brache ist kein vergessenes Feld. Der Boden macht ein Jahr Pause und sammelt wieder Wasser und Nährstoffe.</p></div></div></div>", "bonus2": "<div class=\"bx tipp\"><b>Tipp</b>Prüfe wie mit einer Checkliste: Liegt die Jahresmitteltemperatur zwischen 15 und 20 °C? Liegt der Jahresniederschlag zwischen 400 und 700 mm? Zweimal ja heißt: geeignet.</div>"};
const ST = [
 { id: 'st1', bx: BX.st1, short: 'Das Klima am Mittelmeer', title: 'Kalimera! Das Klima am Mittelmeer', sub: 'Erster Halt: Málaga', tag: 'Málaga',
   album: ['img/malaga_foto.jpg', 'Die Küste bei Málaga'],
   auftrag: 'Nikos holt dich in Málaga in Südspanien ab. „Bevor ich dir meine Oliven zeige, musst du das Klima hier verstehen“, sagt er. Werte das Klimadiagramm von Málaga aus.',
   notiz: `<p>„Kalimera – guten Morgen auf Griechisch!“, ruft Nikos. „Ich bin Olivenbauer auf Kreta. Aber zuerst reisen wir nach Málaga an die Südküste Spaniens. Hier ist das Klima so wie überall rund ums Mittelmeer.“</p>
   <p>Im Klimadiagramm siehst du: Die <b>Sommer</b> sind <b>heiß und trocken</b>. Von Juni bis August fällt fast kein Regen, die Temperatur steigt auf über 25 °C. Die <b>Winter</b> sind <b>mild und feucht</b>. Die meisten Niederschläge fallen von Oktober bis Januar, trotzdem bleibt es meist über 12 °C.</p>
   <p>Málaga und ganz Südeuropa liegen in der <b>subtropischen Klimazone</b> (den <b>Subtropen</b>). Sie liegt zwischen der tropischen Klimazone im Süden und der gemäßigten Klimazone, in der Deutschland liegt. Das Klima am Mittelmeer heißt <b>Mittelmeerklima</b>. Weil es vor allem im Winter regnet, nennt man es auch <b>Winterregenklima</b>.</p>`,
   result: `<ul><li>Südeuropa liegt in der <b>subtropischen Klimazone</b>.</li><li>Im <b>Mittelmeerklima</b> sind die Sommer <b>heiß und trocken</b>, die Winter <b>mild und feucht</b>.</li><li>Málaga: Jahresmitteltemperatur <b>18,7 °C</b>, Jahresniederschlag <b>512 mm</b>.</li><li>Am wärmsten ist es im <b>August</b>, am meisten Regen fällt im <b>Dezember</b>, am trockensten ist der <b>Juli</b>.</li></ul>`,
   figs: [nikosFig('Kalimera! Ich bin Nikos. Ich zeige dir, wie Pflanzen und Menschen am Mittelmeer mit Hitze und Trockenheit zurechtkommen.'),
     klimaFig('malaga', KCAP + ' Quelle: AEMET, Mittelwerte 1991–2020 (Temperatur gerundet).'),
     picFig('img/malaga.jpg', 'Gemalte Küste von Málaga mit Strand, Palmen und weißen Häusern', 'Málaga liegt an der Costa del Sol in Südspanien.', 'ki')],
   tasks: [
    { type: 'mc', q: 'Lies im Klimadiagramm ab: In welchem Monat ist es in Málaga am wärmsten?', o: ['August', 'Januar', 'April', 'November'], a: 0 },
    { type: 'mc', q: 'In welchem Monat fällt in Málaga am meisten Niederschlag?', o: ['Dezember', 'Juli', 'Mai', 'August'], a: 0 },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Im Sommer ist es in Málaga heiß und trocken.', true], ['Im Juli regnet es in Málaga sehr viel.', false], ['Die Winter in Málaga sind mild und feucht.', true], ['Im Januar liegt die Temperatur unter 0 °C.', false], ['Málaga liegt in der subtropischen Klimazone.', true]] },
    { type: 'gap', q: 'Werte das Klimadiagramm aus. Ergänze den Text.', text: 'Die Jahresmitteltemperatur in Málaga beträgt {{18,7}} °C, der Jahresniederschlag {{512}} mm. Die Sommer sind heiß und {{trocken}}, die Winter mild und {{feucht}}. Das Klima heißt {{Mittelmeerklima|Winterregenklima}}.' }
   ] },

 { id: 'st2', bx: BX.st2, short: 'Málaga und Erfurt', title: 'Málaga und Erfurt im Vergleich', sub: 'Wie anders ist es bei uns?', tag: 'Vergleich',
   album: ['img/chania.jpg', 'Der Hafen von Chania auf Kreta'],
   auftrag: '„Und wie ist das Wetter bei dir zu Hause in Thüringen?“, fragt Nikos. Vergleiche das Klima von Málaga mit dem von Erfurt.',
   notiz: `<p>Tippe oben auf „beide“, dann siehst du die Klimadiagramme nebeneinander.</p>
   <p>In <b>Erfurt</b> ist es das ganze Jahr kühler: im Jahresmittel nur 9 °C. Die <b>Sommer</b> sind <b>mäßig warm und feucht</b> – gerade im Juli regnet es am meisten. Die <b>Winter</b> sind <b>kalt</b>, die Temperatur liegt um 0 °C. Niederschlag fällt in jedem Monat. Dieses Klima heißt <b>gemäßigtes Klima</b>.</p>
   <p>Überraschend: Im ganzen Jahr regnet es in Erfurt und Málaga ungefähr gleich viel. Der Unterschied ist, <b>wann</b> der Regen fällt. In Málaga fehlt er genau dann, wenn es heiß ist und die Pflanzen ihn am meisten brauchen.</p>`,
   result: `<ul><li><b>Málaga:</b> Sommer heiß und trocken, Winter mild und feucht – <b>Mittelmeerklima</b>.</li><li><b>Erfurt:</b> Sommer mäßig warm und feucht, Winter kalt und feucht – <b>gemäßigtes Klima</b>.</li><li>Málaga liegt in der <b>subtropischen</b>, Erfurt in der <b>gemäßigten Klimazone</b>.</li><li>Der Jahresniederschlag ist ähnlich, aber in Málaga fällt im Sommer fast nichts.</li></ul>`,
   figs: [vergleichFig('malaga', 'erfurt', KCAP + ' Quellen: AEMET (Málaga), NOAA (Erfurt), Mittelwerte 1991–2020, gerundet.')],
   tasks: [
    { type: 'sort', q: 'Gehört das Merkmal zu Málaga oder zu Erfurt?', cats: ['Málaga', 'Erfurt'], items: [['Sommer heiß und trocken', 0], ['Winter mild', 0], ['Mittelmeerklima', 0], ['subtropische Klimazone', 0], ['Sommer mäßig warm und feucht', 1], ['Winter kalt', 1], ['gemäßigtes Klima', 1], ['gemäßigte Klimazone', 1]] },
    { type: 'match', q: 'Vergleiche die Werte. Ordne zu.', rows: [['Jahresmitteltemperatur Málaga', '18,7 °C'], ['Jahresmitteltemperatur Erfurt', '9,1 °C'], ['regenreichster Monat Málaga', 'Dezember'], ['regenreichster Monat Erfurt', 'Juli']], opts: ['18,7 °C', '9,1 °C', 'Dezember', 'Juli'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['In Erfurt regnet es in jedem Monat.', true], ['In Málaga ist es im Winter kälter als in Erfurt.', false], ['Im Jahr fällt in beiden Städten ungefähr gleich viel Niederschlag.', true]] },
    { type: 'gap', lv: 'p', q: 'Erkläre den wichtigsten Unterschied. Ergänze den Text.', text: 'In Málaga fällt der meiste Regen im {{Winter}}. In Erfurt regnet es im {{Sommer}} am meisten. Deshalb haben die Pflanzen am Mittelmeer im Sommer zu wenig {{Wasser}}.' }
   ] },

 { id: 'st3', bx: BX.st3, short: 'Pflanzen passen sich an', title: 'Pflanzen passen sich an', sub: 'Unterwegs in der Macchie', tag: 'Kreta',
   album: ['img/macchia_foto.jpg', 'Macchie an einem Hang auf Kreta'],
   auftrag: 'Auf Kreta wandert Nikos mit dir durch die Hügel hinter seinem Dorf. „Schau dir die Pflanzen genau an“, sagt er. „Wie überleben sie den trockenen Sommer?“',
   notiz: `<p>„Im Sommer regnet es bei uns monatelang nicht“, erzählt Nikos. „Die Pflanzen hier haben sich daran <b>angepasst</b>.“</p>
   <p>Viele Pflanzen am Mittelmeer sind <b>Hartlaubgewächse</b>, zum Beispiel der Ölbaum, die Steineiche oder der Lorbeer. Ihr Kennzeichen sind <b>immergrüne</b> Blätter mit <b>harter, lederartiger Oberfläche</b>. Dadurch verdunstet wenig Wasser.</p>
   <p>Weitere Anpassungen an Hitze und Trockenheit:</p>
   <ul><li><b>tief reichende</b>, weit verzweigte <b>Wurzeln</b> holen Wasser aus der Tiefe,</li><li><b>kleine, schmale Blätter</b> verlieren wenig Wasser,</li><li><b>Dornen</b> statt Blätter schützen vor Verdunstung und vor Tieren,</li><li>eine <b>dicke Borke</b> schützt den Stamm vor Hitze,</li><li><b>fleischige Blätter</b> und Stängel speichern Wasser,</li><li>manche Pflanzen überdauern die Trockenheit als <b>Zwiebel</b> oder <b>Samen</b> im Boden.</li></ul>`,
   result: `<ul><li>Viele Pflanzen am Mittelmeer sind <b>Hartlaubgewächse</b> mit immergrünen, harten, lederartigen Blättern.</li><li>Anpassungen: <b>tiefe Wurzeln</b>, <b>kleine Blätter</b>, <b>Dornen</b>, <b>dicke Borke</b>, <b>fleischige Blätter</b>, <b>Zwiebeln</b> oder <b>Samen</b>.</li></ul>`,
   figs: [picFig('img/macchia.jpg', 'Gemalter Hang mit niedrigen, immergrünen Sträuchern, Felsen und einem Olivenbaum', 'Die Macchie: dichtes, immergrünes Buschland am Mittelmeer.', 'ki'),
     cardFig('So überleben die Pflanzen den Sommer', [['tiefe Wurzeln', 'holen Wasser aus der Tiefe'], ['harte, lederartige Blätter', 'wenig Verdunstung'], ['kleine Blätter oder Dornen', 'wenig Verdunstung'], ['dicke Borke', 'Schutz vor Hitze'], ['fleischige Blätter', 'speichern Wasser'], ['Zwiebeln und Samen', 'überdauern im Boden']])],
   tasks: [
    { type: 'multi', q: 'Welche Merkmale gehören zu den Pflanzen in Südeuropa? Tippe alle richtigen an.', o: [['tiefe Wurzeln', 1], ['kleine, schmale Blätter', 1], ['lederartige Blätter', 1], ['Dornen', 1], ['dicke Borke', 1], ['kurze Wurzeln', 0], ['Moos', 0], ['dünne Borke', 0]] },
    { type: 'match', q: 'Wozu dient die Anpassung? Ordne zu.', rows: [['tiefe Wurzeln', 'holen Wasser aus der Tiefe'], ['lederartige Blätter', 'weniger Verdunstung'], ['fleischige Blätter', 'speichern Wasser'], ['dicke Borke', 'Schutz vor Hitze']], opts: ['holen Wasser aus der Tiefe', 'Schutz vor Hitze', 'speichern Wasser', 'weniger Verdunstung'] },
    { type: 'gap', q: 'Ergänze den Text.', text: 'Im Mittelmeerraum sind in der Regel die {{Sommer}} trocken und heiß. Im Herbst und {{Winter}} regnet es häufiger. Die Pflanzen haben sich der {{Trockenheit}} angepasst. Viele Pflanzen sind {{Hartlaubgewächse}}. Ihr Kennzeichen sind immergrüne Blätter mit harter, ledriger {{Oberfläche}}.' }
   ] },

 { id: 'st4', bx: BX.st4, short: 'Die Agave', title: 'Die Agave – eine Überlebenskünstlerin', sub: 'Am Wegrand bei Nikos', tag: 'Agave',
   album: ['img/agave.jpg', 'Eine Agave am Mittelmeer'],
   auftrag: 'Am Wegrand wächst eine riesige Pflanze mit spitzen Blättern. „Vorsicht, die sticht!“, warnt Nikos. Finde heraus, wie sich die Agave vor der Trockenheit schützt.',
   notiz: `<p>Die <b>Agave</b> stammt ursprünglich aus Amerika, wächst heute aber überall am Mittelmeer. Sie übersteht den trockenen Sommer besonders gut.</p>
   <ul><li><b>Dornen an den Spitzen</b> (bis 3 cm lang) und <b>kleine Dornen an den Seiten:</b> Sie schützen die Pflanze davor, von Tieren gefressen zu werden.</li>
   <li><b>Lederartige Blatthaut:</b> Durch die feste, wachsartige Haut verdunstet nur wenig Wasser.</li>
   <li><b>Fleischige Blätter:</b> Sie speichern Wasser für die Trockenzeit.</li>
   <li><b>Stützzellen im Blatt:</b> Sie halten das Blatt stabil und aufrecht, auch wenn es wenig Wasser enthält.</li></ul>`,
   result: `<ul><li><b>Dornen</b> schützen vor Tieren.</li><li>Die <b>lederartige Blatthaut</b> verringert die Verdunstung.</li><li>Die <b>fleischigen Blätter</b> speichern Wasser.</li><li><b>Stützzellen</b> halten das Blatt stabil.</li></ul>`,
   figs: [picFig('img/agave.jpg', 'Große Agave mit dicken, spitzen, blaugrünen Blättern an einem Weg über dem Meer', 'Die Agave: dicke Blätter, spitze Dornen.', 'ki'),
     cardFig('Die Agave schützt sich', [['Dornen an Spitzen und Seiten', 'Schutz vor Tieren'], ['lederartige Blatthaut', 'wenig Verdunstung'], ['fleischige Blätter', 'Wasserspeicher'], ['Stützzellen im Blatt', 'Blatt bleibt stabil']])],
   tasks: [
    { type: 'match', q: 'Welche Aufgabe hat das Pflanzenteil? Ordne zu.', rows: [['Dornen an den Spitzen', 'Schutz vor Tieren'], ['lederartige Blatthaut', 'wenig Verdunstung'], ['fleischige Blätter', 'speichern Wasser'], ['Stützzellen im Blatt', 'halten das Blatt stabil']], opts: ['halten das Blatt stabil', 'Schutz vor Tieren', 'speichern Wasser', 'wenig Verdunstung'] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Die Agave speichert Wasser in ihren dicken Blättern.', true], ['Durch die lederartige Haut verdunstet besonders viel Wasser.', false], ['Die Dornen schützen die Agave davor, gefressen zu werden.', true], ['Die Agave stammt ursprünglich aus Amerika.', true]] },
    { type: 'gap', lv: 'p', q: 'Beschreibe die Anpassung der Agave. Ergänze den Text.', text: 'Die Agave speichert Wasser in ihren {{fleischigen}} Blättern. Die lederartige Blatthaut verringert die {{Verdunstung}}. {{Dornen}} schützen sie vor Tieren.' }
   ] },

 { id: 'st5', bx: BX.st5, short: 'Die Olive', title: 'In Nikos’ Olivenhain', sub: 'Der Ölbaum – ein Baum fürs Mittelmeer', tag: 'Olivenhain',
   album: ['img/olivenhain.jpg', 'Nikos’ Olivenhain auf Kreta'],
   auftrag: 'Endlich: Nikos zeigt dir seinen Olivenhain. Manche seiner Bäume sind älter als 300 Jahre! Finde heraus, warum der Ölbaum so gut ans Mittelmeer passt.',
   notiz: `<p>„Mein Urgroßvater hat diese Bäume gepflanzt“, erzählt Nikos stolz. „Wir ernten sie bis heute.“</p>
   <p>Der <b>Ölbaum</b> ist ein typisches Hartlaubgewächs: kleine, immergrüne Blätter mit lederartiger Oberfläche und <b>weit verzweigte Wurzeln</b>, die bis zu sechs Meter tief Wasser und Nahrung aus dem Boden holen. Er braucht eine Jahresmitteltemperatur von etwa <b>15–20 °C</b> und zwischen <b>400 und 700 mm</b> Niederschlag im Jahr, mindestens aber 200 mm.</p>
   <p>Die Olive ist eine <b>Kulturpflanze</b>: Sie wird vom Menschen zur Ernährung angebaut. Sie ist außerdem eine <b>Dauerkultur</b>: Die Bäume werden einmal gepflanzt und viele Jahre lang abgeerntet. Aus den Früchten werden <b>Speiseoliven</b> und <b>Olivenöl</b>.</p>
   <p>Mit Abstand das meiste Olivenöl kommt aus <b>Spanien</b> – im Erntejahr 2024/25 etwa 40 Prozent der Welternte.</p>`,
   result: `<ul><li>Der Ölbaum ist ein <b>Hartlaubgewächs</b> mit tiefen Wurzeln und lederartigen Blättern.</li><li><b>Kulturpflanze:</b> vom Menschen zur Ernährung angebaut. <b>Dauerkultur:</b> einmal gepflanzt, viele Jahre geerntet.</li><li>Er braucht etwa <b>15–20 °C</b> und <b>400–700 mm</b> Niederschlag.</li><li>Größter Olivenölproduzent ist <b>Spanien</b>.</li></ul>`,
   figs: [nikosFig('Meine Familie erntet die Oliven im Herbst und Winter. Ein Teil wird zu Öl gepresst, den Rest essen wir als Speiseoliven.'),
     picFig('img/olivenhain.jpg', 'Olivenhain mit alten, knorrigen Ölbäumen und grünen Netzen auf rotbrauner Erde', 'Alte Ölbäume in Nikos’ Hain auf Kreta.', 'ki'),
     barsFig('Olivenöl-Ernte 2024/25 (in 1000 Tonnen)', [['Spanien', 1419, '#c98a4b'], ['Türkei', 505, '#e4736a'], ['Griechenland', 250, '#5d8fd8'], ['Italien', 248, '#4fb58a'], ['Portugal', 177, '#9f7ac6']], '', 'Quellen: Internationaler Olivenölrat (IOC); Türkei: Anadolu Agency nach IOC. Welternte 2024/25: rund 3,6 Mio. Tonnen.', 1450)],
   tasks: [
    { type: 'match', q: 'Was bedeuten die Begriffe? Ordne zu.', rows: [['Kulturpflanze', 'vom Menschen zur Ernährung angebaut'], ['Dauerkultur', 'einmal gepflanzt, viele Jahre geerntet'], ['Hartlaubgewächs', 'immergrüne, lederartige Blätter']], opts: ['einmal gepflanzt, viele Jahre geerntet', 'immergrüne, lederartige Blätter', 'vom Menschen zur Ernährung angebaut'] },
    { type: 'gap', q: 'Der Olivenbaum – ein Baum für den Mittelmeerraum? Ergänze.', text: 'Olivenbäume wachsen auch dort, wo es {{wenig}} regnet. Mit ihren langen {{Wurzeln}} holen sie sich Wasser und Nahrung tief aus dem Boden. Sie benötigen eine Jahresmitteltemperatur von etwa {{15}} bis 20 °C und Jahresniederschläge zwischen {{400}} und 700 mm.' },
    { type: 'multi', q: 'In welchen Ländern werden viele Oliven angebaut? Tippe alle richtigen an.', o: [['Spanien', 1], ['Italien', 1], ['Griechenland', 1], ['Türkei', 1], ['Portugal', 1], ['Deutschland', 0], ['Norwegen', 0]] },
    { type: 'mc', q: 'Welches Land erntet das meiste Olivenöl der Welt?', o: ['Spanien', 'Italien', 'Griechenland', 'Deutschland'], a: 0 }
   ] },

 { id: 'st6', bx: BX.st6, short: 'Bewässerungsfeldbau', title: 'Die Huerta – Gärten mit Wasser', sub: 'Bewässerungsfeldbau an der Küste', tag: 'Valencia',
   album: ['img/huerta.jpg', 'Orangenhaine in der Huerta von Valencia'],
   auftrag: 'Nikos fliegt mit dir nach Valencia an der Ostküste Spaniens. Hier wachsen Orangen, Gemüse und sogar Reis – trotz des trockenen Sommers. Finde heraus, wie das geht.',
   notiz: `<p>In den Küstenebenen Spaniens liegen die <b>Huertas</b> – das spanische Wort heißt „Garten“. Hier wird das Land <b>bewässert</b>. So können Orangen, Zitronen, Gemüse und Reis wachsen, die im trockenen Sommer sonst vertrocknen würden. Diese Landwirtschaftsform heißt <b>Bewässerungsfeldbau</b>. Oft gibt es mehrere Ernten im Jahr.</p>
   <p>Es gibt verschiedene <b>Bewässerungsarten</b>:</p>
   <ul><li><b>Furchenbewässerung:</b> Das Wasser fließt in kleinen Gräben zwischen den Pflanzenreihen.</li><li><b>Tröpfchenbewässerung:</b> Schläuche geben das Wasser tropfenweise direkt an jede Pflanze ab – das spart Wasser.</li><li><b>Beregnung:</b> Sprinkler oder Bewässerungsrohre verteilen das Wasser wie Regen.</li></ul>
   <p>Das <b>Wasser</b> kommt aus Flüssen, Stauseen und dem Grundwasser. Zum Teil wird es in Kanälen über weite Strecken aus regenreichen Gebieten in die Trockengebiete transportiert.</p>
   <p>Bei <b>Almería</b> in Südspanien stehen auf über 30 000 Hektar Gewächshäuser aus Plastik – das „Plastikmeer“. Von hier kommen Tomaten, Paprika und Gurken auch in unsere Supermärkte. Der größte Abnehmer ist Deutschland. Dafür wird aber sehr viel Grundwasser verbraucht.</p>`,
   result: `<ul><li>Eine <b>Huerta</b> ist bewässertes Gartenland in den Küstenebenen Spaniens.</li><li><b>Bewässerungsfeldbau</b> macht Obst- und Gemüseanbau im trockenen Sommer möglich, oft mit mehreren Ernten.</li><li>Bewässerungsarten: <b>Furchen-</b>, <b>Tröpfchenbewässerung</b> und <b>Beregnung</b>.</li></ul>`,
   figs: [tabsFig([
       { t: 'Huerta', src: 'img/huerta.jpg', cr: 'ki', alt: 'Orangenbäume und Gemüsebeete an einem Bewässerungskanal, dahinter eine Stadt und Berge', h: 'Huerta von Valencia', x: 'Orangenbäume, Gemüsefelder und Reis – alles wird über Kanäle und Gräben bewässert.' },
       { t: 'Plastikmeer', src: 'img/almeria.jpg', cr: 'ki', alt: 'Unzählige weiße Gewächshäuser in einer trockenen Ebene bis zum Meer', h: 'Gewächshäuser bei Almería', x: 'Unter Plastikdächern wächst Gemüse für ganz Europa – mit viel Grundwasser.' }
     ], 'Bewässerungsfeldbau in Spanien. Tippe auf die Namen.')],
   tasks: [
    { type: 'match', q: 'Welche Bewässerungsart ist das? Ordne zu.', rows: [['Wasser fließt in kleinen Gräben zwischen den Reihen', 'Furchenbewässerung'], ['Schläuche geben das Wasser tropfenweise an jede Pflanze', 'Tröpfchenbewässerung'], ['Sprinkler verteilen das Wasser wie Regen', 'Beregnung']], opts: ['Beregnung', 'Furchenbewässerung', 'Tröpfchenbewässerung'] },
    { type: 'multi', q: 'Was wird in Spanien nur mit Bewässerung angebaut? Tippe alle richtigen an.', o: [['Orangen', 1], ['Tomaten', 1], ['Reis', 1], ['Paprika', 1], ['Ölbäume', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['„Huerta“ bedeutet auf Deutsch „Garten“.', true], ['In der Huerta gibt es oft mehrere Ernten im Jahr.', true], ['Die Tröpfchenbewässerung verbraucht besonders viel Wasser.', false], ['Gemüse aus Almería wird auch in Deutschland verkauft.', true]] },
    { type: 'gap', lv: 'p', q: 'Ergänze den Text.', text: 'Die Landwirtschaftsform in der Huerta nennt man {{Bewässerungsfeldbau}}. Sie wird vor allem in den {{Küstenebenen}} betrieben. Es gibt verschiedene Bewässerungsarten, z. B. die {{Tröpfchenbewässerung}} und die Furchenbewässerung. Das {{Wasser}} wird zum Teil über weite Strecken transportiert.' }
   ] },

 { id: 'st7', bx: BX.st7, short: 'Trockenfeldbau', title: 'Trockenfeldbau auf der Meseta', sub: 'Im Inneren Spaniens', tag: 'Meseta',
   album: ['img/meseta_foto.jpg', 'Getreidefelder auf der Meseta'],
   auftrag: 'Mit dem Zug fahrt ihr ins Innere Spaniens. Hier gibt es kaum Kanäle – trotzdem wächst Getreide bis zum Horizont. Finde heraus, wie die Bauern auf der Meseta ohne Bewässerung auskommen.',
   notiz: `<p>Die <b>Meseta</b> ist ein großes Hochland im Inneren Spaniens. Die Sommer sind hier sehr heiß und trocken, die Winter kalt. Für Bewässerung fehlt oft das Wasser.</p>
   <p>Die Bauern betreiben deshalb <b>Trockenfeldbau</b>: Sie bauen Pflanzen an, die mit dem Regen auskommen, vor allem <b>Weizen</b> und <b>Gerste</b>. Gesät wird im Herbst, geerntet im Frühsommer – bevor die große Trockenheit kommt. Diese Anbauform ist an die <b>klimatischen Verhältnisse</b> angepasst.</p>
   <p>Oft liegen die Felder ein Jahr <b>brach</b>, das heißt, es wird nichts angebaut. In dieser Zeit können sich <b>Wasser</b> und <b>Nährstoffe</b> im Boden wieder erneuern.</p>`,
   result: `<ul><li><b>Trockenfeldbau</b>: Anbau ohne Bewässerung, vor allem Weizen und Gerste, auf der <b>Meseta</b>.</li><li>Die Felder liegen oft ein Jahr <b>brach</b>, damit sich Wasser und Nährstoffe erneuern.</li><li>Bewässerungsfeldbau bringt hohe Erträge, braucht aber viel Wasser. Trockenfeldbau spart Wasser, bringt aber geringe Erträge.</li></ul>`,
   figs: [picFig('img/meseta.jpg', 'Gemalte weite, flache Hochebene mit goldenen Getreidefeldern und einem kleinen Dorf', 'Weite Getreidefelder auf der Meseta.', 'ki'),
     cardFig('Zwei Arten von Feldbau', [['Bewässerungsfeldbau', 'Küstenebenen, Obst und Gemüse, mehrere Ernten'], ['Trockenfeldbau', 'Meseta, Weizen und Gerste, Brache']])],
   tasks: [
    { type: 'sort', q: 'Vorteil oder Nachteil? Sortiere.', cats: ['Bewässerungsfeldbau: Vorteil', 'Bewässerungsfeldbau: Nachteil', 'Trockenfeldbau: Vorteil', 'Trockenfeldbau: Nachteil'], items: [['mehrere Ernten im Jahr', 0], ['hohe Erträge', 0], ['sehr hoher Wasserverbrauch', 1], ['Grundwasser sinkt', 1], ['braucht kein zusätzliches Wasser', 2], ['geringe Kosten', 2], ['geringe Erträge', 3], ['Felder liegen ein Jahr brach', 3]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Auf der Meseta werden vor allem Weizen und Gerste angebaut.', true], ['Beim Trockenfeldbau werden die Felder jeden Tag bewässert.', false], ['Eine Brache hilft dem Boden, sich zu erholen.', true]] },
    { type: 'gap', q: 'Ergänze den Text.', text: 'Im Inneren Spaniens betreiben die Bauern {{Trockenfeldbau}}. Diese Anbauform ist an das {{Klima}} angepasst. Die Felder liegen ein Jahr {{brach}}. In dieser Zeit können sich Wasser und {{Nährstoffe}} erneuern.' }
   ] },

 { id: 'bonus1', short: 'Bonus: Früchte', title: 'Bonus: Früchte aus Südeuropa', sub: 'Auf dem Markt in Chania', bonus: 1, tag: 'Bonus',
   album: ['img/fruechte.jpg', 'Marktstand mit Früchten aus Südeuropa'],
   auftrag: 'Zum Abschluss geht Nikos mit dir auf den Markt in Chania. Welche Früchte kommen aus Südeuropa – und welche wachsen auch bei uns?',
   notiz: `<p>Viele Früchte aus Südeuropa kannst du auch bei uns kaufen: <b>Orangen</b>, <b>Zitronen</b>, <b>Mandarinen</b>, <b>Feigen</b>, <b>Granatäpfel</b>, <b>Weintrauben</b>, <b>Melonen</b> und natürlich <b>Oliven</b>.</p>
   <p>Zitrusfrüchte brauchen milde Winter ohne Frost und im Sommer Bewässerung. Deshalb wachsen sie bei uns nicht im Freien. <b>Äpfel</b>, <b>Birnen</b>, <b>Kirschen</b> und <b>Pflaumen</b> gedeihen dagegen auch in Deutschland gut.</p>`,
   figs: [picFig('img/fruechte.jpg', 'Marktstand mit Orangen, Zitronen, Feigen, Granatäpfeln, Melonen und Oliven', 'Auf dem Markt in Chania.', 'ki')],
   tasks: [
    { type: 'sort', q: 'Woher kommen die Früchte, die wir kaufen?', cats: ['vor allem aus Südeuropa', 'wachsen auch bei uns'], items: [['Orangen', 0], ['Zitronen', 0], ['Feigen', 0], ['Oliven', 0], ['Granatäpfel', 0], ['Äpfel', 1], ['Birnen', 1], ['Kirschen', 1]] },
    { type: 'mc', q: 'Warum wachsen Zitronen bei uns nicht im Freien?', o: ['Unsere Winter sind zu kalt.', 'Bei uns regnet es zu wenig.', 'Unsere Sommer sind zu heiß.', 'Bei uns gibt es keine Bienen.'], a: 0 }
   ] },

 { id: 'bonus2', bx: BX.bonus2, short: 'Bonus: Oliven auf Mallorca?', title: 'Bonus: Oliven auf Mallorca?', sub: 'Prüfe mit dem Klimadiagramm', bonus: 1, tag: 'Bonus',
   album: ['img/mallorca.jpg', 'Olivenbäume auf Mallorca'],
   auftrag: 'Nikos’ Cousin möchte auf Mallorca einen Olivenhain anlegen. Ist das Klima dort geeignet? Prüfe es mit dem Klimadiagramm.',
   notiz: `<p>Zur Erinnerung: Der Ölbaum braucht eine <b>Jahresmitteltemperatur</b> von etwa <b>15–20 °C</b> und <b>400–700 mm</b> Niederschlag im Jahr.</p><p>Lies im Klimadiagramm von Palma die Jahresmitteltemperatur (T) und den Jahresniederschlag (N) ab und vergleiche.</p>`,
   figs: [klimaFig('palma', KCAP + ' Quelle: AEMET, Mittelwerte 1991–2020.'), picFig('img/mallorca.jpg', 'Alte Olivenbäume auf Terrassen vor Bergen auf Mallorca', 'Olivenbäume auf Mallorca.', 'ki')],
   tasks: [
    { type: 'match', q: 'Lies die Werte für Palma ab.', rows: [['Jahresmitteltemperatur', '16,6 °C'], ['Jahresniederschlag', '438 mm'], ['trockenster Monat', 'Juli']], opts: ['16,6 °C', '438 mm', 'Juli'] },
    { type: 'mc', q: 'Ist Mallorca für den Olivenanbau geeignet?', o: ['Ja – Temperatur und Niederschlag reichen aus.', 'Nein – es ist zu kalt.', 'Nein – es regnet zu wenig.', 'Nein – es regnet zu viel.'], a: 0 }
   ] },

 { id: 'final', short: 'Mittelmeer-Diplom', title: 'Die Prüfung zum Mittelmeer-Diplom', sub: 'Zeig, was du gelernt hast', final: 1, tag: 'Prüfung',
   auftrag: 'Deine Reise ist zu Ende. Nikos hat dir ein Mittelmeer-Diplom vorbereitet. Beantworte die Fragen – dann gehört es dir!',
   figs: [klimaFig('malaga')],
   tasks: [
    { type: 'match', q: 'Was passt zusammen?', rows: [['Mittelmeerklima', 'Sommer heiß und trocken, Winter mild und feucht'], ['Hartlaubgewächs', 'immergrüne, lederartige Blätter'], ['Dauerkultur', 'einmal gepflanzt, viele Jahre geerntet'], ['Huerta', 'bewässertes Gartenland an der Küste'], ['Meseta', 'Hochland mit Trockenfeldbau']], opts: ['bewässertes Gartenland an der Küste', 'einmal gepflanzt, viele Jahre geerntet', 'Hochland mit Trockenfeldbau', 'immergrüne, lederartige Blätter', 'Sommer heiß und trocken, Winter mild und feucht'] },
    { type: 'multi', q: 'Wie passen sich Pflanzen an die Trockenheit an? Tippe alle richtigen an.', o: [['tiefe Wurzeln', 1], ['fleischige Blätter', 1], ['Dornen', 1], ['große, dünne Blätter', 0], ['flache Wurzeln', 0]] },
    { type: 'tf', q: 'Richtig oder falsch?', items: [['Die Agave speichert Wasser in ihren Blättern.', true], ['Spanien ist der größte Olivenölproduzent der Welt.', true], ['Beim Trockenfeldbau gibt es mehrere Ernten im Jahr.', false], ['In Málaga regnet es im Sommer am meisten.', false]] },
    { type: 'gap', lv: 'p', q: 'Erkläre, warum in Südeuropa bewässert wird. Ergänze den Text.', text: 'Im Sommer ist es heiß und {{trocken}}. Ohne {{Bewässerung}} könnten Obst und Gemüse nicht wachsen.' }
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
const STAMP = (big) => `<svg class="stamp ${big ? 'big' : ''}" viewBox="0 0 120 120" aria-label="Im Diplom"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="2"/><path id="stp" d="M11,60 a49 49 0 0 1 98 0" fill="none"/><text font-family="Fredoka,Nunito" font-weight="600" font-size="15" fill="currentColor" letter-spacing="1.5"><textPath href="#stp" startOffset="50%" text-anchor="middle">IM DIPLOM</textPath></text><path d="M36,66 l16,16 l32,-32" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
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
  if (!done(s)) { box.className = 'result locked'; box.innerHTML = `<div><b>Das hast du herausgefunden</b><span>Löse alle Aufgaben dieser Station – dann erscheint hier dein Ergebnis mit Nikos’ Stempel.</span></div>`; return; }
  if (s.final) {
    const miss = ST.filter(x => !x.final && !x.bonus && !done(x)).map(x => NUM(x));
    if (miss.length) { box.className = 'result locked'; box.innerHTML = `<div><b>Fast geschafft!</b><span>Du hast die Prüfung bestanden. Für dein Mittelmeer-Diplom fehlen dir noch die Stempel von Station ${miss.join(', ')}.</span></div>`; return; }
    box.className = 'result open'; window.lwFertig&&lwFertig(); box.innerHTML = `<div class="finwrap">${diplomHTML()}</div>`; bindDiplom(); return;
  }
  box.className = 'result open'; box.innerHTML = `<div class="rtext"><h3>Das hast du herausgefunden</h3>${s.result}</div>${albumPic(s)}${STAMP(true)}`;
}
const albumPic = s => s.album ? `<figure class="apic"><img src="${s.album[0]}" alt="${s.album[1]}" onerror="this.parentNode.classList.add('noimg')"><figcaption>${s.album[1]}</figcaption></figure>` : '';
function diplomHTML() {
  let name = store.get('name', '');
  const d = new Date(), dat = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  const pics = ST.filter(s => s.album && done(s));
  return `<div class="belohn"><img src="img/belohnung.jpg" alt="Gemalte Szene: Nikos winkt in seinem Olivenhain bei Sonnenuntergang" onerror="this.parentNode.classList.add('noimg')"><div class="bl"><span>Geschafft!</span><small>Du bist mit Nikos einmal rund ums Mittelmeer gereist.</small></div></div><div class="diplom album"><div class="dframe"><p class="dsmall">Klasse 7 · Geografie</p><h3>Mittelmeer-Diplom</h3>
  <input id="dname" class="dname" placeholder="Schreibe hier deinen Namen" value="${String(name).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}" aria-label="Dein Name">
  <p>ist mit Olivenbauer Nikos durch <b>Klima, Pflanzen und Landwirtschaft am Mittelmeer</b> gereist und hat alle Prüfungen bestanden.</p>
  <div class="agrid">${pics.map(s => `<figure><img src="${s.album[0]}" alt="${s.album[1]}" onerror="this.style.visibility='hidden'"><figcaption><b>${NUM(s)}</b> ${s.album[1]}</figcaption></figure>`).join('')}</div>
  <p class="dsmall">${totalStars()} von ${ST.length * 3} Sternen · ${dat}</p></div>
  <div class="acts"><button class="btn" id="dprint">Diplom drucken</button></div></div>`;
}
function bindDiplom() {
  const n = $('#dname'); if (n) n.oninput = () => store.set('name', n.value);
  const p = $('#dprint'); if (p) p.onclick = () => { try { window.print(); } catch (e) { } };
}
function startView() {
  $('#hero').hidden = false;
  const next = ST.findIndex(s => !done(s) && !s.bonus);
  app.innerHTML = `<div class="intro"><div class="card"><h2 style="font-size:30px">Unterwegs mit Nikos</h2><p><b>Nikos</b> ist Olivenbauer auf <b>Kreta</b>. Er nimmt dich mit auf eine Reise rund ums Mittelmeer: nach Málaga, in die Hügel und Olivenhaine Kretas, in die Gärten von Valencia und auf die Hochebene der Meseta. Du erfährst, wie das Klima am Mittelmeer ist, wie sich Pflanzen an die Trockenheit anpassen und wie die Menschen dort Landwirtschaft betreiben. Für jede geschaffte Station gibt es Nikos’ <b>Stempel</b> – und am Ende dein <b>Mittelmeer-Diplom</b>.</p><p class="hint">Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p></div>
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
