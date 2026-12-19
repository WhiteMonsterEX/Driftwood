import { crops,varieties,type Species } from '../data/agriculture'
import { give } from '../entities/inventory'
import { advanceFarm } from '../world/farm'
import type { Work } from '../core/work'

export function farmLab(w:Work,ui:{save:()=>void},signal:AbortSignal,dirty:()=>void){
  const form=document.createElement('div')
  form.id='farmLab'
  form.style.cssText='position:absolute;top:calc(var(--top) + 108px);left:8px;background:#142b26;color:white;padding:4px'
  form.innerHTML='<small>Test garden · paused</small><br><select>'+
    varieties.map(k=>'<option value="'+k+'">'+k+'</option>').join('')+'</select><button>Stock</button>'+
    '<input type="number" min="0" value="15" style="width:54px"><button>+ sec</button>'
  document.getElementById('app')!.append(form)
  const update=()=>{w.changed=true;ui.save();dirty()}
  form.querySelector('button')!.onclick=()=>{
    give(w.data.pack,crops[form.querySelector('select')!.value as Species].seed,6)
    update()
  }
  form.querySelectorAll('button')[1]!.onclick=()=>{
    advanceFarm(w.data.farm,Math.min(3600,form.querySelector('input')!.valueAsNumber))
    update()
  }
  signal.addEventListener('abort',()=>form.remove(),{once:true})
}
