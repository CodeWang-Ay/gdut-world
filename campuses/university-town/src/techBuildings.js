import {hallKit} from './campusHallKit.js'
import {paint,surfaces,randomSource,grain} from './materials.js'
import {palms} from './palms.js'
import {techBlocks,techGround,westLab,westLabDoor,westReturns,frontLab,eastLab,northLab,courtWings,driveAxis,stairAxis} from './techPlan.js'
import {teachingShift,hallWest,galleryAxis,galleryEast} from './teachingShift.js'
import {techRoof} from './techRoof.js'
import {trainingHall} from './trainingHall.js'
import {techBridge} from './valleyTechBridge.js'

const chalk=0xf7f6f1,stone=0xdbdddb,sill=0xbac1c4,metal=0x81929b
const base=8,pitch=3.55,roof=base+pitch*6
const sides=[-1,1]

// Eight panes per repeat. The narrow top lights, frame gaskets and blinds
// are too small to justify a separate solid for every pane of every floor.
function windowStrip(group){
  const rnd=randomSource(347)
  const map=typeof document==='undefined'?null:paint(1024,256,c=>{
    const glass=c.createLinearGradient(0,0,0,256)
    glass.addColorStop(0,'#172837');glass.addColorStop(.36,'#517bb0')
    glass.addColorStop(.83,'#81a5cb');glass.addColorStop(1,'#4a687e')
    c.fillStyle=glass;c.fillRect(0,0,1024,256)
    for(let i=0;i<8;i++){
      const u=i*128
      c.fillStyle='rgba(14,29,45,'+(.06+rnd()*.32)+')';c.fillRect(u,0,128,256)
      c.fillStyle='#cedfe523';c.fillRect(u+8,5,7+rnd()*12,251)
      c.fillStyle='#122230';c.fillRect(u,0,7,256);c.fillRect(u+125,0,3,256)
      c.fillStyle='#7d94a3';c.fillRect(u+6,0,1,256)
      if(i===1||i===5){
        c.fillStyle='#a4b3b98c';c.fillRect(u+9,49,109,i===1?85:166)
      }
    }
    for(const v of [0,41,249]){
      c.fillStyle='#162735';c.fillRect(0,v,1024,7)
      c.fillStyle='#637889';c.fillRect(0,v+7,1024,2)
    }
  })
  const skin=surfaces(group,'科技楼 · 蓝灰带窗与上悬气窗',map)
  // Winding faces the outside of each wall, including the four court walls.
  function strip(across,sign,f,a,b,y,h,tint){
    const start=sign>0?a:b,end=sign>0?b:a
    const u=Math.max(2,Math.round((b-a)/1.23))/8
    if(across)skin.face(tint,start,y,f,u,1,end-start,0,0,0,h,0)
    else skin.face(tint,f,y,end,u,1,0,0,start-end,0,h,0)
  }
  return {strip,finish:skin.finish}
}

function pier(k,x,z,h,diameter=.74){
  k.column(chalk,x,h/2,z,diameter,h,diameter)
  k.cyl(0x929896,x,.18,z,diameter+.07,.36,diameter+.07)
  k.solid(x,z,diameter,diameter)
  k.shadow(x,.078,z,2.85,2.85)
}

// Recessed curtain walls on 1F, open loggia and continuous guard on 2F.
function podium(k,strip,block){
  const {out,box}=k,[x,z,w,d]=block
  const a=x-w/2,b=x+w/2,n=z-d/2,s=z+d/2
  out(stone,x,3.76,z,w,.48,d)
  out(stone,x,base-.29,z,w,.58,d)
  for(const [u,v,width,depth] of techGround(block,true)){
    out(0x283743,u,5.65,v-.45,width-1,3.32,depth-1.7)
    strip(true,1,v+depth/2-1.28,u-width/2+.5,u+width/2-.5,4.22,2.92,0x8b9ba7)
  }
  for(const [u,v,width,depth] of techGround(block)){
    out(0x253746,u,1.78,v,width,3.56,depth)
    for(const t of sides){
      const f=v+t*depth/2
      strip(true,t,f+t*.018,u-width/2,u+width/2,.23,3.22,0xb6c3cb)
      strip(false,t,u+t*(width/2+.018),v-depth/2,v+depth/2,.23,3.22,0xb7c6ca)
      box(0x909593,u,.13,f,width,.26,.19)
      box(0x7e898c,u,3.47,f,width,.15,.23)
      // Transom, broad masonry jambs and the smaller metal uprights below.
      box(0x20303b,u,2.65,f+t*.054,width,.115,.091)
      const bays=Math.max(1,Math.round(width/5.7))
      for(let i=0;i<=bays;i++){
        const px=u-width/2+i*width/bays
        out(stone,px,1.8,f,.23,3.6,.33)
        if(i<bays)box(0x1e2b32,px+.5*width/bays,1.8,f+t*.07,.083,3.3,.12)
      }
    }
  }
  for(const t of sides){
    // The west entrance has its own full-height return. Start the north
    // rail behind its jamb and run the south rail right across the old gap.
    const entry=block===westLab&&t===-1
    if(!entry)out(chalk,x+t*(w/2-.13),4.59,z,.26,1.18,d)
    const runs=t===1&&block===frontLab?[[a,stairAxis-7.15],[stairAxis+7.15,b]]:
      [[entry?a+westLabDoor.depth:a,b]]
    for(const [lo,hi] of runs){
      const f=z+t*(d/2-.16)
      out(chalk,(lo+hi)/2,4.63,f,hi-lo,1.26,.32)
      box(sill,(lo+hi)/2,5.28,f,hi-lo,.062,.39)
    }
  }
  for(const f of [n+1.02,s-1.02]){
    if(block===frontLab){
      for(const u of [1219.6,1227.7,1235.8,1242.5,1253.5,1272.4,1279.1,1285.9])pier(k,u,f,7.45)
      for(const u of [1255.38,1268.62])pier(k,u,f<s-2?n+2.8:434.7,7.45,1.04)
    }else if(block===courtWings[2]){
      // Carry the north corner on the jambs flanking the turn at ground level.
      for(const u of [1253.5,1261.6,1269.7,1277.8,1286])pier(k,u,f,7.45)
      pier(k,1240,f<z?400.8:f,7.45)
    }else{
      const bays=Math.max(1,Math.round((w-2)/8.1))
      for(let i=0;i<=bays;i++){
        let u=a+1+i*(w-2)/bays
        if(i===bays&&block===courtWings[3])u=1241.8
        if(i===bays&&block===courtWings[0])u=1242.5
        pier(k,u,f,7.45)
      }
    }
    out(stone,x,7.23,f,w,.48,.58)
    out(stone,x,3.41,f,w,.29,.54)
  }
}

// West-facing double doors sit back from the walkway, just before the
// first pair of windows. The slab under the recess is already at +4 m.
function westEntrance(k){
  const {out,box}=k,[cx,cz,w,d,,label]=westLab
  const {z,width,depth}=westLabDoor
  const wall=cx-w/2,face=wall+depth,lo=z-width/2,hi=z+width/2
  const north=cz-d/2,south=cz+d/2,front=wall-.17
  // Cut both the wall and its projecting course at the doorway.
  for(const [a,b] of [[north,lo],[hi,south]]){
    out(chalk,(front+face)/2,5.85,(a+b)/2,face-front,3.7,b-a)
    out(chalk,wall-.22,4,(a+b)/2,.59,.084,b-a)
  }
  out(chalk,(front+face)/2,7.34,z,face-front,.72,width)
  out(stone,front-.12,7.05,z,.29,.16,width+.17)
  for(const t of sides)box(metal,front-.036,5.48,z+t*(width/2+.037),.074,2.96,.074)

  const frame=0x31434a
  box(frame,face+.034,5.49,z,.068,2.98,width)
  for(const t of sides){
    const centre=z+t*width/4,handle=z+t*.116
    box(0x192e39,face-.012,5.29,centre,.024,2.23,width/2-.098)
    box(0x475b62,face-.026,4.12,centre,.035,.18,width/2-.046)
    for(const h of [4.92,5.44])box(metal,face-.063,h,handle,.096,.039,.039)
    box(0xd2d8d7,face-.112,5.18,handle,.045,.61,.045)
  }
  box(0x22343d,face-.01,6.71,z,.02,.45,width-.15)
  k.sign(face-.032,6.71,z,width-.17,.42,-Math.PI/2,label,'','#364a50')
}

// Closed rectangles tile the upper floor plate. Only exposed edges receive
// a window ribbon or a parapet, keeping all the roof returns continuous.
function upperFloors(k,strip){
  const {out,box}=k
  for(const [x,z,w,d] of techBlocks){
    out(chalk,x,(base+roof-.09)/2,z,w,roof-base-.09,d)
    out(0xd9d7ce,x,roof-.04,z,w,.1,d)
  }
  function screen(a,b,y,f,t,light){
    const mid=(a+b)/2,w=b-a
    box(chalk,mid,y,f+t*.48,w+.18,1.49,.39)
    box(light?0x505a61:0x1a2633,mid,y,f+t*.69,w,1.29,.065)
    for(let i=-3;i<=3;i++)box(light?0xb4b9b8:0x46515c,mid,y+i*.165,f+t*.76,w,light?.086:.044,.106)
    const bays=Math.round(w/1.52)
    for(let i=1;i<bays;i++)box(light?stone:0x283742,a+i*w/bays,y,f+t*.748,.046,1.28,.08)
  }
  function facade(across,t,f,a,b,screens=[],piers=[]){
    const w=b-a,u=(a+b)/2
    const panel=(color,x,y,offset,width,height,depth)=>
      across?out(color,x,y,f+t*offset,width,height,depth):out(color,f+t*offset,y,x,depth,height,width)
    for(let i=0;i<6;i++){
      const y=base+i*pitch
      strip(across,t,f+t*.022,a+.3,b-.3,y+1.52,2.04,[0xdfe6ee,0xf7f9fa,0xbecddd][i%3])
      panel(chalk,u,y+.77,.145,w,1.54,.43)
      panel(sill,u,y+1.54,.22,w-.4,.045,.34)
      if(across)for(const [lo,hi,levels=6] of screens)if(i<levels)screen(lo,hi,y+.76,f,t,a===1102.5)
    }
    for(const v of [a+.2,b-.2,...piers])panel(chalk,v,(base+roof)/2,.15,.46,roof-base,.45)
    panel(chalk,u,roof+.31,.125,w,1.46,.58)
    panel(stone,u,roof+1.06,.12,w+.06,.085,.64)
  }
  function end(t,f,a,b,windows=[]){
    const mid=(a+b)/2
    out(chalk,f+t*.07,(roof+1.04+base)/2,mid,.22,roof+1.04-base,b-a)
    out(stone,f+t*.06,roof+1.06,mid,.36,.085,b-a)
    for(const [v,width] of windows){
      for(let i=0;i<6;i++){
        const y=base+pitch*i+1.44
        strip(false,t,f+t*.196,v-width/2,v+width/2,y,1.72,0xb9c7cd)
        out(sill,f+t*.27,y-.055,v,.36,.11,width+.23)
      }
    }
  }
  // West plant roof and the stepped north wall.
  facade(true,1,437.5,1102.5,1192,[[1103,1159],[1166,1191.4]],[1162.9])
  end(-1,1102.5,421.5,437.5)
  // The short west elevation continues down to the bridge. The two
  // unequal banks sit behind pale masonry reveals with a narrow fanlight.
  westEntrance(k)
  for(let level=-1;level<6;level++){
    const y=level<0?5.28:base+level*pitch+1.27
    // Keep the two panes beyond the door in their original positions.
    const first=level<0?[424.59+4.35/4,4.35/2,2]:[424.59,4.35,4]
    for(const [v,width,panes] of [first,[431.02,3.44,3]]){
      const lo=v-width/2,hi=v+width/2
      box(0x394751,1102.306,y+.83,v,.044,1.8,width+.17)
      strip(false,-1,1102.263,lo,hi,y,1.66,0xd3d1bf)
      for(let i=0;i<=panes;i++){
        const z=lo+i*width/panes
        box(metal,1102.222,y+.83,z,.086,1.68,.065)
      }
      box(0x536271,1102.209,y+1.26,v,.08,.074,width)
      for(const z of [lo-.09,hi+.09])out(stone,1102.24,y+.83,z,.25,1.83,.125)
      out(stone,1102.209,y+1.74,v,.31,.135,width+.3)
      out(sill,1102.196,y-.08,v,.34,.145,width+.36)
    }
  }
  for(const h of [3.9,7.86,roof+.05]){
    out(stone,1102.31,h,429.5,.54,.18,16.2)
    if(h>4)out(chalk,1102.28,h+.1,429.5,.59,.084,16.25)
  }
  // Return the ground-floor corners all the way to the same end lines
  // as the upper storeys, retaining the recessed shopfront between them.
  for(const z of [421.7,437.3]){
    out(chalk,1103.04,1.78,z,1.42,3.56,.4)
    k.solid(1103.04,z,1.42,.4)
  }
  for(const [a,b] of [[421.9,422.86],[435.3,437.1]]){
    out(0x253746,1103.72,1.78,(a+b)/2,.08,3.56,b-a)
    strip(false,-1,1103.66,a,b,.23,3.22,0xb7c6ca)
    k.solid(1103.72,(a+b)/2,.08,b-a)
  }
  for(const z of [422.86,427.01,431.16,435.3])
    out(stone,1103.56,1.78,z,.26,3.55,.21)
  for(const h of [.19,2.65,3.43])box(0x53616a,1103.61,h,429.5,.15,.115,15.2)
  end(1,1192,406.5,437.5,[[413,4.15],[428,4.85]])
  for(const [i,[a,b,f]] of [[1102.5,1138,421.5],[1138,1175,412],[1175,1192,406.5]].entries()){
    facade(true,-1,f,a,b)
    if(i)end(-1,a,f,i===1?421.5:412)
  }
  // The front and rear bars wrap around a 31 by 20 m open court.
  facade(true,1,437.5,1218.5,1287,[[1219,1226.3,5],[1234.6,1254,5],[1262.1,1286.4,5]])
  end(-1,1218.5,408,437.5,[[413,4.8],[429.5,3.1]])
  facade(true,-1,408,1218.5,1234)
  end(-1,1234,404,408)
  facade(true,-1,404,1234,1239)
  end(-1,1239,392,404,[[401.1,2.13]])
  facade(true,-1,392,1239,1287,[],[1252,1274])
  end(1,1287,392,437.5,[[398,3.2],[428.8,3.07]])
  facade(true,1,404,1244,1275)
  facade(true,-1,424,1244,1275)
  facade(false,1,1244,404,424)
  facade(false,-1,1275,404,424)
  // Separate, staggered eastern blocks.
  for(const [x,z,w,d] of [eastLab,northLab]){
    const a=x-w/2,b=x+w/2,n=z-d/2,s=z+d/2
    facade(true,1,s,a,b,[[a+.6,x-4],[x+4,b-.6]],[x])
    facade(true,-1,n,a,b,[],[x-w*.28,x+w*.26])
    end(-1,a,n,s,[[z-.83,1.28],[z+1.03,1.28]])
    end(1,b,n,s,[[z-4,3.7],[z+4,3.7]])
  }
}

function roofs(k){
  for(const [block,style] of [[westLab,'west'],[eastLab,'east'],[northLab,'north']]){
    const [x,z,w,d]=block
    techRoof(k,x,z,w,d,roof+.01,style)
  }
  // Stair heads sit opposite each other on the two short sides of the void.
  for(const u of [1238,1281]){
    k.out(chalk,u,roof+1.48,414,9.1,2.96,13.9)
    k.out(stone,u,roof+2.98,414,9.37,.2,14.16)
    k.box(0xb9b6ae,u,roof+3.1,414,8.88,.06,13.68)
    for(const t of sides){
      k.box(0x50606b,u,roof+2.2,414+t*6.99,7.95,.6,.15)
      k.out(chalk,u+t*4.5,roof+3.18,414,.2,.26,14)
      k.out(chalk,u,roof+3.18,414+t*6.94,9.2,.26,.19)
    }
  }
  for(const [x,z,w,d] of [frontLab,courtWings[2],westReturns[0]]){
    for(let i=1;i<w/8;i++)k.box(0xc2bfb6,x-w/2+i*8,roof+.019,z,.048,.018,d-.3)
    for(const t of sides){
      const u=x+t*w*.32
      k.out(stone,u,roof+.34,z,1.27,.68,1.29)
      k.box(metal,u,roof+.53,z+.66,1.12,.32,.04)
      k.out(chalk,u,roof+.72,z,1.49,.14,1.52)
      k.cyl(sill,u+1.82,roof+.53,z,.145,1.06,.145)
    }
  }
}

// Three double-height bridges, a lower landing for the bridge from 教四,
// and a roof lattice with smaller openings over the two side galleries.
function westGallery(k){
  const {out,box}=k,x=1205.25,w=26.5
  for(const u of [1194,1200.9,1209.6,1216.5]){
    for(const v of [409.7,414.1,423.4,428.1])pier(k,u,v,roof-.53,.86)
  }
  for(const y of [base,base+2*pitch,base+4*pitch]){
    for(const v of [411.95,425.55]){
      out(stone,x,y-.24,v,w,.48,6.4)
      for(const t of sides){
        out(chalk,x,y+.47,v+t*3.07,w,1.55,.3)
        box(0xe6e5e1,x,y+1.27,v+t*3.07,w,.09,.39)
      }
      for(const u of [1194,1200.9,1209.6,1216.5])out(stone,u,y-.58,v,.58,.38,6.35)
    }
  }
  for(const v of [408.38,411.6,415.1,422.4,425.9,429.12]){
    out(chalk,x,roof-.36,v,w,.84,.5)
  }
  for(let i=0;i<=12;i++){
    const u=1192.24+i*(w-.48)/12
    if(i%3===0)out(chalk,u,roof-.39,418.75,.49,.74,21.5)
    else for(const v of [411.74,425.76])out(chalk,u,roof-.4,v,.3,.58,6.98)
  }
  out(stone,x,3.79,426.2,w,.42,6.6)
  for(const [a,b] of [[1192,techBridge.west],[techBridge.east,1218.5]]){
    out(chalk,(a+b)/2,4.6,429.34,b-a,1.2,.32)
  }
  out(chalk,x,4.6,423.05,w,1.2,.3)
  const {x:door,north}=techBridge
  out(stone,door,5.76,north-.47,4.4,3.52,.84)
  box(0x2b404e,door,5.51,north-.02,3.48,3.02,.09)
  for(const t of sides){
    box(0x506c7d,door+t*.76,5.26,north+.04,1.45,2.45,.04)
    box(0xe3e1db,door+t*.12,5.26,north+.1,.05,.63,.08)
  }
  out(chalk,door,7.09,north+.18,4.52,.21,1.53)
}

function eastLinks(k){
  const {out,box}=k
  // Span from the fixed training hall to the shifted east wing. Keep
  // the 8 m level open where the north-south teaching gallery meets it.
  const west=frontLab[0]+frontLab[2]/2,east=eastLab[0]-eastLab[2]/2
  const width=east-west,mid=(west+east)/2,bays=Math.ceil((width-3.6)/7.5)
  for(let i=0;i<=bays;i++){
    const u=west+1.8+i*(width-3.6)/bays
    for(const v of [426.4,436.1])pier(k,u,v,11.9)
  }
  for(const y of [4,8,11.55]){
    out(stone,mid,y-.23,431.25,width,.46,12.44)
    out(chalk,mid,y+.5,425.17,width,1.3,.34)
    const runs=y===8?[[west,hallWest],[galleryEast,east]]:[[west,east]]
    for(const [a,b] of runs)out(chalk,(a+b)/2,y+.5,437.33,b-a,1.3,.34)
  }
  for(const [u,v] of [[1258,437.58],[galleryAxis,434.5]]){
    out(chalk,u,9.61,v,5.2,3.22,.36)
    box(0x2c4354,u,9.41,v+.22,4.8,2.82,.11)
    for(const i of [-1,0,1])box(metal,u+i*1.2,9.36,v+.29,.08,2.72,.1)
    out(chalk,u,11.12,v+.58,5.6,.23,1.69)
  }
  // A garden separates the offset pair, with only a narrow covered link.
  const link=1315+teachingShift
  for(const t of sides)for(const v of [394.6,403.5,412.4])pier(k,link+t*2.6,v,7.77,.66)
  for(const y of [4,8]){
    out(stone,link,y-.22,403.5,6.54,.44,21)
    for(const t of sides)out(chalk,link+t*3.17,y+.51,403.5,.26,1.36,21)
  }
}

function palmLawn(k){
  const rnd=randomSource(1994)
  const grass=typeof document==='undefined'?null:paint(512,512,(c,w,h)=>{
    c.fillStyle='#99b746';c.fillRect(0,0,w,h)
    for(let i=0;i<16500;i++){
      c.fillStyle=i%2?'#60793269':'#c3cd8077'
      c.fillRect(rnd()*w,rnd()*h,1.7,1+rnd()*6)
    }
    grain(c,w,h,rnd,27)
  })
  const bed=surfaces(k.group,'教四北侧 · 棕榈树下草坪',grass)
  bed.face(0xe8edc9,1218,.107,463.42,4,1.5,19.5,0,0,0,0,-7.58)
  bed.finish()
  k.box(0xc5c3ae,1227.75,.06,455.79,19.55,.12,.16)
  for(const u of [1218,1237.5])k.box(0xc5c3ae,u,.06,459.6,.12,.12,7.68)
  // Young tree inside the lawn, low enough to see the connecting galleries.
  const x=1224.08,z=458.03
  for(let i=0;i<9;i++){
    const a=2.4*i,u=x+Math.cos(a)*rnd()*.74,v=z+Math.sin(a)*rnd()*.74,h=1.5+rnd()*1.57
    k.line(0x77664b,[x,.07,z],[u,h,v],.018)
    for(let j=0;j<5;j++){
      const dx=rnd()*.66-.33,dz=rnd()*.62-.31
      k.line(0x6d623e,[u,h-.11,v],[u+dx,h+.17,v+dz],.009)
      for(let m=0;m<5;m++){
        const t=m/5
        k.ell(m%2?0x619044:0x749244,u+dx*t,h-.11+t*.32,v+dz*t,.115,.06,.079,j,.42)
      }
    }
  }
  k.solid(x,z,.32,.32)
  k.shadow(x,.121,z,2,2)
}

function driveway(k){
  // Recessed ceiling lights and contrasting bands around the entrance piers.
  for(const [x,z] of [[1242.6,394.9],[1246.8,402],[driveAxis,426],[driveAxis,431],[driveAxis,435.6]]){
    k.box(metal,x,3.47,z,3.12,.1,.34)
    k.box(0xfffae4,x,3.405,z,2.91,.046,.25)
  }
  for(const x of [1242.5,1253.5])for(const z of [425.02,436.48]){
    k.cyl(0x303941,x,.79,z,.81,.86,.81)
    for(const y of [.47,.79,1.11])k.cyl(0xf4be47,x,y,z,.825,.14,.825)
  }
}

function gardens(k){
  const {box,out,solid,ell}=k
  // Two paving aprons meet the kerbs. Keep the asphalt and edge markings
  // visible beneath both podiums, including the bend through the north one.
  k.floor([[1102.5,420],[1136,420],[1136,410],[1174,410],[1174,405],[1233,405],[1233,391],
    [1233.6,391],[1239,396],[1242,400],[1243.6,405],[1244,409],[1244,446.8],
    [1218,446.8],[1218,440],[1115,440],[1115,437.5],[1102.5,437.5]],.054,'#d4d2ca')
  const eastApron=[[1303,424],[1303,413],[1311,413],[1311,395],[1301,395],[1301,371],
    [1362,371],[1362,395],[1319,395],[1319,413],[1400,413],[1400,441],[1306,441],[1306,446.8]]
  k.floor([[1244.4,391],[1289,391],[1289,424],...eastApron.map(([x,z])=>[x+teachingShift,z]),
    [1252,446.8],[1252,408],[1251.2,402],[1249,396]],.054,'#d4d2ca')
  const trees=[[1256.6,412,.97],[1270,417,1.04],
    [1330+teachingShift,402,1.23],[1341+teachingShift,404,1.09],[1352+teachingShift,401,1.32]]
  for(const [x,z] of trees){
    out(0xb5ada0,x,.23,z,5.5,.36,4.2)
    box(0x728b44,x,.43,z,5.22,.08,3.91)
    solid(x,z,5.5,4.2)
    for(const t of sides)for(let i=-3;i<=3;i++)
      ell(i%2?0x618342:0x769343,x+i*.68,.63,z+t*1.4,.94,.6,.86)
  }
  for(const [x,z,scale] of [[1223.07,456.29,.86],[1225.52,456.28,.66],[1227.48,456.67,.96],
    [1229.26,457.55,.94],[1234.4,456.8,1.11]]){
    trees.push([x,z,scale])
    solid(x,z,.58,.58)
    k.shadow(x,.119,z,3,2.5)
  }
  palms(k.group,'科技楼 · 草坪与中庭棕榈',trees,{fine:true})
  palmLawn(k)
  // Trimmed planting between the pavement and the recessed glazing.
  {
    const u=1222.65
    out(0xb7b2a7,u,.18,437.16,6.45,.26,.8)
    solid(u,437.16,6.45,.8)
    for(let i=-6;i<=6;i++)ell(i%2?0x668048:0x7a9255,u+i*.47,.41,437.16,.67,.53,.62)
  }
  for(const u of [1206.8,1241.6]){
    k.cyl(metal,u,2.96,442,.15,5.92,.15)
    out(0x57636b,u,5.93,442.4,.21,.16,1)
    box(0xfff1cc,u,5.84,442.54,.17,.04,.62)
    solid(u,442,.21,.21)
  }
  // Hydrant at the paved verge.
  const hydrant=stairAxis-8.95
  k.cyl(0xb33226,hydrant,.43,445.6,.29,.86,.29)
  k.cyl(0xb8392b,hydrant,.86,445.6,.36,.12,.36)
  k.line(0xb5342a,[hydrant-.28,.62,445.6],[hydrant+.28,.62,445.6],.09)
  solid(hydrant,445.6,.37,.37)
}

export function buildTech(scene){
  const k=hallKit(scene,'科技楼 · 人文社科公共研究院与科创实训楼',0,0)
  const glass=windowStrip(k.group)
  for(const block of techBlocks)podium(k,glass.strip,block)
  upperFloors(k,glass.strip)
  glass.finish().material.userData.campusWindows='tech'
  roofs(k)
  westGallery(k)
  eastLinks(k)
  trainingHall(k)
  driveway(k)
  k.out(chalk,1154,3.32,436.52,10.5,.38,3.45)
  k.sign(1154,3.53,438.28,6.04,.87,0,westLab[5],'','#3a505e','#fffdf6')
  gardens(k)
  k.finish()
  return k
}
