const fork=-35

// The silver trails in fireworkCascade use the same curve and its tangent.
// Each carrier has its own fixed winding path through the rising column.
function treePath(x,h,z,seed,u){
  const bend=.054*Math.sin(8*u+19*seed)+.029*Math.sin(17*u-29*seed)+.014*Math.sin(31*u+11*seed)
  return [x*u*(.14+.86*u)+h*u*(.31+.69*u)*bend,fork+h*u*(1.56-.56*u),z*u]
}

export function cloudTree({threads,lights,smoke},random,report,start){
  const range=(lo,hi)=>lo+random()*(hi-lo),jitter=r=>range(-r,r)
  const gold=0xffb343,silver=0xfff9ed
  const dyes=[0xff364c,0xff8834,0xffdf32,0x40eb97,0x32caff,0x446bff,0xff60ad]
  const lift=1.42,burst=start+lift,end=start+8.78
  report(burst,.86,0xffdfaa,'tree',fork)
  report(burst+1.13,1.16,silver,'tree',fork+33)
  report(burst+3.1,1.42,0xffce8e,'tree',fork+55)

  // One rising shell, trailing a thin stream of gold from below the frame.
  // Its head and wake use the same ease-out as the lift ribbon.
  const from=-112
  threads.add(start,0,from,0,0,fork-from,0,0,lift,1.42,-1.19,silver,1.65)
  for(let i=0;i<=156;i++){
    const u=i/156,t=start+lift*u,y=from+(fork-from)*u*(1.64-.64*u)
    lights.add(t,0,y,0,0,0,0,0,.089,2.55,0,silver,1.37)
    if(i%4===0){
      lights.add(t,0,y,0,0,0,0,0,.18,7,0,gold,.54)
      smoke.add(t,0,y,0,-1,1,0,0,2.65,1.72,0,0xdfc8a1,.62)
    }
    for(let j=0;j<3;j++){
      lights.add(t,0,y,0,jitter(1.5),jitter(1.3),jitter(.8),3,
        range(.59,1.36),range(.58,1.04),1,gold,1.37)
    }
  }
  lights.add(burst,0,fork,0,0,3,0,0,.46,15,0,silver,1.24)

  // The incandescent wake fills out from the break back along the trail.
  // Everything stays aloft, with no second ignition below the rising shell.
  for(let i=0;i<185;i++){
    const at=burst+i*.023,x=jitter(.48),reach=Math.min(29,i*1.65)
    const y0=fork-reach,h=reach+range(8,37),life=range(.5,.91)
    const tint=i<76||i%5===0?silver:gold
    threads.add(at,x,y0,0,jitter(h*.115),h,jitter(2),0,life,range(.32,.92),-.73,tint,.97)
    if(i%6===0){
      smoke.add(at,x,y0,0,-range(1,3),range(3,9),0,0,2.42,range(3,6),0,0xe7bf8b,.58)
    }
    for(let j=0;j<16;j++){
      const u=j/16,t=at+u*life,y=y0+h*u*(1.64-.64*u)
      lights.add(t,x+jitter(4.2)*u,y,0,jitter(1.6),2,0,6,
        range(.31,.83),range(.45,1.02),1,i%3?gold:silver,1.26)
      if(i%10===0&&j%2===0)lights.add(t,x,y,0,0,0,0,0,.94,6+u*7,-1,tint,i<78?.2:.15)
    }
  }

  // A short, unruly white fan comes first. A few carriers veer sharply
  // sideways, while thinner ones keep climbing through the crown.
  function comet(at,x,h,late){
    const seed=random(),z=jitter(5),life=h/range(49,75)+range(.18,.31)
    const width=range(.42,1.15)
    threads.add(at,0,fork,0,x,h,z,life,life,width,-range(.61,1.12),silver,1.56,seed)
    if(seed<.29){
      const [px,py,pz]=treePath(x,h,z,seed,1)
      lights.add(at+life,px,py,pz,0,.42,0,1,.35,3.3,0,0xff5936,1.96)
    }
    for(let j=1;j<=70;j++){
      const u=j/70,t=at+life*u,[px,py,pz]=treePath(x,h,z,seed,u)
      const tint=j>62&&seed<.21?0xff6941:silver
      lights.add(t,px,py,pz,jitter(.82),jitter(.76),0,range(2,5),range(.16,.68),
        width*range(.68,1.63),1,tint,range(1.02,1.94))
      if(j%8===0){
        lights.add(t,px,py,pz,0,0,0,0,.28,4,0,tint,.17)
        smoke.add(t,px,py,pz,-1,1,0,0,range(.89,1.69),1.46,0,0xd2daeb,.54)
      }
      if(late&&u>.48){
        for(let k=0;k<3;k++){
          const when=t+random()*.62
          lights.add(when,px,py,pz,jitter(2.6),jitter(3),jitter(1.4),range(2,5),
            Math.min(end-when,range(.87,2.28)),range(.39,1.02),1,silver,1.62)
        }
      }
    }
  }
  for(let i=0;i<148;i++){
    const at=burst+range(.0,1.78)
    const x=jitter(i%6?28:45),h=range(43,87)-Math.abs(x)*.47
    comet(at,x,h,false)
  }
  for(let i=0;i<63;i++){
    const x=jitter(32)
    comet(burst+range(1.63,3.52),x,range(66,87)-Math.abs(x)*.44,true)
  }

  // Pale smoke traces the ascent. Only the tips turn to coloured silk,
  // fanning out in the direction of travel before gravity curls them over.
  function plume(at,x,h,dye,white){
    const seed=random(),z=jitter(6),life=h/84+range(.21,.5)
    const wind=range(-3,-.6)
    threads.add(at,0,fork,0,x,h,z,life,life,white?.65:.39,-.44,white?silver:0xffe5be,.89,seed)
    const change=range(.56,.79)
    for(let i=0;i<=86;i++){
      const u=i/86,t=at+life*u,[px,py,pz]=treePath(x,h,z,seed,u)
      const dyed=u>change
      smoke.add(t,px+jitter(.26),py+jitter(.33),pz,wind,range(.35,2),0,0,
        Math.min(end-t,range(3.7,5.4)),dyed?range(1.07,1.68):range(.95,1.36),0,
        dyed?dye:0xc2d3e8,dyed?.92:.71)
      if(white||i%3===0){
        lights.add(t,px,py,pz,jitter(1.3),jitter(1.4),0,range(2,4),
          white?range(.4,1.53):range(.19,.56),range(.31,.87),1,white?silver:gold,1.32)
      }
    }

    const [bx,by,bz]=treePath(x,h,z,seed,1),tip=at+life
    const side=Math.sign(bx),reach=side*range(4,11),rise=range(6,16)*(1-.007*Math.abs(bx))
    for(let i=0;i<24;i++){
      const dx=reach+jitter(3.6),dy=rise+jitter(2.36)
      const t=tip+random()*.14
      threads.add(t,bx,by,bz,dx,dy,jitter(2),range(3.4,6.1),
        Math.min(end-t,range(1.53,2.47)),i===1?.47:range(.18,.38),1.51,i===0&&white?silver:dye,.58)
      const u=i/24
      smoke.add(tip+u,bx+reach*(1-Math.exp(-2.6*u)),by+rise*(1-Math.exp(-2.6*u))-4*u*u,bz,
        wind,1,0,0,Math.min(end-tip-u,range(2.55,4)),range(.92,1.66),0,dye,1.04)
    }
    if(white||seed<.28){
      for(let i=0;i<93;i++){
        const t=tip+range(.04,1.36)
        lights.add(t,bx+jitter(1),by+jitter(1),bz,reach+jitter(4),rise+jitter(3),jitter(3),range(3,6),
          Math.min(end-t,range(1.3,2.86)),range(.38,1.06),1,i%7?silver:gold,1.53)
      }
    }
  }
  // Interleave heights and sides, so the coloured canopy fills in gradually.
  for(const side of [-1,1]){
    for(let i=0;i<41;i++){
      const tier=random(),x=side*range(10,43)*(1-.27*tier)
      plume(burst+range(1.03,3.19)-.28*tier,x,range(18,37)+tier*36,
        dyes[(i*3+(side<0?1:4))%7],i%4===0)
    }
    for(let i=0;i<10;i++){
      plume(burst+range(1.15,3.02),side*range(2,28),range(52,76),dyes[i%7],true)
    }
  }
  // Keep silver grains climbing through the middle as the lower tips
  // turn over. Their wake warms the smoke where the branches meet.
  for(let i=0;i<22;i++){
    const at=burst+range(2.48,3.7)
    comet(at,jitter(13),range(73,87),true)
    for(let j=0;j<12;j++){
      const y=fork-24+j*3.9
      lights.add(at+j*.048,jitter(1.2),y,0,jitter(1),1,0,0,1.05,9,-1,gold,.057)
    }
  }
}
