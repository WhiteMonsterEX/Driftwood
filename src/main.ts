import './ui/base.css'
import { start } from './core/start'

async function boot() {
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('lab')) {
    const { AssetLab } = await import('./scenes/AssetLab')
    start(AssetLab)
  } else if (import.meta.env.DEV && new URLSearchParams(location.search).has('foundation')) {
    const { Foundation } = await import('./scenes/Foundation')
    document.querySelector<HTMLElement>("#title")!.hidden = false
    document.querySelector<HTMLElement>("footer")!.hidden = false
    start(Foundation)
  } else {
    const { prepareMeadow } = await import('./ui/meadow')
    prepareMeadow()
    const { GrassPreview } = await import('./scenes/GrassPreview')
    start(GrassPreview)
  }
}

void boot().catch(error => {
  document.querySelector('#status')!.textContent = 'Renderer failed to start'
  console.error(error)
})
