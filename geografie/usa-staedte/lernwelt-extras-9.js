/* Lernwelt-Bausteine Klasse 9 (Petrol und Kupfer). Kopie der Klasse-8-Fassung. Erwartet vorher: const QX8 = {lex:{...}, bilder:{...}} */
(function(){
const C = (typeof QX8 !== "undefined") ? QX8 : {lex:{}};
C.lex = C.lex || {}; C.bilder = C.bilder || {};
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const L = "A-Za-zÄÖÜäöüß";
const SKIP = /^(H1|H2|H3|H4|BUTTON|SCRIPT|STYLE|SELECT|OPTION|INPUT|LABEL|FIGCAPTION|svg)$/i;

/* ---- Lexikon ---- */
function glossify(roots){
  const keys = Object.keys(C.lex); if(!keys.length) return;
  const forms = []; keys.forEach(k => (C.lex[k].f || [k]).forEach(f => forms.push([f, k])));
  forms.sort((a,b) => b[0].length - a[0].length);
  const re = new RegExp("(^|[^" + L + "])(" + forms.map(x => esc(x[0])).join("|") + ")(?![" + L + "])");
  const fmap = Object.fromEntries(forms); const used = new Set();
  const walk = n => {
    if(n.nodeType === 3){
      let node = n;
      while(node){
        const txt = node.nodeValue; const m = re.exec(txt); if(!m) break;
        const w = m[2], k = fmap[w], s = m.index + m[1].length;
        if(used.has(k)){ const rest = node.splitText(s + w.length); node = rest; continue; }
        used.add(k);
        const mid = node.splitText(s); const rest = mid.splitText(w.length);
        const sp = document.createElement("span"); sp.className = "lx"; sp.textContent = w; sp.dataset.k = k;
        sp.tabIndex = 0; sp.setAttribute("role", "button"); sp.setAttribute("aria-label", w + ": Fachbegriff erklären");
        mid.parentNode.replaceChild(sp, mid); node = rest;
      }
      return;
    }
    if(n.nodeType !== 1) return;
    if(SKIP.test(n.tagName) || n.namespaceURI === "http://www.w3.org/2000/svg") return;
    if(n.classList.contains("lx") || n.classList.contains("q") || n.classList.contains("opt") || n.classList.contains("src") || n.hasAttribute("data-nolex")) return;
    Array.from(n.childNodes).forEach(walk);
  };
  roots.forEach(r => { if(r) walk(r); });
  roots.forEach(r => r && r.querySelectorAll(".lx").forEach(el => {
    const f = () => showLex(el.dataset.k); el.onclick = f;
    el.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); f(); } };
  }));
}
function enLine(g){ if(!g.en) return ""; return `<p class="en">${g.lang || "engl."} <i>${g.en}</i>${g.say ? `, sprich: „${g.say}“` : ""}</p>`; }
function showLex(k){
  const g = C.lex[k]; if(!g) return; closeLex();
  const d = document.createElement("div"); d.id = "lxpop"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Fachbegriff " + k);
  d.innerHTML = `<button class="x" aria-label="Schließen">×</button><div class="k">Fachbegriff</div><h4>${k}</h4>${enLine(g)}<div>${g.t}</div>`;
  document.body.appendChild(d); d.querySelector(".x").onclick = closeLex; d.querySelector(".x").focus();
}
function closeLex(){ const o = document.getElementById("lxpop"); if(o) o.remove(); }
document.addEventListener("keydown", e => { if(e.key === "Escape") closeLex(); });
document.addEventListener("click", e => { const p = document.getElementById("lxpop"); if(p && !p.contains(e.target) && !e.target.closest(".lx")) closeLex(); });
function lexList(){
  return `<div class="lxl">${Object.keys(C.lex).sort((a,b) => a.localeCompare(b, "de")).map(k => `<div><h4>${k}</h4>${enLine(C.lex[k])}<p>${C.lex[k].t}</p></div>`).join("")}</div>`;
}

/* ---- Bausteine als HTML ---- */
const NAMES = {kern:"Kernaussage", fehler:"Typischer Fehler", hinter:"Hintergrund", daten:"Daten und Fakten", pruef:"Prüfungstipp"};
function box(type, html, src){ return `<div class="kx ${type}"><b>${NAMES[type]}</b>${html}${src ? `<span class="src">Quelle: ${src}</span>` : ""}</div>`; }
function bars(rows, max, color){ return `<div class="dg" data-nolex style="--dc:${color || "#2E7D5B"}">${rows.map(r => `<div class="r"><span>${r[0]}</span><i style="--w:${Math.max(0, r[1] / max * 100).toFixed(1)}%"></i><b>${r[2]}</b></div>`).join("")}</div>`; }
function pic(id){ const b = C.bilder[id]; if(!b) return "";
  return `<figure class="kpic" data-nolex><img src="${b.src}" alt="${b.alt || ""}" onerror="this.parentNode.remove()"><figcaption>${b.cap || "KI-Bild"}</figcaption></figure>`; }
function kap(items, cur){ return `<nav class="kap" aria-label="Kapitel">${items.map(it => `<button type="button" class="${it.ok ? "ok" : ""}${it.id === cur ? " cur" : ""}" data-kap="${it.id}" ${it.id === cur ? 'aria-current="step"' : ""}><span class="c">${it.nr}</span>${it.t}</button>`).join("")}</nav>`; }
const SEAL = `<svg class="seal" viewBox="-30 -30 60 60" aria-hidden="true"><circle r="27" fill="none" stroke="#C8643B" stroke-width="2.5"/><g fill="none" stroke="#0F3B46" stroke-width="1.6"><circle r="18"/><ellipse rx="7.5" ry="18"/><line x1="-18" x2="18"/></g></svg>`;
function cert(o){window.lwFertig&&lwFertig();
  const d = new Date().toLocaleDateString("de-DE", {day:"numeric", month:"long", year:"numeric"});
  return `<div class="cert"><div class="ck">Zertifikat</div><h3>${o.titel}</h3><input type="text" aria-label="Dein Name" placeholder="Dein Name" autocomplete="off"><p>${o.text}</p><p class="meta">${o.meta || ""} · ${d}</p>${SEAL}<div class="kbtns" style="justify-content:center"><button class="kbtn" type="button" onclick="window.print()">Zertifikat drucken</button></div></div>`;
}
function enrich(root, scope){
  if(!root) return; closeLex();
  const sel = scope || ".info,.kx";
  const roots = Array.from(root.querySelectorAll(sel)); if(root.matches && root.matches(sel)) roots.unshift(root);
  glossify(roots);
}

/* ---- Chatnachrichten (QX8.chat = {name, info, img}) ---- */
function chat(msgs){ const c = C.chat; if(!c || !msgs || !msgs.length) return "";
  const av = `<div class="av" aria-hidden="true">${c.name[0]}${c.img ? `<img src="${c.img}" alt="" onerror="this.remove()">` : ""}</div>`;
  return `<div class="kchat" data-nolex>${av}<div class="bd"><div class="nm"><b>${c.name}</b>${c.info ? " · " + c.info : ""}</div>${msgs.map(m => `<span class="msg">${m}</span>`).join("")}</div></div>`; }
window.Q8 = {enrich, box, bars, pic, kap, cert, lexList, closeLex, showLex, chat};
})();
