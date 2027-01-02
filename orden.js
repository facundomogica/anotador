// Cambiar el orden de los jugadores arrastrando ≡, sin borrar nombres. Lo usan todos los anotadores.
(()=>{
const css=document.createElement("style");
css.textContent=`.asa{flex:none;width:40px;height:46px;border:0;border-radius:12px;background:none;color:inherit;opacity:.8;font:900 24px/1 system-ui,sans-serif;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;padding:0}
.asa:focus-visible{outline:3px solid currentColor;opacity:1}
.asa-on{position:relative;z-index:3;opacity:.95;filter:drop-shadow(0 8px 10px rgba(0,0,0,.3))}.asa-on .asa{cursor:grabbing;opacity:1}
.asa-h{font-size:14px;opacity:.75;margin:2px 0 10px}
.asa-b{display:block;width:100%;min-height:44px;margin:0 0 10px;border:2px solid var(--line);border-radius:12px;background:none;color:inherit;font:700 15px/1.2 system-ui,sans-serif;cursor:pointer}.asa-b[hidden]{display:none}
.asa-l{margin:14px 0 0}.asa-l>div{display:flex;align-items:center;gap:10px;min-height:52px;margin-bottom:6px;padding:0 12px 0 4px;border:2px solid var(--line);border-left:8px solid var(--c);border-radius:14px;background:var(--card)}
.asa-l b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:18px}`;
document.head.appendChild(css);
const mover=(a,de,a2)=>{a.splice(a2,0,a.splice(de,1)[0]);return a};

// box: la lista; alMover(de,a): se llama al soltar. Con teclado: flechas arriba y abajo sobre ≡.
function ordenable(box,alMover,ayuda,borrar){
  const filas=[...box.children];if(filas.length<2)return;
  filas.forEach((f,i)=>{
    const h=document.createElement("button");h.type="button";h.className="asa";h.textContent="≡";
    const inp=f.querySelector("input"),n=()=>(inp?inp.value.trim():f.dataset.n)||"Jugador "+(i+1);
    h.setAttribute("aria-label",`Mover a ${n()}. Arrastrá, o usá las flechas arriba y abajo`);
    f.prepend(h);
    h.onkeydown=e=>{const d=e.key==="ArrowUp"?-1:e.key==="ArrowDown"?1:0;if(!d)return;e.preventDefault();const a=i+d;if(a<0||a>=filas.length)return;
      const id=box.id;alMover(i,a);const nb=id&&document.getElementById(id),x=nb&&nb.querySelectorAll(".asa")[a];if(x)x.focus()};
    h.onpointerdown=e=>{
      if(e.button)return;e.preventDefault();
      if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
      const y0=e.pageY,R=filas.map(x=>x.getBoundingClientRect()),paso=R.length>1?R[1].top-R[0].top:R[0].height;let a=i,fin=false;
      try{h.setPointerCapture(e.pointerId)}catch(x){}
      f.classList.add("asa-on");filas.forEach(x=>{if(x!==f)x.style.transition="transform .15s"});
      const mueve=ev=>{if(ev.pointerId!==e.pointerId)return;ev.preventDefault();
        const dy=Math.max(-i*paso-12,Math.min((filas.length-1-i)*paso+12,ev.pageY-y0));f.style.transform=`translateY(${dy}px)`;
        a=Math.max(0,Math.min(filas.length-1,i+Math.round(dy/paso)));
        filas.forEach((x,k)=>{if(x!==f)x.style.transform=k>i&&k<=a?`translateY(${-paso}px)`:k<i&&k>=a?`translateY(${paso}px)`:""})};
      const suelta=ev=>{if(fin||ev.pointerId!==e.pointerId)return;fin=true;
        h.removeEventListener("pointermove",mueve);h.removeEventListener("pointerup",suelta);h.removeEventListener("pointercancel",suelta);
        f.classList.remove("asa-on");filas.forEach(x=>{x.style.transition=x.style.transform=""});
        if(ev.type==="pointerup"&&a!==i)alMover(i,a)};
      h.addEventListener("pointermove",mueve);h.addEventListener("pointerup",suelta);h.addEventListener("pointercancel",suelta)};
  });
  if(ayuda!==false){const p=document.createElement("p");p.className="asa-h";p.textContent="Para cambiar el orden, arrastrá ≡ hacia arriba o hacia abajo.";box.after(p);if(borrar!==false)botonBorrar(box,p)}
}

// Botón para vaciar todos los nombres de una. Si fue sin querer, el mismo botón los devuelve.
function botonBorrar(box,despues){
  const ins=[...box.querySelectorAll("input")],b=document.createElement("button");let antes=null;
  const pone=v=>ins.forEach((x,i)=>{x.value=v?v[i]:"";x.dispatchEvent(new Event("input",{bubbles:true}))});
  const pinta=()=>{b.textContent=antes?"↶ Recuperar los nombres":"Borrar todos los nombres";b.hidden=!antes&&!ins.some(x=>x.value.trim())};
  b.type="button";b.className="asa-b";
  b.onclick=()=>{if(antes){const v=antes;antes=null;pone(v)}else{const v=ins.map(x=>x.value);pone(null);antes=v}pinta()};
  ins.forEach(x=>x.addEventListener("input",e=>{if(e.isTrusted){antes=null;pinta()}}));
  pinta();despues.after(b);
}

// Con la partida empezada: abre la hoja de la página y devuelve perm (perm[lugar nuevo] = lugar de antes).
function ordenarPartida(nombres,colores,listo){
  const hoja=document.getElementById("sheet"),sh=document.getElementById("sh");let perm=nombres.map((_,i)=>i);
  sh.innerHTML=`<h2 id="shT">Cambiar el orden</h2><p class="muted" style="margin:0">Arrastrá ≡. Cada uno se queda con sus puntos.</p><div class="asa-l" id="asaL"></div><div class="shb"><button class="ghost" id="cx">Cancelar</button><button class="big" id="ok">Guardar orden</button></div>`;
  const dibuja=()=>{const l=document.getElementById("asaL");l.innerHTML="";
    perm.forEach(j=>{const d=document.createElement("div"),b=document.createElement("b");d.style.setProperty("--c",colores[j]);d.dataset.n=nombres[j];b.textContent=nombres[j];d.append(b);l.append(d)});
    ordenable(l,(de,a)=>{mover(perm,de,a);dibuja()},false)};
  dibuja();
  document.getElementById("cx").onclick=()=>hoja.classList.remove("on");
  document.getElementById("ok").onclick=()=>{hoja.classList.remove("on");listo(perm)};
  hoja.classList.add("on");
}
window.ordenMover=mover;window.ordenable=ordenable;window.ordenarPartida=ordenarPartida;
})();
