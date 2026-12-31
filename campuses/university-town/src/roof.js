import { boxKit } from './materials.js'

// Roof plan interpreted from the rear flyover. The carpet side is z = -64.
// Keep the 22 × 30 m central opening clear for the atrium's glass ceiling.
export function buildRoof(group) {
  const {box:b,done} = boxKit(group)
  roofDetails(b)
  done()
}

// Keep the campus flyover and the close-up library on a single roof plan.
export function roofDetails(b) {
  const white='#ecefee', alloy='#bfc9ca', grid='#c5c0b6', paving='#686867'
  const blue='#5daadb', orange='#f18b46', yellow='#edb360', green='#55a650'
  const dark='#38434a', concrete='#dddcd6'
  const sides=[-1,1]

  // Flat roof and the edge of the skylight.
  for (const s of sides) {
    b(paving,28*s,37.94,-29,34,.24,30)
    b(concrete,11.18*s,38.22,-29,.32,.45,30.68)
    b(concrete,0,38.22,-29+s*15.18,22,.45,.32)
  }
  b(paving,0,37.94,-54,90,.24,20)
  b(paving,0,37.94,-3.25,90,.24,21.5)
  // The overhead grid is on the outside of the glass. The coffered ceiling
  // seen from inside the atrium uses this same 2.2 × 2.5 m module.
  for(let i=-5;i<=5;i++) b(dark,i*2.2,37.99,-29,.095,.16,30)
  for(let i=-6;i<=6;i++) b(dark,0,38,-29+i*2.5,22,.15,.095)

  function fins(x,z,w,d,y,h,n) {
    for (const s of sides) {
      for(let i=0;i<n;i++) {
        const cy=y+(i+.5)*h/n
        b(alloy,x,cy,z+d*s/2,w,.105,.11)
        b(alloy,x+w*s/2,cy,z,.11,.105,d)
      }
      const u=Math.ceil(w/3.8),v=Math.ceil(d/3.8)
      for(let i=0;i<=u;i++) b(white,x+w*(i/u-.5),y+h/2,z+d*s/2,.115,h,.16)
      for(let i=1;i<v;i++) b(white,x+w*s/2,y+h/2,z+d*(i/v-.5),.16,h,.115)
    }
  }
  fins(0,-28.25,89.8,71.3,38,2.95,14)
  // Low transverse partitions and their openings, visible behind the fins.
  function partition(x,z,length,alongX,color) {
    function panel(dx,y,w,h,d,mat) {
      if(alongX) b(mat,x+dx,y,z,w,h,d)
      else b(mat,x,y,z+dx,d,h,w)
    }
    for(const s of sides) {
      panel(s*(length+1.45)/4,39.5,(length-1.45)/2,2.9,.2,color)
      panel(s*.73,39.09,.09,2.07,.23,white)
    }
    panel(0,40.54,1.45,.82,.2,color)
    panel(0,40.976,length,.05,.21,concrete)
    panel(0,40.13,1.54,.08,.23,white)
  }
  const bands=[green,orange,concrete,blue,green,concrete,blue,orange,yellow,green,blue]
  for (const s of sides) {
    for(let j=0;j<=8;j++) partition(s*40.38,-55+6.75*j,8.83,true,bands[s>0?10-j:j])
    for(let j=0;j<=8;j++) partition(-36+9*j,s>0?3.2:-59.42,s>0?8.28:8.8,false,bands[s>0?j+1:9-j])
  }

  // Four colourful lift towers connected by a lower service corridor.
  for (const s of sides) {
    const x=s*19.5
    b(concrete,x,39.56,-28,10,3,27)
    b(paving,x,41.1,-28,9.94,.1,27)
    for(const k of sides) b(white,x+4.89*k,41.32,-28,.22,.54,27)
    for(let j=0;j<8;j++) {
      const z=-39.3+3.2*j
      b(dark,x-5.02*s,39.72,z,.09,1.87,2.44)
      b(alloy,x-5.08*s,39.72,z,.1,1.89,.08)
    }
    for (const end of sides) {
      const z=end>0?-10:-46
      const color=end>0 ? (s>0?yellow:blue) : (s>0?green:orange)
      b(color,x,39.62,z,11,3.12,9)
      b(concrete,x,42.14,z,10.75,1.92,8.75)
      b(paving,x,43.13,z,10.75,.08,8.75)
      for(const k of sides) {
        b(white,x+5.35*k,43.26,z,.2,.43,8.9)
        b(white,x,43.26,z+4.35*k,10.5,.43,.2)
      }
      fins(x,z,11.16,9.16,41.06,2.48,12)
      for(const dx of [-2.9,2.9]) {
        b(dark,x+dx,39.6,z+4.53*end,1.85,2.12,.08)
        b(alloy,x+dx,39.6,z+4.58*end,.09,2.12,.05)
      }
      b(white,x+.45,39.28,z-4.53*end,1.36,2.44,.08)
      // Short wings facing the light well.
      const wingZ=end>0 ? -10 : -48
      b(concrete,s*10,39.56,wingZ,8,3,7)
      b(paving,s*10,41.1,wingZ,8,.1,7)
      for(const k of sides) b(white,s*10,41.31,wingZ+k*3.45,8,.5,.14)
      for(let j=0;j<3;j++) b(dark,s*(7.5+2.3*j),39.57,wingZ-end*3.53,1.58,1.84,.08)
    }
  }

  // Open concrete pergola above the perimeter walkway.
  for (const s of sides) {
    for(let j=0;j<=5;j++) b(grid,s*(25+2.2*j),41.15,-28,.32,.44,54.32)
    for(let j=0;j<=24;j++) b(grid,30.5*s,41.16,-55+2.25*j,11,.44,.34)
    for(let j=0;j<=8;j++) {
      for(const dx of [25,36]) b(grid,s*dx,39.5,-55+6.75*j,.32,2.95,.32)
    }
    const z=s>0?-4.375:-51.625
    for(let j=1;j<22;j++) b(grid,-25+50*j/22,41.15,z,.32,.44,6.75)
    for(let j=0;j<=3;j++) b(grid,0,41.16,z+(j-1.5)*2.25,50,.44,.34)
    for(let j=1;j<8;j++) b(grid,-25+6.25*j,39.5,z+s*3.375,.32,2.95,.32)
    for(let j=-2;j<=2;j++) b(grid,j*2.22,41.15,s>0?-10.56:-46.44,.29,.43,s>0?5.61:3.81)
    for(let j=0;j<3;j++) b(grid,0,41.16,s>0?-9.2-j*2:-47.8+j*1.54,12,.44,.32)
  }
}
