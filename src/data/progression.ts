// Cumulative experience thresholds. Level seven remains the cap; later
// levels demand broader experience rather than repeated trivial actions.
export const milestones=[0,12,36,84,168,288,432] as const
export const progression={rate:1}
export const maxExperience=milestones[milestones.length-1]!
export function experienceLevel(x:number){
  return milestones.reduce((level,threshold,i)=>x>=threshold?i+1:level,1)
}
export function legacyExperience(x:number){
  const stage=Math.floor(x/5)
  if(stage===6)return maxExperience
  return Math.floor(milestones[stage]!+(x%5)/5*(milestones[stage+1]!-milestones[stage]!))
}
export function experienceAward(practice:number,challenge:number){
  if(practice>=3)return 0
  const base=practice===0?2+Math.min(2,Math.max(0,challenge-1)):1
  return Math.max(1,Math.round(base*progression.rate))
}
