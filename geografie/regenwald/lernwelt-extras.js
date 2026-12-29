window.IMG=window.IMG||{};const QX = {"fig": null, "gloss": {"Breitengrad": {"t": "Gedachte Linien rund um die Erde, parallel zum Äquator. Mit ihnen gibt man an, wie weit ein Ort nördlich oder südlich vom Äquator liegt.", "f": ["Breitengrad"]}, "Kronendach": {"t": "Die dicht nebeneinanderstehenden Baumkronen. Sie bilden oben im Wald eine Art grünes Dach."}, "Liane": {"t": "Eine Kletterpflanze, die an Bäumen nach oben zum Licht wächst.", "f": ["Lianen", "Liane"]}, "Humus": {"t": "Die dunkle, fruchtbare Erde aus verrotteten Pflanzenresten.", "f": ["Humusschicht", "Humus"]}, "nährstoffarm": {"t": "Im Boden sind nur wenige Stoffe, die Pflanzen zum Wachsen brauchen."}, "Kleinlebewesen": {"t": "Winzige Tiere im Boden, zum Beispiel Würmer, Asseln und Milben."}, "zersetzen": {"t": "Abgestorbene Pflanzen und Tiere werden in winzige Teile zerlegt und zu Erde.", "f": ["zersetzt", "zersetzen"]}, "Alge": {"t": "Sehr einfache, oft winzig kleine Pflanzen, die an feuchten Orten wachsen.", "f": ["Algen", "Alge"]}, "Luftfeuchtigkeit": {"t": "Wie viel Wasserdampf in der Luft ist. Bei 100 Prozent ist die Luft ganz feucht."}, "Quellwolke": {"t": "Eine hohe, blumenkohlartige Wolke, aus der oft ein Gewitter wird.", "f": ["Quellwolken", "Quellwolke"]}, "Platzregen": {"t": "Ein plötzlicher, sehr heftiger Regen."}, "Ökosystem": {"t": "Ein Lebensraum mit allen Tieren und Pflanzen, die dort leben und voneinander abhängen."}, "ausgestorben": {"t": "Von einer Tier- oder Pflanzenart lebt kein einziges Lebewesen mehr."}, "Arzneimittel": {"t": "Ein anderes Wort für Medikamente."}, "Bodenschätze": {"t": "Wertvolle Stoffe im Boden, zum Beispiel Erze, Gold oder Erdöl."}, "Erbanlagen": {"t": "Die Baupläne in jedem Lebewesen. Sie bestimmen, wie es aussieht und wächst."}, "Kohlenstoff": {"t": "Ein Stoff, aus dem alle Pflanzen und Tiere zum Großteil bestehen. Wird Wald verbrannt, gelangt er als Gas in die Luft und heizt das Klima auf."}, "indigene Völker": {"t": "Völker, die schon seit sehr langer Zeit in einem Gebiet leben, lange bevor andere dazukamen."}, "Brachezeit": {"t": "Die Zeit, in der ein Feld nicht bebaut wird, damit sich der Boden erholt."}, "Weltklimakonferenz": {"t": "Ein großes Treffen von fast allen Ländern der Welt, bei dem sie über den Schutz des Klimas beraten."}, "Fonds": {"t": "Ein Topf mit Geld für einen bestimmten Zweck. Viele geben etwas hinein."}, "Plantage": {"t": "Ein sehr großes Feld, auf dem nur eine einzige Nutzpflanze angebaut wird, zum Beispiel Ölpalmen oder Kakao.", "f": ["Plantagen", "Plantage"]}, "kondensieren": {"t": "Wasserdampf kühlt ab und wird wieder zu winzigen Wassertropfen.", "f": ["kondensiert", "kondensieren"]}, "Malaria": {"t": "Eine gefährliche Krankheit mit hohem Fieber, die von Mücken übertragen wird."}, "Klimawandel": {"t": "Das Klima auf der Erde wird wärmer, vor allem weil Menschen viel Kohle, Öl und Gas verbrennen und Wälder roden."}}};
(function(){
const QXc = (typeof QX !== "undefined") ? QX : {fig:null, gloss:{}};
function figAv(){const f=QXc.fig;if(!f)return '<div class="av">🙂</div>';return f.img&&IMG[f.img]?`<div class="av" style="background-image:url(${IMG[f.img]});background-position:${f.pos||"center"};background-size:${f.size||"cover"}"></div>`:`<div class="av">${f.emoji||"🙂"}</div>`;}
function decorFig(root){root.querySelectorAll(".qfig:not([data-ok])").forEach(el=>{el.dataset.ok=1;const nm=QXc.fig?QXc.fig.name:"";el.innerHTML=figAv()+`<div class="sp">${nm?`<b class="nm">${nm} sagt:</b>`:""}${el.innerHTML}</div>`;});}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
function glossify(root){
  const G=QXc.gloss||{};const keys=Object.keys(G).sort((a,b)=>b.length-a.length);if(!keys.length)return;
  const used=new Set();
  const forms=[];keys.forEach(k=>{(G[k].f||[k]).forEach(f=>forms.push([f,k]));});
  forms.sort((a,b)=>b[0].length-a[0].length);
  const re=new RegExp("(^|[^A-Za-zÄÖÜäöüß])("+forms.map(x=>esc(x[0])).join("|")+")(?![A-Za-zÄÖÜäöüß])");
  const fmap=Object.fromEntries(forms);
  const walk=(n)=>{
    if(n.nodeType===3){
      let txt=n.nodeValue,m;
      while((m=re.exec(txt))){
        const w=m[2],k=fmap[w];
        if(used.has(k)){ const idx=m.index+m[1].length+w.length; const rest=txt.slice(idx); const before=document.createTextNode(txt.slice(0,idx)); n.parentNode.insertBefore(before,n); txt=rest; n.nodeValue=txt; continue;}
        used.add(k);
        const s=m.index+m[1].length;
        const pre=document.createTextNode(txt.slice(0,s));
        const sp=document.createElement("span");sp.className="gl";sp.textContent=w;sp.dataset.k=k;sp.tabIndex=0;sp.setAttribute("role","button");
        n.parentNode.insertBefore(pre,n);n.parentNode.insertBefore(sp,n);
        txt=txt.slice(s+w.length);n.nodeValue=txt;
      }
      return;
    }
    if(n.nodeType!==1)return;
    if(n.namespaceURI==="http://www.w3.org/2000/svg")return;const t=n.tagName;if(/^(H1|H2|H3|H4|BUTTON|SCRIPT|STYLE|FIGCAPTION)$/.test(t)||n.classList.contains("gl")||n.classList.contains("kitag")||n.classList.contains("kicker")||n.classList.contains("nm"))return;
    Array.from(n.childNodes).forEach(walk);
  };
  walk(root);
  root.querySelectorAll(".gl").forEach(el=>{const f=()=>showGl(el.dataset.k);el.onclick=f;el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();f();}};});
}
function showGl(k){const g=QXc.gloss[k];if(!g)return;closeGl();const d=document.createElement("div");d.id="glpop";d.setAttribute("role","dialog");
  d.innerHTML=`<button class="x" aria-label="Schließen">×</button><h4>📖 ${k}</h4><div>${g.t}</div>${g.img&&IMG[g.img]?`<img src="${IMG[g.img]}" alt="">`:""}`;
  document.body.appendChild(d);d.querySelector(".x").onclick=closeGl;}
function closeGl(){const o=document.getElementById("glpop");if(o)o.remove();}
window.closeGl=closeGl;
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeGl();});
function initVN(root){root.querySelectorAll(".vn:not([data-ok])").forEach(el=>{el.dataset.ok=1;const a=IMG[el.dataset.a],b=IMG[el.dataset.b];
  el.innerHTML=`<img src="${b}" alt=""><div class="top"><img src="${a}" alt=""></div><div class="ln"></div><span class="la">${el.dataset.la||"vorher"}</span><span class="lb">${el.dataset.lb||"nachher"}</span><input type="range" min="0" max="100" value="50" aria-label="Regler: vorher und nachher vergleichen">`;
  const inp=el.querySelector("input"),top=el.querySelector(".top"),ln=el.querySelector(".ln");
  const set=v=>{top.style.clipPath=`inset(0 ${100-v}% 0 0)`;ln.style.left=v+"%";};inp.oninput=()=>set(inp.value);set(50);});}
let bfTimers=[];
function initBF(root){bfTimers.forEach(clearInterval);bfTimers=[];root.querySelectorAll(".bf:not([data-ok])").forEach(el=>{el.dataset.ok=1;
  const caps=JSON.parse(el.dataset.caps);const n=caps.length;const img=IMG[el.dataset.img];const frames=el.dataset.frames?JSON.parse(el.dataset.frames):null;
  let st=`<div class="stage" style="--ar:${el.dataset.ar||"0.6"}">`;
  caps.forEach((c,i)=>{const fr=frames?frames[i]:null;st+=frames?`<div class="fr" style="background-image:url(${IMG[fr]});background-size:cover;background-position:center"></div>`:`<div class="fr" style="background-image:url(${img});background-size:${n*100}% 100%;background-position:${n>1?i/(n-1)*100:0}% 0"></div>`;});
  st+=`</div><div class="cap" aria-live="polite"><span class="n">1</span><span class="tx"></span></div><div class="ctl"><button class="btn light small pv">◀ zurück</button><button class="btn light small pl">⏸ Pause</button><button class="btn light small nx">weiter ▶</button><span class="dots">${caps.map(()=>"<span></span>").join("")}</span></div>`;
  el.innerHTML=st;let cur=0,run=true;const frs=el.querySelectorAll(".fr"),dots=el.querySelectorAll(".dots span");
  const show=i=>{cur=(i+n)%n;frs.forEach((f,j)=>f.classList.toggle("on",j===cur));dots.forEach((d,j)=>d.classList.toggle("on",j===cur));el.querySelector(".n").textContent=cur+1;el.querySelector(".tx").innerHTML=caps[cur];};
  show(0);const t=setInterval(()=>{if(run&&document.body.contains(el))show(cur+1);},Number(el.dataset.ms||3500));bfTimers.push(t);
  el.querySelector(".pv").onclick=()=>{run=false;el.querySelector(".pl").textContent="▶ Abspielen";show(cur-1);};
  el.querySelector(".nx").onclick=()=>{run=false;el.querySelector(".pl").textContent="▶ Abspielen";show(cur+1);};
  el.querySelector(".pl").onclick=()=>{run=!run;el.querySelector(".pl").textContent=run?"⏸ Pause":"▶ Abspielen";};
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){run=false;el.querySelector(".pl").textContent="▶ Abspielen";}
});}
function enrich(root){if(!root)return;decorFig(root);root.querySelectorAll(".info").forEach(glossify);initVN(root);initBF(root);if(window.QXanim)window.QXanim(root);}
window.QXenrich=enrich;window.QX7=function(root){root.querySelectorAll(".notiz").forEach(n=>{const h=n.querySelector(":scope>b");if(h)h.classList.add("nm");glossify(n);});};window.QXgloss=glossify;
function wegweiser(){
  const mains=STATIONS.map((s,i)=>[s,i]).filter(([s])=>!s.bonus&&!s.train);if(!mains.length)return;
  const st=mains.map(([s,i])=>{const r=stStars(s);return {i,done:r.m>0&&r.g===r.m,part:r.g>0};});
  let cur=st.findIndex(x=>!x.done);const fin=cur<0;if(fin)cur=st.length-1;
  const W=760,H=150,n=st.length,x=k=>40+k*(W-80)/(n-1||1),y=k=>k%2?118:68;
  let d=`M${x(0)},${y(0)}`;for(let k=1;k<n;k++){const mx=(x(k-1)+x(k))/2;d+=` C${mx},${y(k-1)} ${mx},${y(k)} ${x(k)},${y(k)}`;}
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Wegweiser: Station ${cur+1} von ${n}"><path d="${d}" fill="none" stroke="#e3d7b8" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 8"/>`;
  st.forEach((o,k)=>{const c=o.done?"#4caf50":k===cur?"#2f6fa3":"#b8c2cc";s+=`<g style="cursor:pointer" onclick="openStation(${o.i})"><circle cx="${x(k)}" cy="${y(k)}" r="17" fill="${c}" stroke="#fff" stroke-width="3"/><text x="${x(k)}" y="${y(k)+6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Nunito,sans-serif">${o.done?"✓":k+1}</text></g>`;});
  const fx=x(cur),fy=y(cur)-38;const f=QXc.fig;
  const figSvg=f&&f.img&&IMG[f.img]?`<clipPath id="wgc"><circle cx="${fx}" cy="${fy}" r="20"/></clipPath><circle cx="${fx}" cy="${fy}" r="22" fill="#fff"/><image href="${IMG[f.img]}" x="${fx-(f.svgW||60)/2+(f.svgX||0)}" y="${fy-(f.svgW||60)/2+(f.svgY||0)}" width="${f.svgW||60}" height="${f.svgW||60}" preserveAspectRatio="xMidYMid slice" clip-path="url(#wgc)"/>`:`<text x="${fx}" y="${fy+10}" text-anchor="middle" font-size="30">${(f&&f.emoji)||(K()?"🥾":"🚶")}</text>`;
  s+=`<g class="me">${figSvg}</g>`;
  s+=`<text x="${W-30}" y="${H-6}" text-anchor="end" font-size="22">${fin?"🏅":"🏁"}</text></svg>`;
  const box=document.createElement("div");box.className="weg";box.innerHTML=`<div class="wt">🧭 Dein Weg: ${fin?"Alle Stationen geschafft!":"Weiter mit Station "+(cur+1)}</div>`+s;
  const m=document.querySelector(".modes");if(m)m.after(box);
}
if(typeof home==='function'&&typeof openStation==='function'){const _home=home;window.home=home=function(){_home.apply(this,arguments);wegweiser();};
const _os=openStation;window.openStation=openStation=function(){_os.apply(this,arguments);enrich(document.getElementById("app")||document.body);};
const _play=play;window.play=play=function(){closeGl();_play.apply(this,arguments);enrich(document.getElementById("app")||document.body);};}
})();
(function(){
const STEPS=["Das Schiff fährt in die Schleusenkammer.","Das Tor hinter dem Schiff wird geschlossen.","Wasser wird eingelassen, bis es so hoch steht wie auf der anderen Seite.","Das vordere Tor öffnet sich.","Das Schiff fährt aus der Schleuse hinaus."];
const BOAT=[60,250,250,250,250,450];const WL=[150,150,150,90,90,90];const G1=[0,0,1,1,1,1];const G2=[1,1,1,1,0,0];
function svg(){return `<svg viewBox="0 0 560 200" style="width:100%;display:block;border-radius:14px;background:#dff0fb">
<rect x="0" y="150" width="190" height="50" fill="#5aa9e0"/><rect x="370" y="90" width="190" height="110" fill="#5aa9e0"/>
<rect x="0" y="180" width="190" height="20" fill="#8a7355"/><rect x="370" y="180" width="190" height="20" fill="#8a7355"/><rect x="190" y="180" width="180" height="20" fill="#8a7355"/>
<rect class="wl" x="190" y="150" width="180" height="50" fill="#5aa9e0" style="transition:all 1.6s ease-in-out"/>
<rect x="183" y="60" width="9" height="140" fill="#6b6b6b"/><rect x="368" y="60" width="9" height="140" fill="#6b6b6b"/>
<rect class="g1" x="186" y="60" width="8" height="120" fill="#c0392b" style="transition:transform 1s;transform-box:fill-box;transform-origin:center top"/>
<rect class="g2" x="366" y="60" width="8" height="120" fill="#c0392b" style="transition:transform 1s;transform-box:fill-box;transform-origin:center top"/>
<g class="bt" style="transition:transform 1.6s ease-in-out"><path d="M0,0 h70 l-10,16 h-50 z" fill="#fff" stroke="#2b3a4a" stroke-width="2"/><rect x="18" y="-16" width="26" height="16" fill="#e8a33d" stroke="#2b3a4a" stroke-width="2"/></g>
<text x="95" y="30" text-anchor="middle" font-size="15" font-family="Nunito,sans-serif" fill="#2b3a4a">unten</text><text x="465" y="30" text-anchor="middle" font-size="15" font-family="Nunito,sans-serif" fill="#2b3a4a">oben</text><text x="280" y="30" text-anchor="middle" font-size="15" font-weight="700" font-family="Nunito,sans-serif" fill="#2b3a4a">Schleusenkammer</text>
</svg>`;}
window.QXanim=function(root){root.querySelectorAll(".schleuse:not([data-ok])").forEach(el=>{el.dataset.ok=1;
 el.innerHTML=svg()+`<div class="bf"><div class="cap" aria-live="polite"><span class="n">1</span><span class="tx"></span></div><div class="ctl"><button class="btn light small pv">◀ zurück</button><button class="btn light small pl">⏸ Pause</button><button class="btn light small nx">weiter ▶</button></div></div>`;
 let k=0,run=!matchMedia("(prefers-reduced-motion: reduce)").matches;const q=s=>el.querySelector(s);
 const show=i=>{k=(i+6)%6;const s=Math.min(k,5);q(".wl").setAttribute("y",WL[k]);q(".wl").setAttribute("height",200-WL[k]);
  q(".g1").style.transform=G1[k]?"scaleY(1)":"scaleY(0.05)";q(".g2").style.transform=G2[k]?"scaleY(1)":"scaleY(0.05)";
  const by=(k>=3?WL[k]:150)-8;q(".bt").style.transform=`translate(${BOAT[k]}px,${by}px)`;
  q(".n").textContent=k===0?"▶":k;q(".tx").textContent=k===0?"Ein Schiff will von unten nach oben fahren.":STEPS[k-1];};
 show(0);const t=setInterval(()=>{if(!document.body.contains(el)){clearInterval(t);return;}if(run)show(k+1);},2600);
 q(".pv").onclick=()=>{run=false;q(".pl").textContent="▶ Abspielen";show(k-1);};q(".nx").onclick=()=>{run=false;q(".pl").textContent="▶ Abspielen";show(k+1);};
 q(".pl").onclick=()=>{run=!run;q(".pl").textContent=run?"⏸ Pause":"▶ Abspielen";};
 if(!run)q(".pl").textContent="▶ Abspielen";});};
})();
