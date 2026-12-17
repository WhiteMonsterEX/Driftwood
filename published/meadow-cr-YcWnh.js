var e=640,t=[`grass_base_01`,`grass_base_02`,`grass_base_03`,`grass_base_04`],n=[`tuft`,`flower`].flatMap(e=>Array.from({length:5},(t,n)=>`grass_${e}_0${n+1}`));function r(e){return()=>(e=Math.imul(1664525,e)+0x3c6ef35f>>>0)/4294967296}function i(){let e=r(1478);return Array.from({length:400},(t,n)=>{let r=e(),i=r<.4?0:r<.7?1:r<.88?2:3;return{x:n%20*32,y:Math.floor(n/20)*32,id:i,dx:Math.floor(e()*32),dy:Math.floor(e()*32)}})}function a(){let t=r(9327),i=[];for(let r=0;r<96;r++){let r=t()*e,a=t()*e,o=2+Math.floor(t()*6),s=t()<.42;for(let c=0;c<o;c++){let o=Math.round(r+(t()-.5)*103),c=Math.round(a+(t()-.5)*74);if(o<9||c<17||o>e-9||c>e-2||i.some(e=>Math.hypot(e.x-o,(e.y-c)*1.1)<19))continue;let l=s&&t()<.48,u=n.slice(l?5:0,l?10:5),d=u.filter(e=>!i.some(t=>t.kind===e&&Math.hypot(t.x-o,t.y-c)<50)),f=d.length?d:u;i.push({x:o,y:c,kind:f[Math.floor(t()*f.length)]})}}return i}function o(t,n,r){let i=e*r;return n>=i?Math.round((n-i)/2):Math.min(0,Math.max(n-i,Math.round(n/2-t*r)))}var s=e=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${e}"/></svg>`,c=s(`M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12`),l=s(`M12 2V7M12 17V22M2 12H7M17 12H22M19 12A7 7 0 1 1 5 12A7 7 0 1 1 19 12`),u=s(`M9 5L4 10L9 15M4 10H14A6 6 0 0 1 20 16V19`),d=s(`M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21`),f=e=>e.replace(`grass_`,``).replace(`_0`,` `);function p(){let e=document.querySelector(`#app`);e.className=`meadow`,e.querySelector(`#title`).remove(),e.querySelector(`footer`).remove(),e.insertAdjacentHTML(`afterbegin`,`
    <header>
      <div class="brand">Driftwood</div>
      <h1>Grass study <span>20 × 20 tiles</span></h1>
      <small>Candidate art · v0.0.2</small>
    </header>`),e.insertAdjacentHTML(`beforeend`,`
    <div class="bar">
      <p id="status" role="status">Loading grass…</p>
      <div class="settings">
        <div class="levels" role="group" aria-label="Zoom">
          ${[1,2,3,4].map(e=>`<button data-zoom="${e}">${e}×</button>`).join(``)}
        </div>
        <label for="opacity">${d} Grid <input type="range" id="opacity" min="0" max="40" value="7"
          aria-label="Grid opacity"><output id="percent" for="opacity">7%</output></label>
      </div>
      <div class="actions">
        <button id="plants" aria-label="Vegetation" title="Toggle vegetation">${c}<span>Plants</span></button>
        <button id="center" title="Center camera (Home)" aria-label="Center camera">${l}</button>
        <button id="undo" title="Undo last plant change" aria-label="Undo" disabled>${u}</button>
      </div>
    </div>
    <dialog aria-labelledby="editor-title">
      <h2 id="editor-title">Replace plant</h2>
      <div class="picker"></div>
      <div class="dialog-actions"><button id="remove">Remove</button><button id="cancel">Cancel</button></div>
    </dialog>`)}function m(e,t,r){let i=e=>document.querySelector(e),a=document.querySelectorAll(`[data-zoom]`),o=document.querySelector(`dialog`),s=o.querySelector(`.picker`),c=document.querySelector(`#opacity`),l=document.querySelector(`#status`),u={signal:t},d;for(let e of a)e.addEventListener(`click`,()=>r.zoom(Number(e.dataset.zoom)),u);c.addEventListener(`input`,()=>{document.querySelector(`#percent`).textContent=c.value+`%`,r.grid(c.valueAsNumber)},u),i(`#plants`).addEventListener(`click`,r.toggle,u),i(`#center`).addEventListener(`click`,r.center,u),i(`#undo`).addEventListener(`click`,r.undo,u),i(`#cancel`).addEventListener(`click`,()=>o.close(),u),i(`#remove`).addEventListener(`click`,()=>d(null),u);let p=n.map(t=>{let n=document.createElement(`button`);n.title=f(t),n.setAttribute(`aria-label`,f(t));let r=new Image;return r.src=e(t),r.alt=``,n.append(r),n.addEventListener(`click`,()=>d(t),u),s.append(n),n});return{sync(e,t,n){for(let t of a)t.setAttribute(`aria-pressed`,String(Number(t.dataset.zoom)===e));i(`#plants`).setAttribute(`aria-pressed`,String(t)),i(`#undo`).disabled=n===0,l.textContent=t?`Drag to pan · Tap a plant to edit`:`Drag to pan · Plants hidden`},edit(e,t){d=e=>{t(e),o.close()},document.querySelector(`#editor-title`).textContent=`Replace `+f(e),p.forEach((t,r)=>t.setAttribute(`aria-pressed`,String(n[r]===e))),o.showModal()}}}export{a,o as i,m as mountMeadow,e as n,i as o,p as prepareMeadow,n as r,t};