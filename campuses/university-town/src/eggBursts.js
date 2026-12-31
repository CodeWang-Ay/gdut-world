const gold=0xffbd48,amber=0xff7921,ivory=0xffefc1,ice=0x56ddff

export const lift=1.22,finish=9.4,duration=12
export const beats=[3,4.6,6.2,7.8]

export function eggBursts({threads,lights,smoke},random){
  const jitter=r=>r*(random()*2-1)

  // Shed embers from the rising comet using the strip shader's lift curve.
  threads.add(0,0,-61,0,0,61,0,0,lift,1.3,-.45,amber,.78)
  threads.add(0,0,-61,0,0,61,0,0,lift,.64,-.31,ivory,1.65)
  for(let i=0;i<135;i++){
    const t=lift*i/135,left=1-t/lift,y=-61*left*(.36+.64*left)
    lights.add(t,0,y,0,jitter(1.2),jitter(1),0,5,.32+random()*.48,1.5,1,gold,1.45)
    if(i%9===0)smoke.add(t,0,y,-2,-2,1,0,0,.84,4,0,gold,.18)
  }

  function flash(at,y,size,tint){
    lights.add(at,0,y,0,0,0,0,0,.62,size*.39,0,ivory,1.86)
    lights.add(at,0,y,0,0,0,0,0,size*.021,size,-1,tint,.25)
    for(let i=0;i<20;i++){
      const a=i*2.39996,d=size*(.13+random()*.32)
      smoke.add(at+.12,0,y,-6,d*Math.cos(a)-3,d*Math.sin(a),0,0,size*.02,14,0,tint,.19)
    }
  }

  // Small secondary breaks originate on the moving rim of the last shell.
  function glitter(x,y,z,fall){
    const delay=.88+random()*.49,t=finish+delay,reach=1-Math.exp(-2.6*delay)
    const sx=x*reach,sy=5+y*reach-fall*delay*delay,sz=z*reach
    lights.add(t,sx,sy,sz,0,0,0,0,.54,7,0,gold,.82)
    for(let i=0;i<22;i++){
      const a=i*2.39996,d=1+random()*4
      const dx=Math.cos(a)*d,dy=Math.sin(a)*d-1.4,life=.6+random()*.59
      const hue=i%3?ivory:gold
      if(i%3===0)threads.add(t,sx,sy,sz,dx,dy,0,4,life,.28,.49,hue,.52)
      lights.add(t,sx,sy,sz,dx,dy,0,4,life,1.38,1,hue,1.65)
    }
  }

  function shell(at,y,n,r,tint,life,trail,width){
    const opening=at===lift
    for(let i=0;i<n;i++){
      const a=i*2.39996+jitter(.024),depth=(i+random())*2/n-1
      const d=r*Math.sqrt(1-depth*depth)*(1+jitter(.05))
      const dx=Math.cos(a)*d,dy=Math.sin(a)*d,dz=depth*r*.18
      const fall=(3.9+jitter(.93))*(1+.44*dy/r)
      const hue=opening&&i%6===0?ice:i%11?tint:ivory
      const duration=life*(.8+random()*.2)
      threads.add(at,0,y,0,dx,dy,dz,fall,duration,width,trail*(.79+random()*.21),hue,.57+jitter(.19))
      lights.add(at,0,y,0,dx,dy,dz,fall,duration+.14,1.23+random()*.76,i%3?2:1,i%7?hue:ivory,1.36)
      if(at===finish&&Math.abs(depth)<.58&&i%19===0)glitter(dx,dy,dz,fall)
    }
  }

  flash(lift,0,52,amber)
  shell(lift,0,310,47,gold,1.42,.87,.45)
  shell(lift,0,128,28,amber,.91,.64,.4)

  for(const at of beats){
    lights.add(at,29,-41,0,0,0,0,0,.34,8,0,gold,.74)
    for(let i=0;i<26;i++){
      const dx=jitter(10),dy=2+random()*6,life=.36+random()*.31
      threads.add(at,29,-41,0,dx,dy,0,19,life,.31,.24,gold,.69)
      lights.add(at,29,-41,0,dx,dy,0,19,life,1.41,1,i%4?gold:ivory,1.27)
    }
  }

  // A pair of low fountains marks the first and third beats. Fan out
  // behind the dancer, leaving the ball and the centre of the sky clear.
  for(const at of [beats[0],beats[2]]){
    for(const side of [-1,1]){
      for(let i=0;i<40;i++){
        const t=at+random()*.35,x=side*41
        const dx=side*(1+random()*40),dy=13+random()*27-.35*Math.abs(dx)
        const hue=i%3===0?ice:i%3===1?ivory:gold,life=1.38+random()*.86
        threads.add(t,x,-41,-14,dx,dy,0,7.4,life,.28,.91,hue,.55)
        lights.add(t,x,-41,-14,dx,dy,0,7.4,life,1.5,1,hue,1.34)
      }
    }
  }

  flash(finish,5,94,gold)
  shell(finish,5,690,48,gold,2.42,1.59,.49)
  shell(finish+.04,5,246,31,amber,1.77,1.14,.44)
  shell(finish+.1,5,122,16,ivory,1.14,.67,.39)
}
