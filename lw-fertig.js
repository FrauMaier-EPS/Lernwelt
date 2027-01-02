/* Lernwelt: merkt sich auf diesem Gerät, dass eine Übung geschafft ist (Urkunde/Abschluss erreicht).
   Die Startseite zeigt dann „geschafft“ auf dem Zettel. Speichert nur Ordner und Datum unter „lw_geschafft“. */
window.lwFertig = function () {
  try {
    var m = location.pathname.match(/(deutsch|geografie|spiele)\/[^\/]+\//);
    if (!m) return;
    var o = JSON.parse(localStorage.getItem('lw_geschafft') || '{}') || {};
    if (!o[m[0]]) { o[m[0]] = new Date().toISOString().slice(0, 10); localStorage.setItem('lw_geschafft', JSON.stringify(o)); }
  } catch (e) {}
};
/* Bonusstationen für den Forscherpass: die Übung meldet, welche Bonusstationen geschafft sind und wie viele es gibt.
   Speichert unter „lw_bonus“: { "geografie/regenwald/": {n: 6, d: ["bonus1", …]} } */
window.lwBonus = function (fertig, anzahl) {
  try {
    var m = location.pathname.match(/(deutsch|geografie|spiele)\/[^\/]+\//);
    if (!m || !anzahl) return;
    var o = JSON.parse(localStorage.getItem('lw_bonus') || '{}') || {};
    var alt = o[m[0]] || {d: []};
    var d = alt.d.slice(); (fertig || []).forEach(function (x) { x = String(x); if (d.indexOf(x) < 0) d.push(x); });
    o[m[0]] = {n: anzahl, d: d}; localStorage.setItem('lw_bonus', JSON.stringify(o));
  } catch (e) {}
};
