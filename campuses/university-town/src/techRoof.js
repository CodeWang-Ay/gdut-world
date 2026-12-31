const white=0xf4f2eb,metal=0xb7c0c0,frame=0x778187,slate=0x425464
const sides=[-1,1]

// Positions follow the west-to-east roof strip. Use metres for the equipment
// itself, with the width and depth of the supporting wing setting the layout.
export function techRoof(k,x,z,w,d,y,style){
  const {out,box,cyl,line,shadow}=k
  const X=t=>x+(t-.5)*w,Z=t=>z+t*d
  const contact=(u,v,a,b)=>shadow(u+.32,y+.026,v-.18,a+2.6,b+2)
  const pipe=(a,b,v,h,r,color)=>line(color,[a,y+h,v],[b,y+h,v],r)
  // Stair enclosures have a recessed flat cap and a louvred end wall.
  function room(t,f,a,b,h){
    const u=X(t),v=Z(f),top=y+h
    contact(u,v,a,b)
    out(white,u,y+h/2,v,a,h,b)
    out(0xe3e4df,u,top,v,a+.24,.2,b+.24)
    box(0xbcb9b3,u,top+.12,v,a,.06,b)
    for(const s of sides){
      box(white,u+s*a/2,top+.21,v,.18,.28,b+.2)
      box(white,u,top+.21,v+s*b/2,a,.28,.18)
    }
    const end=u+(t<.5?1:-1)*(a/2+.025)
    box(slate,end,top-1.26,v,.06,1.39,1.77)
    for(let i=0;i<6;i++)box(metal,end,top-1.8+i*.21,v,.13,.063,1.8)
    box(frame,u,y+.97,v-b/2-.026,1.2,1.94,.075)
  }
  const joints=Math.round(w/8)
  for(let i=1;i<joints;i++)box(0xb4b2ac,X(i/joints),y+.009,z,.047,.016,d-1)
  for(const s of sides)box(0xbab8b1,x,y+.009,Z(s*.25),w-1,.016,.05)

  if(style==='north'){
    room(.086,.19,w*.102,d*.34,2.3)
    room(.874,.13,w*.16,d*.41,2.65)
    // Repeated pitched rooflights with white ribs and dark uphill vents.
    const v=Z(-.19)
    for(let i=0;i<7;i++){
      const u=X(.138+i*.102)
      contact(u,v,2.8,3.84)
      out(white,u,y+.27,v,2.65,.54,3.8)
      box(frame,u,y+.87,v-1.8,2.59,.79,.16)
      out(0x97aeb7,u,y+.88,v,2.58,.12,3.9,0,.21)
      for(const j of [-1,0,1])box(white,u+j*1.25,y+.96,v,.11,.15,3.93,0,.21)
    }
    return
  }
  if(style==='east'){
    room(.11,-.244,w*.158,d*.35,2.58)
    room(.495,-.255,w*.146,d*.34,2.98)
    room(.856,-.245,w*.139,d*.36,2.35)
    pipe(X(.04),X(.96),Z(.068),.23,.108,0xb36653)
    for(let i=0;i<=14;i++)box(frame,X(.04+.92*i/14),y+.085,Z(.068),.22,.17,.5)
    for(const t of [.11,.48,.85]){
      const u=X(t),v=Z(.31)
      out(0xb0b5af,u,y+.31,v,1.67,.62,3.1)
      box(slate,u-.84,y+.33,v,.055,.41,2.65)
      out(white,u,y+.68,v,1.92,.16,3.3)
      contact(u,v,1.8,3.3)
    }
    return
  }

  room(.064,.105,w*.081,d*.525,3.01)
  // The front stair head has a shallow louvred canopy. Its white ribs
  // turn the corner above the gap between the parapet and the enclosure.
  const edge=X(.064)-w*.081/2,mid=Z(.105)
  for(const s of sides){
    const v=mid+s*d*.235
    out(white,edge-1.42,y+2,v,.2,2.35,.22)
    out(white,edge-.69,y+3.13,v,1.69,.19,.24)
  }
  for(let i=0;i<8;i++)out(white,edge-.73,y+3.14,mid+d*(i-3.5)*.057,1.56,.13,.43)
  box(slate,edge-.04,y+1.69,mid,.09,1.38,4.94)
  for(let i=0;i<8;i++)box(metal,edge-.14,y+1.08+i*.17,mid,.21,.084,4.98)
  room(.395,-.321,w*.067,d*.214,2.58)
  room(.78,-.325,w*.054,d*.233,2.3)
  room(.929,.28,w*.082,d*.253,3.05)
  // Two aligned banks with a narrow break at the pipe takeoff. Tilt the
  // glazing towards the south and support the high edge on paired legs.
  for(const [a,b] of [[.338,.565],[.587,.813]]){
    const u=X((a+b)/2),v=Z(.151),length=(b-a)*w
    const count=Math.round(length/1.61)
    contact(u,v,length,2.74)
    for(const s of sides)box(frame,u,y+.73-s*.24,v+s*.96,length,.13,.13)
    for(let i=0;i<=count;i++){
      const cx=X(a)+i*length/count
      if(i%3===0||i===count)for(const s of sides){
        const h=.73-s*.24
        box(metal,cx,y+h/2,v+s*.96,.12,h,.12)
      }
      if(i<count)out(i%5?0x46596e:0x53667b,cx+length/count/2,y+.86,v,
        length/count-.04,.096,2.69,0,.245)
      box(metal,cx,y+.874,v,.055,.105,2.72,0,.245)
    }
    for(const s of sides)box(metal,u,y+.87-s*.32,v+s*1.3,length,.11,.074)
  }
  for(const s of sides){
    const v=Z(.015)+s*.27
    pipe(X(.109),X(.9),v,.44,.135,s<0?metal:0xd2d6d5)
    for(const t of [.22,.532,.823])line(metal,[X(t),y+.44,v],[X(t),y+.44,Z(s*.32)],.091)
  }
  for(let i=0;i<=16;i++)box(frame,X(.11+i*.049),y+.153,Z(.015),.19,.306,1.08)

  // Galvanised extract risers, blue-green condensers and folded ducts
  // occupy the ends of the service runs, leaving clear patches between them.
  function plant(t,f,n){
    const u=X(t),v=Z(f)
    contact(u,v+.55,4.9,n*1.46+3.2)
    box(0x838d90,u,y+.13,v+.48,4.38,.26,n*1.42+1.8)
    for(let i=0;i<n;i++){
      const a=v+(i-(n-1)/2)*1.42,h=2.85+.33*(i%2)
      out(white,u-.84,y+h/2,a,1.12,h,1.01)
      box(metal,u-.84,y+h-.16,a,1.21,.14,1.1)
      box(0x69747e,u-.84,y+h+.03,a,.87,.08,.77)
      out(0xd3d4cd,u+.25,y+1.35,a,1.47,.81,.84)
      box(frame,u+.31,y+1.35,a,.09,.89,.93)
      out(0xe6e6db,u+1.34,y+1.02,a,1.12,1.53,1.12)
      cyl(frame,u+1.34,y+1.8,a,.88,.08,.88)
      cyl(slate,u+1.34,y+1.86,a,.64,.07,.64)
    }
    const a=v+n*.71+.59
    box(0x70c1c5,u+.7,y+.92,a,2.22,1.32,1.12)
    for(const s of sides)cyl(0x387a8a,u+.7+s*.49,y+1.59,a,.77,.052,.77)
  }
  plant(.213,-.25,3)
  plant(.51,-.265,2)
  plant(.69,-.25,3)
  plant(.65,.31,1)
  // A flat return trunk rises over the branch pipes at the north edge.
  for(const [start,end] of [[.24,.352],[.429,.475],[.53,.66]]){
    const u=X(start),v=X(end),lane=Z(-.323)
    out(0xd7dcdb,(u+v)/2,y+1.41,lane,v-u,.75,1.05)
    for(const px of [u+.35,v-.35]){
      out(0xe3e3de,px,y+.59,lane,.74,1.15,1.01)
      box(metal,px,y+1.41,lane,.11,.82,1.13)
    }
  }
  for(const t of [.294,.754]){
    const u=X(t),v=Z(.364)
    contact(u,v,1.6,1.28)
    out(white,u,y+1.83,v,1.54,3.66,1.28)
    box(0x747978,u,y+3.68,v,1.07,.085,.91)
  }
  for(const t of [.133,.154,.175]){
    const u=X(t),v=Z(-.315)
    cyl(0x448799,u,y+.89,v,1.39,1.78,1.39)
    cyl(metal,u,y+1.76,v,1.42,.12,1.42)
    cyl(0x5fa2ae,u,y+1.87,v,.62,.15,.62)
  }
}
