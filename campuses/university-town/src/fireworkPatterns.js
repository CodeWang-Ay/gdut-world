// A tight spherical crown, a shorter silver pistil and a small amber core.
// Stagger the rays a little while keeping the outer rim almost circular.
export function sanjakuSparks(random,emit){
  for(const [count,radius,tint,life,trail] of [
    [740,54,0xffd27a,4.5,1.56],[265,31,0xfff2cf,3,.95],[96,14,0xffa752,1.58,.6]
  ]){
    for(let i=0;i<count;i++){
      const angle=i*2.39996+random()*.037
      const depth=2*(i+random())/count-1
      const length=radius*(.95+.08*random())
      const planar=Math.sqrt(1-depth*depth)*length
      emit(Math.cos(angle)*planar,Math.sin(angle)*planar,depth*length,
        tint,life*(.84+.25*random()),.64+.53*random(),trail*(.76+.36*random()))
    }
  }
}

// Single breaks with a dense pistil, a contrasting outer shell and points
// that keep glowing after the rays have burned away.
export function layeredShells({threads,lights,smoke},random,report,[red,green,at]){
  const gold=0xffad3f,white=0xffedbd
  function sphere(n,r,emit){
    for(let i=0;i<n;i++){
      const a=i*2.39996+random()*.027,z=(i+random())*2/n-1
      const length=r*(.985+.03*random()),d=length*Math.sqrt(1-z*z)
      emit(Math.cos(a)*d,Math.sin(a)*d,z*length,i)
    }
  }
  function layer(at,r,count,hue,tip,width,life,trail){
    sphere(count,r,(x,y,z,i)=>{
      const duration=life*(.88+random()*.22)
      const gravity=1.7+random()*.58
      const tint=i%12?hue:white
      threads.add(at,0,0,0,x,y,z,gravity,duration,width,trail,tint,.42+.4*random())
      lights.add(at,0,0,0,x,y,z,gravity,duration+.36,1.45+random(),2,i%16?tip:white,1.6)
    })
  }
  function launch(at,color){
    report(at,1.68,color)
    threads.add(at-1.64,4,-135,0,-4,135,0,0,1.64,1.1,-.48,white,1.4)
    lights.add(at,0,0,0,0,0,0,0,1,31,0,white,.97)
    lights.add(at,0,0,0,0,0,0,0,2.94,122,-1,color,.35)
    for(let i=0;i<28;i++){
      const a=i*2.39996,d=36*random()
      smoke.add(at+.25,Math.cos(a)*d,Math.sin(a)*d,0,-10,5,0,0,2.44,19,0,color,.32)
    }
  }
  launch(red,0xff283f)
  layer(red,53,490,0xff822e,0x426cff,.62,2.12,1.07)
  layer(red+.04,33,375,0xff1b43,0xff3954,.48,1.71,.53)
  layer(red+.13,17,118,0xff426b,white,.39,1.21,.45)
  launch(green,0xffa92c)
  layer(green,54,610,0x67ef89,0x57ff98,.4,2.43,.31)
  layer(green,47,570,0xffc24e,white,.54,2.17,1.24)
  layer(green+.07,23,210,0xff6f1f,gold,.5,1.55,.74)
  // A parent shell carries individual small gold flowers. Ignite them
  // where the carrier stars actually are at the moment of the second break.
  launch(at,0xff8530)
  layer(at,23,228,0xff4083,0xff96d7,.49,1.75,.66)
  sphere(39,46,(x,y,z)=>{
    const delay=.86+random()*.28,drag=1-Math.exp(-2.6*delay)
    threads.add(at,0,0,0,x,y,z,2,delay+.46,.72,.85,gold,.98)
    const sx=x*drag,sy=y*drag-2*delay*delay,sz=z*drag
    lights.add(at+delay,sx,sy,sz,0,0,0,0,1.23,13,0,gold,.74)
    sphere(60,7+random()*4,(dx,dy,dz,i)=>{
      const life=1.17+random()*.65
      threads.add(at+delay,sx,sy,sz,dx,dy,dz,3,life,.36,.57,i%5?gold:white,.65)
      lights.add(at+delay,sx,sy,sz,dx,dy,dz,3,life+.1,1.48,1,i%3?gold:white,1.69)
    })
  })
  report(at+1,.87,gold)
}
