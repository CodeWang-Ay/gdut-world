import {academicDoorX,structureHall,researchLevels} from './academicPlan.js'
import {labDeck} from './labBridge.js'

const white=0xf7f5f1,plaster=0xeae7e4,ledge=0xd0ccca,slate=0x52515a
const directions=[-1,1]

// The northern building is a single high bay. The two white buildings
// farther south wrap around light wells, with open galleries at the ends.
export function researchBuilding(block,k,{tile,entrance,equipment,shell,roofSkin}){
  const {box,out,cyl,line,sign,shadow}=k
  const [x,z,w,d,,title]=block,west=x-w/2,top=block===structureHall?24.5:26.4
  const level=labDeck,portal=4.8,opening=1.8
  // Leave the second-floor landing open. Only the ground storey is a
  // solid mass. The upper floors and light wells belong to the interiors.
  const jambs=directions.map(s=>[z+s*(d/2+portal)/2,d/2-portal])
  if(block===structureHall){
    const ochre=0xeac28a
    out(ochre,x,level/2-.01,z,w,level-.02,d)
    for(const [v,len] of jambs)out(ochre,x+w/2-.12,(level+top)/2,v,.24,top-level,len)
    out(ochre,x+w/2-.12,(level+top+4)/2,z,.24,top-level-4,portal*2)
    for(const [v,len] of jambs)out(ochre,west-.1,(level+top)/2,v,.2,top-level,len)
    out(ochre,west-.1,(level+top+3.8)/2,z,.2,top-level-3.8,2*portal)
    for(const s of directions){
      const v=z+s*(d/2+.07)
      out(ochre,x,(level+top)/2,z+s*(d/2-.12),w,top-level,.24)
      const door=academicDoorX(block)
      for(const [a,b] of [[west,door-5.1],[door+5.1,x+w/2]])
        out(0xba9675,(a+b)/2,1.1,v,b-a,2.2,.16)
      out(0xe7d2b6,x,level,v,w,.42,.25)
      for(let i=0;i<=10;i++){
        const u=x+(i/10-.5)*(w-.34)
        box(0xd9b380,u,(top+level)/2,v,.13,top-level,.18)
        if(i===10)continue
        box(0x887965,u+w/20,top-1.89,v,w/10-.35,1.34,.19)
        for(let j=1;j<=4;j++)k.windowBox(40+s,i+(j-1)/4,.25,0x586974,u+j*w/50,top-1.89,v+s*.12,1.02,1.12,.06)
      }
      for(const u of [x+6,x+17]){
        out(0x74665b,u,3.68,v,8,7.36,.45)
        for(let i=0;i<18;i++)box(0xb7afa5,u,.22+i*.392,v+s*.25,7.54,.37,.09)
      }
      const u=s<0?west-.24:x+w/2+.08
      for(let i=-3;i<=3;i++)if(i)out(0xd9b380,u,(top+level)/2,z+i*5,.24,top-level,.25)
      for(const [a,len] of jambs)out(white,u,level,a,.43,.43,len)
      box(0xe4e4dc,u,top-.35,z,.3,.86,d)
    }
    // Slightly pitched standing-seam steel roof and pale edge flashings.
    out(0xd3dadd,x,top,z,w+1.25,.56,d+1.25)
    for(const s of directions){
      const slope=s*.055,depth=d/2+.56
      out(0x85bce1,x,top+.84,z+s*depth/2,w+.94,.27,depth+.06,0,slope)
      for(let i=-26;i<=26;i++)
        box(0x9fc8e4,x+i*1.23,top+1,z+s*depth/2,.08,.075,depth,0,slope)
      box(white,x,top+.49,z+s*depth,w+1.24,.39,.25)
      for(const side of directions)box(white,x+side*(w/2+.52),top+1,z+s*depth/2,.24,.29,depth,0,slope)
    }
    box(0xa7d0eb,x,top+1.47,z,w+1,.17,.5)
    sign(x-18,10,z+d/2+.31,19,3.05,0,title,'','#e6bb81','#923f2b')
  }else{
    const dense=title==='环境生态研究院'
    const gap=13,depth=(d-gap)/2,room=40
    const levels=[...researchLevels(top),top],third=levels[1],pitch=levels[2]-third
    // Stretch only the 2F glazing. Upper sills stay aligned with their slabs.
    function windows(u,v,width,span,color){
      shell(u,v,width,span,level,third-level,1,color)
      shell(u,v,width,span,third,top-third,4,color)
    }
    // Gray roof membrane in four strips. Small patches, plumbing and
    // opposing lift heads break up the long parapet lines.
    function roofStrip(u,v,width,depth){
      out(ledge,u,top-.17,v,width,.55,depth)
      roofSkin(u,top+.13,v,width,depth)
    }
    shell(x,z,w-.08,d-.08,0,level-.02,1,0xd9dee3)
    for(const s of directions){
      const v=z+s*(d-depth)/2,front=z+s*d/2
      windows(x,front-s*.495,w-5,.24,0xd5e6ee)
      roofStrip(x,v,w,depth)
      roofStrip(x+s*(w+room)/4,z,(w-room)/2,gap)
      for(const [edge,width] of [[front,w],[z+s*gap/2,room]]){
        out(plaster,x,top+.45,edge,width,.74,.27)
        box(white,x,top+.86,edge,width,.12,.37)
      }
      const end=x+s*w/2
      for(const [u,len] of [[end,d],[x+s*room/2,gap]]){
        out(plaster,u,top+.45,z,.27,.74,len)
        box(white,u,top+.86,z,.37,.12,len)
      }
      // Strong blank stair walls at the corners, narrower strips between
      // the recessed banks of windows, and a gallery around the short end.
      out(white,x,level-.3,v,w,.52,depth)
      // The east gallery has a 3.5 m setback. On the west the bridge
      // meets the facade directly, so all trim sits outside the floor.
      const edge=s<0?west-.48:end,glazing=s<0?west-.12:end-3.34
      for(const [a,len] of jambs)shell(glazing,a,.24,len,level,third-level,1,0xdcdedb)
      shell(glazing,z,.24,d,third,top-third,4,0xdcdedb)
      for(let i=0;i<5;i++){
        const y=levels[i]
        out(plaster,x,y+.47,front-s*.19,w,1.14,.65)
        out(ledge,x,levels[i+1]-.21,front-s*.12,w,.48,.56)
        out(white,x,y+.23,front,w+.18,.17,.38)
        if(s>0)out(0xbbbbb9,end-1.74,y-.16,z,3.52,.36,d)
        else if(i)out(0xbbbbb9,west-.32,y-.16,z,.68,.36,d)
        for(const [a,len] of s<0&&!i?jambs:[[z,d-5]]){
          out(plaster,edge-s*.18,y+.56,a,.48,1.18,len)
          box(0x969598,edge,y+1.26,a,.07,.13,len)
          box(white,edge,y+.17,a,.34,.18,len)
          box(0x989595,edge,y+.93,a,.12,.064,len)
        }
      }
      for(let j=0;j<=8;j++){
        const u=x+(j-4)*6.45
        out(j%2?plaster:white,u,(level+top)/2,front-s*.24,j%2?.76:1.23,top-level,.84)
      }
      for(const side of directions){
        out(white,end-s*1.73,(level+top)/2,z+side*(d/2-.31),3.47,top-level,.67)
        out(white,edge-s*.2,(level+top)/2,z+side*(d/2-1.75),.54,top-level,3.55)
        out(ledge,s<0?west-.24:end-1.75,(level+top)/2,z+side*6.75,s<0?.52:3.5,top-level,.46)
      }
      // Rooftop lift enclosure, charcoal cap and service hatch.
      const u=x+s*15,vHead=z-s*10.8
      out(white,u,top+2.02,vHead,8.3,3.86,7)
      out(white,u,top+4.04,vHead,8.85,.3,7.53)
      box(slate,u,top+4.22,vHead,8.52,.12,7.28)
      box(0x70747a,u-2,top+1.43,vHead+3.54,1.52,2.57,.1)
      shadow(u+.9,top+.156,vHead-.28,13,12)
      for(const t of dense?[-24,-9,-4,2,8,15,21]:[-22,-6,9]){
        const a=x+s*t,b=v+s*(t%3)
        equipment(a,b,top+.16)
        line(white,[a-1.13,top+.79,b],[a-1.13,top+1.47,b],.16)
        line(white,[a-1.13,top+1.47,b],[a-2.3,top+1.47,b],.16)
        line(white,[a-2.3,top+1.47,b],[a-2.3,top+.21,b],.16)
        if(dense&&t!==-24){
          equipment(a,b-s*3.8,top+.16)
          box(white,a-2.3,top+1.47,b-s*1.95,.32,.32,4.2)
        }
      }
      for(const t of dense?[-24,-16,-5,5,16,24]:[-19,14]){
        const a=x+t,b=front+s*.59
        const h=dense&&t%2===0?level+.4:top-6
        box(white,a,(h+top+1.47)/2,b,.56,top+1.47-h,.56)
        box(white,a,top+1.32,b-s*2.2,.56,.56,4.65)
        box(white,a,top+.7,b-s*4.34,.56,1.32,.56)
        for(let y=top-1;y>h;y-=pitch)box(0x999ea1,a,y,b,.63,.16,.63)
      }
    }
    if(dense)for(const u of [x-21,x+20]){
      cyl(0xd9d4ce,u,top+2.05,z-4,2.33,3.85,2.33)
      cyl(white,u,top+4,z-4,2.59,.34,2.59)
    }
  }
  for(const s of directions){
    entrance(academicDoorX(block),z+s*d/2,s,false,title)
    tile(0xc8c5c0,x,.035,z+s*(d/2+4.9),w,9.8)
  }
  entrance(west,z,-1,true,title)
  for(const s of directions){
    out(0x324651,west-.25,level+2,z+s*(opening+portal)/2,.5,4,portal-opening)
    for(const offset of [opening+.04,3.3,portal-.04])
      box(white,west-.52,level+1.9,z+s*offset,.13,3.8,.08)
  }
  out(0x324651,west-.25,level+3.3,z,.5,1.4,2*opening)
  sign(west-.6,level+3.12,z,8,.99,-Math.PI/2,title)
  out(white,west-1.42,level+4.04,z,2.88,.33,11)
}
