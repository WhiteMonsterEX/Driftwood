import './play.css'
export function preparePlay(){
  const root=document.querySelector('#app')!
  root.className='play'
  root.querySelector('#title')!.remove()
  root.querySelector('footer')!.remove()
  root.insertAdjacentHTML('beforeend',`
    <button id="menu" aria-controls="panel" aria-expanded="false" aria-label="Driftwood menu">
      <svg viewBox="0 0 26 26" aria-hidden="true"><path d="M2 19q3-3 6 0t6 0t6 0t5 0M5 15h16M13 3v10m0-9L5 13h8m3-6 5 6h-5z"/></svg>
      Driftwood <span>⌄</span>
    </button>
    <div id="panel" hidden>
      <strong>Living World</strong>
      <p>Walk with WASD or the arrow keys. Hold Shift to run. On touch, steer with the stick and hold Run.</p>
      <label>Grid <input type="range" id="opacity" min="0" max="40" value="0"><output>0%</output></label>
      <a href="?guide">Field guide &amp; development preview ↗</a>
    </div>
    <div id="magnify" role="group" aria-label="Zoom">
      ${[1,2,3,4].map(n=>'<button data-zoom="'+n+'">'+n+'×</button>').join('')}
    </div>
    <div id="stick" aria-label="Movement joystick"><span></span></div>
    <button id="run" aria-pressed="false">Run</button>
    <div id="status" role="status">Rebuilding Home: Cottage · v0.0.14.1</div>`)
}
