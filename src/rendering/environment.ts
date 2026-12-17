import type { Position } from '../world/spatial'
import type { Woodland } from '../world/woodland'
import type { View } from './meadow'

// Optional passes share one wind sample and one world-space viewport.
// Grass can be batched by chunk. Shadows and standing herbs follow it.
type Pass = (ctx: CanvasRenderingContext2D,view: View,world: Woodland,wind: Position)=>void
export type Environment = {
  wind: Position
  raisedGrass?: Pass
  atmosphere?: Pass
}
