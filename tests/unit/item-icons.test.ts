import { expect,it } from 'vitest'
import { iconFrames } from '../../assets/items/inventory'
import { items } from '../../src/data/reclaim'
it('maps every obtainable item to a native inventory frame',()=>{
  expect(Object.keys(iconFrames).sort()).toEqual(Object.keys(items).sort())
})
