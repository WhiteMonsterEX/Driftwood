import { chamber } from './karst'

const bake=chamber()
for(let step=bake.next();;step=bake.next()){
  if(!step.done)continue
  const canvas=(step.value.canvas as OffscreenCanvas).transferToImageBitmap()
  const pool=(step.value.pool as OffscreenCanvas).transferToImageBitmap()
  self.postMessage({canvas,pool},{transfer:[canvas,pool]})
  break
}
