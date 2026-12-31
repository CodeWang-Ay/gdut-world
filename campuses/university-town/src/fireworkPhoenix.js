import {CubicBezierCurve,Vector2} from 'three'

const gold=0xffab39,ivory=0xffdd96,amber=0xdc7024
const deep=0x21359a,jade=0x008879,mint=0x45efaa
const flight=[deep,jade,mint],coverts=[jade,deep,0x49b4e7],warm=[amber,gold,ivory]

// The point shader adds colours directly in display space. Blend the same
// channels along the feather without changing the placement of the sparks.
function mix(a,b,t){
  const red=(a>>16)*(1-t)+(b>>16)*t
  const green=((a>>8)&255)*(1-t)+((b>>8)&255)*t
  const blue=(a&255)*(1-t)+(b&255)*t
  return (red<<16)|(green<<8)|Math.round(blue)
}

// One wing, from the longest primaries to the low curling feathers.
// The tips also give the flying comets their directions.
const wing=[
  [14,16,31,34,48,27,68,53,5.1],
  [19,14,34,29,54,20,77,43,5.8],
  [22,11,41,22,58,13,80,31,6.1],
  [24,8,43,15,61,4,78,18,6.2],
  [24,5,43,10,60,-4,74,6,5.8],
  [23,3,43,4,54,-12,68,-5,5.4],
  [22,2,39,0,49,-20,60,-14,5],
  [22,1,37,-2,41,-23,51,-24,4.2],
  [23,0,35,-6,33,-25,41,-32,3.4]
]

export function phoenixStars(star,random){
  const jitter=r=>r*(2*random()-1)
  // Distribute sparks by arc length and distance from the feather shaft.
  // Each shaft picks up a little of the feather colour towards the tip.
  function feather([x,y,ax,ay,bx,by,tx,ty,width],side,[root,mid,tip],edge,depth=0){
    const curve=new CubicBezierCurve(new Vector2(x,y),new Vector2(ax,ay),new Vector2(bx,by),new Vector2(tx,ty))
    const points=curve.getSpacedPoints(Math.ceil(curve.getLength()*4))
    for(let i=1;i<points.length;i++){
      const p=points[i],u=i/(points.length-1)
      const dx=p.x-points[i-1].x,dy=p.y-points[i-1].y
      const size=width*Math.sin(Math.PI*u)**.78*(.58-.17*u)
      const len=Math.hypot(dx,dy)
      const count=Math.ceil(2.9*size)
      const vane=u<.5?mix(root,mid,2*u):mix(mid,tip,2*u-1)
      const rim=mix(edge,tip,u*u*.14)
      for(let j=0;j<count;j++){
        const v=j===0?.88:jitter(1)
        const offset=size*v
        const tint=j===0?rim:mix(vane,rim,Math.max(0,v)**3*.32)
        star(side*(p.x-dy*offset/len+jitter(.21)),p.y+dx*offset/len+jitter(.21),0,
          tint,j===0?.78:.69,depth+1.3*Math.sin(u*Math.PI))
      }
    }
  }
  for(const side of [-1,1]){
    wing.forEach((path,i)=>feather(path,side,flight,i%3===0?ivory:gold))
    // Overlapping coverts fold back across the roots of the flight feathers.
    feather([3,5,21,39,33,20,51,44,5.2],side,coverts,gold,1)
    feather([4,3,16,29,33,16,46,30,5],side,flight,ivory,1)
    feather([3,1,18,22,26,12,40,19,5],side,coverts,gold,1)
    feather([3,0,17,17,26,8,35,11,4.4],side,flight,ivory,1)
    feather([2,-2,10,9,22,7,29,4,3.4],side,coverts,gold,1)
    feather([5,-1,19,7,34,1,31,-16,1.65],side,warm,gold)
    // The tail fans out beneath the gap reserved for the lettering.
    feather([1,-22,9,-34,31,-23,48,-38,2.5],side,flight,ivory)
    feather([1,-23,10,-41,31,-27,36,-46,4.2],side,flight,gold)
    feather([0,-22,7,-42,23,-34,20,-51,4.7],side,flight,mint)
    feather([0,-22,1,-41,12,-43,6,-56,3.6],side,flight,gold)
    feather([0,19,7,13,9,6,0,-3,6.1],side,coverts,gold,2)
  }
  // Breast, curved neck and the long, wind-swept crest.
  feather([0,-3,9,16,-13,22,4,32,7.8],1,warm,ivory,3)
  feather([4,30,-4,26,6,17,5,10,2.8],1,warm,ivory,3)
  feather([0,-2,-1,11,-17,17,-5,29,2.2],1,flight,gold,2)
  feather([0,32,-7,35,-3,45,-15,47,2.8],1,flight,ivory)
  feather([1,32,-10,29,-12,44,-23,40,3.7],1,flight,gold)
  feather([0,31,-10,24,-16,39,-29,33,2.8],1,coverts,ivory)
  feather([3,32,6,42,-6,43,-2,52,2.6],1,warm,ivory)
  // Leave an unlit eye in the gold head. The beak has a curled upper tip.
  for(let i=0;i<490;i++){
    const a=i*2.4,r=Math.sqrt(random())
    const x=2.6+5.8*r*Math.cos(a),y=31+3.6*r*Math.sin(a)+.12*x
    if(Math.hypot(x-5,y-32)<1.22)continue
    star(x,y,0,y>32?ivory:gold,.87,3.8)
  }
  feather([6,32,11,32,13,31,14,27,3],1,warm,ivory,4)
  feather([5,29,8,28,10,29,12,27,1],1,warm,gold,4)
}

// Launch in two fans. The primary stars ignite smaller clusters along
// the leading edges, followed by the long trails from the tail.
export function phoenixSprays({threads,lights,smoke},random){
  const jitter=r=>r*(2*random()-1)
  function glow(at,x,y,r,life,color,power){
    lights.add(at,x,y,0,0,0,0,0,life,r,-1,color,power)
  }
  glow(0,0,5,92,3.15,deep,.16)
  lights.add(0,0,0,0,0,0,0,0,.74,32,0,ivory,1.8)
  for(const side of [-1,1]){
    for(const [i,path] of wing.entries()){
      const x=side*path[6],y=path[7]
      const start=.05*i
      glow(.6+start,x*.76,y*.78,24,3.1,jade,.14)
      smoke.add(.5+start,x*.8,y*.8,-3,-5,3,0,0,2.8,19,0,deep,.17)
      for(let k=0;k<32;k++){
        const at=start+.18*random(),z=jitter(10),life=2.1+random()*1.52
        const dx=x*(1+random()*.23),dy=y+jitter(6)+4
        const hue=k%7===0?ivory:k%3?jade:gold,fall=.75+random()*1.12
        threads.add(at,0,0,0,dx,dy,z,fall,life,.24+random()*.24,1.06,hue,.66)
        lights.add(at,0,0,0,dx,dy,z,fall,life+.24,1+random(),2,hue,1.11)
      }
      const flash=1.24+i*.164
      glow(flash,x,y,11,1.2,gold,.39)
      for(let j=0;j<51;j++){
        const a=j*2.4,d=1+random()**2*8,life=.73+.72*random()
        const dx=d*Math.cos(a),dy=d*Math.sin(a)
        threads.add(flash,x,y,0,dx,dy,0,2.7,life,.2,.44,gold,.8)
        lights.add(flash,x,y,0,dx,dy,0,2.7,life,1.37,1,ivory,1.27)
      }
    }
    for(let j=0;j<115;j++){
      const d=random(),at=.98+random()*1.13,x=side*d*40,y=-25-8*d
      const dx=side*(4+d*16+jitter(3)),dy=-5+jitter(4),fall=2.1+2.3*random()
      const life=1.74+random()*1.07
      threads.add(at,x,y,0,dx,dy,0,fall,life,.31,1.16,j%3?jade:gold,.66)
      lights.add(at,x,y,0,dx,dy,0,fall,life,1.48,1,j%3?mint:ivory,1.38)
    }
  }
}
