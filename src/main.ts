import './ui/base.css'
import { start } from './core/start'

async function boot() {
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('lab')) {
    const { AssetLab } = await import('./scenes/AssetLab')
    start(AssetLab)
  } else {
    const { Foundation } = await import('./scenes/Foundation')
    start(Foundation)
  }
}

void boot().catch(error => {
  document.querySelector('#status')!.textContent = 'Renderer failed to start'
  console.error(error)
})
