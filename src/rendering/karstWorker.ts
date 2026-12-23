import { chamber } from './karst'

const bake=chamber()
for(let step=bake.next();;step=bake.next()){
  if(!step.done)continue
  const canvas=(step.value.canvas as OffscreenCanvas).transferToImageBitmap()
  const pool=(step.value.pool as OffscreenCanvas).transferToImageBitmap()
  const bands=(step.value.bands as OffscreenCanvas).transferToImageBitmap()
  const {blocked,boulders}=step.value
  self.postMessage({canvas,pool,bands,blocked,boulders},{transfer:[canvas,pool,bands,blocked.buffer]})
  break
}
