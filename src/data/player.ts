// Native pixels and seconds. Keep editor-facing values as plain data.
export const movement = {
  walk: 85, run: 146, acceleration: 1150, maxSeconds: .15, step: 1,
  feet: { x: 4, y: 3 }, searchRadius: 96,
  spawn: { row: 60, setback: .95, inland: 6 },
  water: { ankle: .18, limit: 1.35, ankleRate: .93, shallowRate: .63, immersion: 13 },
  zoom: { initial: 2, min: 1, max: 4, key: 'driftwood.zoom' },
  controls: {
    up: ['ArrowUp','KeyW'], down: ['ArrowDown','KeyS'],
    left: ['ArrowLeft','KeyA'], right: ['ArrowRight','KeyD'],
    run: ['ShiftLeft','ShiftRight'], deadZone: .14,
  },
}
export const appearance = {
  width:24,height:40,anchor:{x:12,y:39},
  rows:{ south:0, east:1, north:2, west:3 },
  idle:0, steps:[1,0,2,0], stride:32,
  order:['body','feet','legs','shirt','face','hair','outerwear','accessory','equipment'],
  layers:[{slot:'body',x:0,y:0}],
}
export type Facing=keyof typeof appearance.rows
export type Look=typeof appearance

// Centers and half extents relative to the homestead pivot. The center
// stair opening is separate from the elevated flanks of the gallery.
export const propertyBounds = {
  wall: [2,-71,100,33],
  westPier: [-60,-18,37,13], eastPier: [63,-18,40,13],
  westReturn:[-93,-35,6,11], eastReturn:[97,-35,6,11],
  shed:[192,-118,35,19], well:[-176,14,21,10],
  barrel:[151,-85,15,7], bench:[222,-69,22,6], chair:[184,-60,8,6],
  trellis:[111,85,21,4], cart:[52,151,17,6], bed:[120,128,20,8],
  trench:[184,132,20,5], stakes:[206,84,17,3],
} as const
