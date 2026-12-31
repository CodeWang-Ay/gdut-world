const gold=0xffb330,ivory=0xffefb7,red=0xff2316

export const winAt=7.45
export function victorySprays({threads,lights,smoke},random){
  const jitter=r=>(2*random()-1)*r
  function flash(t,x,y,r,hue){
    lights.add(t,x,y,-3,0,0,0,0,.57,r,0,ivory,1.26)
    lights.add(t,x,y,-6,0,0,0,0,1.96,r*2,-1,hue,.19)
  }
  // The scarlet shell opens into two broken arcs. The tips coast down
  // outside the shoulders and go dark before the team appears.
  lights.add(0,0,0,-4,0,0,0,0,.61,25,0,gold,1.15)
  for(const side of [-1,1]){
    for(let i=0;i<92;i++){
      const a=-.78+2.13*(i+random())/92
      const r=1+jitter(.07),x=side*62*r*Math.cos(a),y=57*r*Math.sin(a)
      const z=jitter(7),t=.17*random(),life=2.28+random()*1.45
      const fall=.49+random()*.61,hue=i%5<3?red:i%5===3?gold:ivory
      threads.add(t,0,0,-5,x,y,z,fall,life,.32,.86,hue,.67)
      lights.add(t,0,0,-5,x,y,z,fall,life,1.55+random()*.88,2,hue,1.64)
      if(i%5||Math.abs(x)<37)continue
      const at=1.1+random()*.75,duration=1.66+random()*1.21
      const sx=x*.97,sy=y*.97-fall*at*at
      const vx=side*(2+random()*6),vy=jitter(4),pull=2.14+random()*1.63
      threads.add(at,sx,sy,z,vx,vy,0,pull,duration,.36,1.16,gold,.88)
      lights.add(at,sx,sy,z,vx,vy,0,pull,duration,1.9,1,gold,1.83)
    }
  }

  // Golden tips open along the scarlet arc in mirrored pairs.
  for(const side of [-1,1]){
    for(let i=0;i<11;i++){
      const angle=1.32-i*.197,t=1.05+.134*i
      const x=side*61*Math.cos(angle),y=56*Math.sin(angle)-.78*t*t
      lights.add(t,x,y,-4,0,0,0,0,1.41,14,-1,red,.36)
      for(let j=0;j<39;j++){
        const a=j*2.39996,r=1+random()**.6*7
        const dx=r*Math.cos(a),dy=r*Math.sin(a),life=.87+random()*.93
        const hue=j%4<2?gold:j%4===2?red:ivory
        threads.add(t,x,y,-3,dx,dy,0,2.6,life,.24,.66,hue,.78)
        lights.add(t,x,y,-3,dx,dy,0,2.6,life,1.24,1,hue,1.91)
      }
    }
  }

  // The orbit contracts into the ignition point of the championship shell.
  lights.add(3.39,0,0,-5,0,0,0,0,3.72,44,-1,red,.12)
  lights.add(winAt-.21,0,-6,-3,0,0,0,0,.44,18,0,gold,.88)

  // Send short inner trails past the figure first. The longer golden
  // willow trails start at the perimeter, leaving the centre clear.
  flash(winAt,0,-6,34,gold)
  for(let i=0;i<78;i++){
    const a=i*Math.PI/39,dx=Math.cos(a),dy=Math.sin(a)
    const r=.94+jitter(.07)+(i%2?.1:0)
    const x=86*r*dx,y=66*r*dy
    const flank=Math.abs(x)>42
    const hue=i%5===0?red:i%3?gold:ivory
    for(let k=0;k<9;k++){
      const t=winAt+.15*random(),len=.9+random()*.18
      const vx=x*len+jitter(3),vy=y*len+jitter(3),z=jitter(10)
      const life=flank?2.2+random()*1.25:1.16+random()*.47
      const fall=1.15+random()*1.43,tint=k%4?hue:gold
      threads.add(t,0,-6,-4,vx,vy,z,fall,life,.23+.23*random(),flank?.92:.5,tint,.66)
      lights.add(t,0,-6,-4,vx,vy,z,fall,life,1.2+random(),2,tint,1.45)
    }
    if(!flank||y< -34)continue
    const sx=x*.96,sy=y*.96-9
    smoke.add(winAt+.8,sx,sy,-8,-4,2,0,0,2.48,17,0,hue,.22)
    for(let k=0;k<8;k++){
      const t=winAt+1+.8*random(),life=2.24+1.65*random()
      const vx=dx*(4+random()*12)+jitter(4),vy=dy*7+jitter(5)
      const fall=2.08+random()*2.8,z=jitter(6)
      threads.add(t,sx,sy,z,vx,vy,0,fall,life,.31,1.46,gold,.83)
      for(let j=0;j<3;j++){
        lights.add(t+j*.065,sx,sy,z,vx+jitter(.7),vy,0,fall,life-.17,
          1.45+random()*.6,1,j?gold:ivory,1.53)
      }
    }
  }

  // A pair of travelling stars carries each red shell out of the main
  // break. Match the ribbon's drag and gravity to its point of ignition.
  for(const [at,x,y,r] of [[8.35,56,32,17],[9.35,81,7,15],[10.35,56,-17,18]]){
    for(const side of [-1,1]){
      const sx=x*side,dt=at-winAt,reach=1-Math.exp(-2.6*dt)
      const vx=sx/reach,vy=(y+6+dt*dt)/reach
      threads.add(winAt,0,-6,0,vx,vy,0,1,dt,.46,.77,ivory,.98)
      lights.add(winAt,0,-6,0,vx,vy,0,1,dt,2.48,2,gold,1.63)
      flash(at,sx,y,13,red)
      for(let i=0;i<186;i++){
        const h=2*(i+.5)/186-1,a=2.39996*i
        const d=r*(i%4?.95:.53)*(1+jitter(.11)),radius=d*Math.sqrt(1-h*h)
        const dx=radius*Math.cos(a),dy=radius*Math.sin(a),dz=h*d
        const life=1.46+random()*.99,fall=1.83+random()*1.69
        const hue=i%4?red:gold
        threads.add(at,sx,y,0,dx,dy,dz,fall,life,.31,.75,hue,.81)
        lights.add(at,sx,y,0,dx,dy,dz,fall,life+.11,1.62,2,i%8?hue:ivory,1.86)
      }
    }
  }
}
