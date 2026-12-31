import {stone,surfaces} from './materials.js'
import {hallKit} from './campusHallKit.js'
import {groveFrame,groveLocal,grovePath,groveWidth,onGrovePath,lakeStepCentre as centre,lakeSteps} from './libraryGardenPlan.js'

// The paving eases up from the plaza before the short drop to the lake.
// End the lateral shift on the upper landing so the treads are rectangular.
const base=.049
// Draw the grove stair in its own frame, +Z downhill. Leave a flat landing
// at both ends for the turn off the bank and the crossing on the plaza.
const diagonal={x:0,endX:0,z:1.6,level:groveFrame.length-8,end:groveFrame.length-3,
  width:groveWidth,count:4,tread:.46,rise:.12,pad:4.22}
const clamp=t=>Math.max(0,Math.min(1,t))
const crest=s=>s.end-s.count*s.tread
function grade(s,z){
  const up=clamp((z-s.z)/(s.level-s.z)),down=clamp((s.end-z)/(s.count*s.tread))
  return s.count*s.rise*Math.min(up,down)
}

export function lakeStepHeight(x,z){
  for(const s of lakeSteps){
    if(z>=s.z&&z<=s.end&&Math.abs(x-centre(s,z))<=s.width/2)return grade(s,z)
  }
  if(onGrovePath(x,z))return grade(diagonal,groveLocal(x,z)[1])
  return 0
}

function sideBlocked(s,x,z,r){
  return z>=s.z-r&&z<=s.end+r&&Math.abs(Math.abs(x-centre(s,z))-(s.width/2-.1))<r+.12
}
export function lakeRailBlocked(x,z,r=.235){
  // Follow both raked rails rather than blocking the bounding rectangle of
  // the diagonal path. The full-width aprons remain open at either end.
  for(const s of lakeSteps)if(sideBlocked(s,x,z,r))return true
  return onGrovePath(x,z,r+.12)&&sideBlocked(diagonal,...groveLocal(x,z),r)
}

export function buildLakeSteps(k){
  buildPlatforms(k,lakeSteps,'图书馆南阶 · 湖岸双平台','#d5cbb7')
  const grove=hallKit(k.group,'图书馆 · 西南林间斜阶',...grovePath[0])
  grove.group.rotation.y=groveFrame.yaw
  buildPlatforms(grove,[diagonal],'穿林石径','#d5d3c9')
  grove.finish()
}
function buildPlatforms(k,stairs,name,color){
  const map=typeof document==='undefined'?null:stone(color,8,.115)
  const deck=surfaces(k.group,name,map)
  for(const s of stairs){
    const half=s.width/2,top=base+s.rise*s.count,edge=crest(s)
    function slab(a,b,ya,yb){
      const x=centre(s,a),dx=centre(s,b)-x
      deck.face(0xffffff,x+dx-half,yb,b,s.width/7,(b-a)/7,s.width,0,0,-dx,ya-yb,a-b)
      // Retaining faces run below the lawn. Keep a neat stone coping above.
      for(const side of [-1,1]){
        const u=x+side*(half-.1),dz=b-a,dy=yb-ya
        const tilt=-Math.atan2(dy,dz)
        k.out(0xaaa397,u+dx/2,(ya+yb)/2-.51,(a+b)/2,.175,1.1,Math.hypot(dz,dy),0,tilt,dx)
        k.out(0xd7d2c4,u+dx/2,(ya+yb)/2+.068,(a+b)/2,.234,.112,Math.hypot(dz,dy),0,tilt,dx)
      }
    }
    slab(s.z,s.level,base,top)
    slab(s.level,edge,top,top)
    const pad=s.end+s.pad
    deck.face(0xf9f6eb,s.endX-half-.33,base,pad,(s.width+.66)/7,s.pad/7,s.width+.66,0,0,0,0,-s.pad)
    // Stone treads, light nosings, dark anti-slip grooves and staggered joints.
    for(let i=0;i<s.count;i++){
      const z=edge+(i+1)*s.tread,y=top-i*s.rise
      k.out(i%2?0xccc3b2:0xd4cbb9,s.endX,y/2,z-s.tread/2,s.width,y,s.tread+.001)
      k.out(0xebe5d5,s.endX,y-.021,z-.012,s.width,.042,.045)
      k.out(0x857f76,s.endX,y+.003,z-.062,s.width-.3,.008,.027)
      for(let d=1.21+.605*(i%2);d<s.width-.35;d+=1.21)
        k.out(0xa6a094,s.endX-half+d,y+.003,z-s.tread/2,.012,.006,s.tread-.08)
      for(const side of [-1,1])
        k.out(0xbeb6a5,s.endX+side*(half-.1),y/2+.064,z-s.tread/2,.22,y+.129,s.tread)
    }
    // Low granite edging in the grove, metal railings on the open lawn.
    if(s===diagonal)continue
    for(const side of [-1,1]){
      const point=(z,h)=>[centre(s,z)+side*(half-.1),base+grade(s,z)+h,z]
      for(const [a,b] of [[s.z,s.level],[s.level,edge],[edge,s.end]]){
        const n=Math.ceil((b-a)/1.42)
        for(const h of [.34,.64,1.03])k.line(h===1.03?0x344e50:0x607576,point(a,h),point(b,h),h===1.03?.047:.023)
        for(let i=0;i<n;i++){
          const z=a+(b-a)*i/n
          k.line(0x486360,point(z,.12),point(z,1.03),.036)
          k.box(0x536967,...point(z,.16),.145,.068,.15)
        }
      }
      k.line(0x445f5f,point(s.end,.12),point(s.end,1.03),.043)
    }
  }
  deck.finish()
}
