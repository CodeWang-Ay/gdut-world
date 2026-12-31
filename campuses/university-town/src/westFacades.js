import * as T from 'three'
import {west14Front} from './west14Facade.js'
import {paint} from './materials.js'
import {westPairParts} from './westDirectory.js'
import {STOREY,FLOORS} from './eastPaths.js'

const top=STOREY*FLOORS,white='#f1f1ed',trim='#ece7d9',stone='#d9d3bf',roof='#a19e91'
const shade='#434744',steel='#435960',pink='#c59b9f',slate='#756f70',plum='#584b5f'
const sides=[-1,1]

// Share a pair of bays across all the floor strips in a single boxKit.
// The condensers, opening lights and curtains sit behind the balcony edge.
const finishes=new WeakMap()
function windows(b,style){
  if(typeof document==='undefined')return steel
  if(!finishes.has(b))finishes.set(b,new Map())
  const cache=finishes.get(b)
  if(cache.has(style))return cache.get(style)
  const recessed=style==='balcony',rose=style==='rose'
  const map=paint(512,192,c=>{
    c.fillStyle=recessed?'#87837d':rose?'#c8b1b2':'#eeeeeb'
    c.fillRect(0,0,512,192)
    for(let i=0;i<2;i++){
      const x=i*256
      const y=recessed?18:35,h=recessed?145:105
      const glass=c.createLinearGradient(0,y,0,y+h)
      glass.addColorStop(0,'#1b2734')
      glass.addColorStop(.58,i?'#405359':'#425663')
      glass.addColorStop(1,'#25313c')
      c.fillStyle=recessed?'#aaa8a0':'#f7f6f2'
      c.fillRect(x+5,y-6,171,h+12)
      c.fillStyle=glass
      c.fillRect(x+10,y,161,h)
      c.fillStyle=i?'#aebec260':'#dec09c48'
      c.fillRect(x+(i?114:13),y+29,i?23:31,h-32)
      c.fillStyle=recessed?'#a4a7a5':'#e4e6e5'
      for(let k=1;k<3;k++)c.fillRect(x+8+k*54,y,rose?8:4,h)
      c.fillRect(x+10,y+25,161,3)
      c.fillStyle='#283239'
      c.fillRect(x+183,19,67,154)
      c.fillStyle='#b7bcb6'
      c.fillRect(x+186,99,61,42)
      c.fillStyle='#3c5357'
      c.beginPath();c.arc(x+207,120,16,0,Math.PI*2);c.fill()
      c.fillStyle='#889695'
      for(let k=0;k<6;k++)c.fillRect(x+191,108+5*k,31,1)
      c.fillStyle='#d4d5cf'
      c.fillRect(x+247,0,9,192)
    }
    const shadow=c.createLinearGradient(0,0,0,192)
    shadow.addColorStop(0,'#1923339a');shadow.addColorStop(.42,'#1b223000')
    shadow.addColorStop(1,recessed?'#14202899':'#15233122')
    c.fillStyle=shadow;c.fillRect(0,0,512,192)
  })
  const mat=new T.MeshLambertMaterial({map})
  mat.userData.campusWindows=recessed?'westBalcony':'westDorm'
  cache.set(style,mat)
  return mat
}

function coping(b,x,z,w,d,surface,edge,y=top){
  b(edge,x,y+.12,z,w,.24,d)
  b(surface,x,y+.25,z,w-.38,.04,d-.38)
  for(const side of sides){
    b(edge,x,y+.4,z+side*(d/2-.09),w,.38,.18)
    b(edge,x+side*(w/2-.09),y+.4,z,.18,.38,d-.36)
  }
  for(let a=4;a<w-.5;a+=4)b(slate,x-w/2+a,y+.28,z,.038,.024,d-.55)
}

function band(b,mat,x,y,z,w){
  const count=Math.max(1,Math.round(w/9)),span=w/count
  for(let i=0;i<count;i++)b(mat,x-w/2+span*(i+.5),y+STOREY/2,z,span,STOREY-.22,.12)
}

function plaque(b,sign,title,x,z,side){
  b(steel,x,3.97,z,6.24,1.58,.2)
  sign(title+'栋',x,3.97,z+side*.115,6.12,1.47,side<0?Math.PI:0)
}

// West 17 and 18 meet at a recessed neck. Use the same six-part footprint
// as the ground collision so the two courts stay open all the way up.
function pairFacade(block,parts,b,sign){
  const [x,z,w,d,,title]=block,dir=title==='西十八'?1:-1
  const at=u=>x+dir*(u-w/2),north=z-d/2,mid=north+13
  const mat=windows(b,'ribbon')
  for(const [u,v,width,depth] of parts){
    b(white,u,top/2,v,width,top,depth)
    coping(b,u,v,width,depth,roof,white)
    if(width<10)continue
    for(let i=0;i<FLOORS;i++){
      const y=i*STOREY
      for(const side of sides){
        const face=v+side*depth/2
        band(b,mat,u,y,face+side*.035,width-1.1)
        b(white,u,y+.17,face+side*.11,width,.44,.34)
        b(white,u,y+2.92,face+side*.09,width,.42,.2)
      }
    }
  }
  b(shade,at(18),.035,mid,18,.07,7)
  for(const [a,v,width] of [[13,2.5,23],[15,21.5,27],[48,2.5,28],[48,15.5,28]]){
    b(slate,at(a),top+.31,north+v,width,.075,.28)
    b(stone,at(a),top+.37,north+v+.18,width,.12,.16)
  }
  for(const [a,v,width,depth] of [[4.6,13,7.9,6],[30,5.1,7.4,9.5]]){
    b(white,at(a),top+.76,north+v,width,1.05,depth)
    coping(b,at(a),north+v,width,depth,slate,white,top+1.22)
  }
  b(stone,at(49),top+.67,north+10.2,32,.52,1.1)
  // Narrow vertical fins over the smoked stair glazing interrupt the
  // horizontal ribbons precisely once on each half of the north face.
  const core=at(30)
  b(plum,core,top/2+.65,north-.24,6.4,top+1.3,.52)
  for(let i=-6;i<=6;i++)b(i%3?stone:white,core+i*.51,top/2+.65,north-.59,.085,top+1.3,.24)
  for(let i=1;i<=FLOORS;i++)b(trim,core,i*STOREY,north-.54,6.4,.1,.12)
  b(white,core,top+1.43,north-.25,6.67,.27,1.2)
  plaque(b,sign,title,core,north-.81,-1)
  plaque(b,sign,title,at(34),north+17.95,1)
  sign(title+'栋',at(-.12),5.55,mid,4.78,1.43,-dir*Math.PI/2)
}

// Metres from the west end of each southern slab. Only the short northern
// wing of 16 stops short at both ends. The ends and the centre are separate
// cross galleries on 13–15, with taller stair heads on either side of 15.
const plans={
  西十三:{inset:[2.8,0],heads:[11,37,72.5],cross:42.7},
  西十四:{inset:[2.4,0],heads:[8.2,28.7,64.6],cross:34.4},
  西十五:{inset:[5.4,0],heads:[9.8,49.3],cross:31.6},
  西十六:{inset:[5.6,5.3],heads:[9.6,31.6]}
}

export function westFacade(block,b,sign){
  const [x,z,w,d,kind,title]=block
  if(kind!=='dorm')return false
  const pair=westPairParts(block)
  if(pair){
    pairFacade(block,pair,b,sign)
    return true
  }
  const plan=plans[title]
  if(!plan)return false
  const rose=title==='西十五',edge=rose?pink:trim
  const left=x-w/2,gap=5.45,depth=(d-gap)/2
  const mat=windows(b,rose?'rose':'balcony')
  // The north-west setbacks and the recessed ends of the wells sit on the
  // same raised plinth. Its outer faces delineate the solid footprint.
  const recess=title==='西十四'?.32:0
  b(stone,x,.27,z-recess/2,w,.54,d-recess)
  b(shade,x,.55,z,w-.55,.035,gap)
  for(const [offset,length] of [[0,plan.inset[0]],[w-plan.inset[1],plan.inset[1]]]){
    if(!length)continue
    const u=left+offset+length/2,v=z-d/2
    b(edge,u,.84,v+.12,length,.64,.24)
    b(steel,u,1.32,v+.12,length,.08,.08)
    for(const side of sides)b(steel,u+side*(length/2-.12),1.22,v+.12,.09,.34,.09)
  }
  for(const side of sides){
    const [a,e]=side<0?plan.inset:[0,0],width=w-a-e,cx=x+(a-e)/2
    const cz=z+side*(gap+depth)/2,face=z+side*d/2
    if(title==='西十四'&&side>0){
      west14Front(b,sign,cx,face,width,depth,top)
      continue
    }
    // Recess the window line behind the floor lips and the balcony piers.
    const setback=rose?.48:1.05
    b(stone,cx,top/2,cz-side*setback/2,width-.36,top,depth-setback)
    for(let i=0;i<FLOORS;i++){
      const y=i*STOREY
      b(edge,cx,y+.11,cz,width+.18,rose?.42:.28,depth+.24)
      if(rose)b(white,cx,y+2.74,face-side*.1,width,.23,.28)
      band(b,mat,cx,y,face-side*setback,width-.32)
      b(steel,cx,y+1.08,face-side*.08,width,.078,.08)
      b(rose?pink:stone,cx,y+.41,face-side*.08,width,rose?.53:.33,.14)
      // The south row is visible past the recessed ends of the north
      // row. Return the gallery rail and frame its end windows here.
      const inner=z+side*(gap/2-.06)
      b(steel,cx,y+1.62,inner,width-.4,1.42,.13)
      if(side>0)for(const [idx,length] of plan.inset.entries()){
        if(!length)continue
        const u=idx?left+w-length/2:left+length/2
        b(edge,u,y+.59,inner-.15,length,.83,.19)
        b(white,u,y+1.19,inner-.18,length,.086,.08)
        b(white,u,y+2.94,inner-.09,length,.52,.28)
        for(let j=-1;j<=1;j++)b(white,u+j*(length-.2)/2,y+1.63,inner-.153,.14,2.85,.19)
      }
      for(const s of sides){
        const end=cx+s*(width/2-.15)
        b(steel,end,y+1.65,cz,.14,1.48,depth-2.6)
        for(const dz of [-1.15,0,1.15])b(trim,end+s*.08,y+1.65,cz+dz,.044,1.51,.074)
      }
    }
    const bays=2*Math.round((width-.32)/9)
    for(let i=0;i<=bays;i++){
      const u=cx+(i/bays-.5)*(width-.32)
      b(rose?stone:white,u,top/2,face-side*setback/2,.2,top,setback+.1)
    }
    coping(b,cx,cz,width+.28,depth+.16,rose?slate:stone,edge)
    b(steel,cx,top+.95,face,width,.058,.062)
    b(edge,cx,top-.21,face,width+.29,.46,.42)
    for(let i=0;i<=bays;i++)b(steel,cx+(i/bays-.5)*(width-.32),top+.76,face,.055,.39,.055)
    plaque(b,sign,title,x,face+side*.3,side)
  }
  for(const offset of plan.heads){
    const u=left+offset,width=rose?8:6.55,h=rose?2.65:1.93
    b(edge,u,top/2,z,width,top,gap)
    b(trim,u,top+h/2,z,width,h,gap+.72)
    b(slate,u,top+.83,z-gap/2-.42,width*.48,.7,.15)
    coping(b,u,z,width+.34,gap+1,slate,edge,top+h)
  }
  if(plan.cross){
    const u=left+plan.cross
    for(let i=0;i<FLOORS;i++)b(trim,u,i*STOREY+.09,z,3.15,.23,gap)
    b(edge,u,top+.18,z,3.15,.42,gap)
  }
  for(const s of sides){
    const u=left+plan.heads[s<0?0:plan.heads.length-1]
    sign(title+'栋',u+s*(rose?4.03:3.31),5.55,z,4.78,1.43,s*Math.PI/2)
  }
  return true
}
