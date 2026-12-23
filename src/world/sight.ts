import { width, north } from './cavern'

// Ray depths are measured along the dominant axis. Adjacent octants share
// their diagonal. Rays visit both sides of a pixel corner before advancing.
const slopes=320
const pitch=3, radius=120, rise=64
export const field={pitch,rx:radius,ry:radius+rise,w:radius*2+1,h:radius*2+1+rise}

export function sight(blocked:Uint8Array){
  const {w,h,rx,ry}=field
  const horizon=new Uint16Array(slopes*8)
  const angles=new Uint16Array(w*w),falloff=new Uint8Array(w*w)
  const rock=new Uint8Array(w*h)
  const fog=new Uint8ClampedArray(w*h)
  let cx=Infinity,cy=Infinity
  for(let j=-radius;j<=radius;j++)for(let i=-radius;i<=radius;i++){
    const x=Math.abs(i),y=Math.abs(j),a=(i<0?2:0)+(j<0?4:0)+(y>x?1:0)
    const k=(j+radius)*w+i+radius
    angles[k]=a*slopes+Math.min(slopes-1,Math.round(slopes*Math.min(x,y)/(Math.max(x,y)||1)))
    const t=Math.min(1,Math.max(0,(radius-Math.hypot(i,j))/61))
    falloff[k]=Math.round(255*t*t*(3-2*t))
  }

  function update(x:number,y:number){
    if(cx===x&&cy===y)return false
    cx=x;cy=y
    const origin=x+(y-north)*width
    for(let oct=0;oct<8;oct++){
      const dx=oct&2?-1:1,dy=oct&4?-width:width
      const major=oct&1?dy:dx,minor=oct&1?dx:dy
      for(let i=0;i<slopes;i++){
        let index=origin,error=slopes/2,d=1
        for(;d<=radius*pitch;d++){
          if(blocked[index+major]!==0)break
          error+=i
          if(error>=slopes){
            if(blocked[index+minor]!==0||blocked[index+minor+major]!==0)break
            index+=minor;error-=slopes
          }
          index+=major
        }
        horizon[oct*slopes+i]=d
      }
    }

    // Extend sight up the face of the first wall only. Any new floor,
    // including an unseen passage over a narrow rib, ends the projection.
    for(let i=0;i<w;i++){
      const dx=i-rx
      let face=0
      for(let j=h-1;j>=0;j--){
        const k=j*w+i,l=k-rise*w,dy=j-ry
        const solid=blocked[origin+(dy*width+dx)*pitch]!==0
        rock[k]=Number(solid)
        if(!solid){
          face=l>=0&&Math.max(Math.abs(dx),Math.abs(dy))*pitch<horizon[angles[l]!]! ? falloff[l]!:0
        }else face=Math.max(0,face-2)
        fog[k]=face
      }
    }
    // The sides of a visible opening expose a little stone too. Limit this
    // extra relief to the rock itself, never flood it into a hidden floor.
    for(let k=w;k<fog.length;k++)if(rock[k])
      fog[k]=Math.max(fog[k]!,fog[k-w]!-23,fog[k-1]!-15)
    for(let k=fog.length-w-1;k>=0;k--)if(rock[k])
      fog[k]=Math.max(fog[k]!,fog[k+1]!-15)
    // Feather inwards only. Never carry visible floor into a cast shadow.
    // A pair of distance sweeps softens the silhouette without a time lag.
    for(let k=w+1;k<fog.length;k++)
      fog[k]=Math.min(fog[k]!,fog[k-w]!+16,fog[k-1]!+16,fog[k-w-1]!+23,fog[k-w+1]!+23)
    for(let k=fog.length-w-2;k>=0;k--)
      fog[k]=Math.min(fog[k]!,fog[k+w]!+16,fog[k+1]!+16,fog[k+w-1]!+23,fog[k+w+1]!+23)
    for(let i=0;i<fog.length;i++){
      const t=fog[i]!/255
      fog[i]=255*t*t*(3-2*t)
    }
    return true
  }
  function sample(x:number,y:number){
    const u=(x-cx)/pitch+rx,v=(y-cy)/pitch+ry
    const i=Math.floor(u),j=Math.floor(v)
    if(i<0||i>=w-1||j<0||j>=h-1)return 0
    const k=j*w+i,a=u-i,b=v-j
    return ((1-b)*((1-a)*fog[k]!+a*fog[k+1]!)+b*((1-a)*fog[k+w]!+a*fog[k+w+1]!))/255
  }
  return {update,sample,fog}
}
