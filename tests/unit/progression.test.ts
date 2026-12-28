import { expect,it } from 'vitest'
import { fresh,read } from '../../src/core/progress'
import { learn,level } from '../../src/core/fieldbook'
import { maxExperience,legacyExperience,experienceLevel } from '../../src/data/progression'
it('keeps earned legacy levels and fractional progress at migration',()=>{
  for(let n=0;n<=30;n++)expect(experienceLevel(legacyExperience(n))).toBe(1+Math.floor(n/5))
  const d=fresh(42,{x:0,y:0})
  const raw=JSON.stringify({...d,version:5,restoration:undefined,book:{...d.book,xp:{...d.book.xp,Strength:17,Endurance:30}}})
  const next=read(raw,42)!
  expect(level(next,'Strength')).toBe(4)
  expect(next.book.xp.Endurance).toBe(maxExperience)
})
it('repetition cannot max attributes while varied work progresses gradually',()=>{
  const d=fresh(42,{x:0,y:0})
  for(let i=0;i<500;i++)learn(d,'fell','oak',2)
  expect(level(d,'Strength')).toBe(1)
  expect(d.book.xp.Strength).toBe(5)
  for(const subject of ['pine','magnolia','palmetto','timber'])learn(d,'fell',subject)
  expect(level(d,'Strength')).toBe(2)
  expect(read(JSON.stringify(d),42)).toEqual(d)
})
