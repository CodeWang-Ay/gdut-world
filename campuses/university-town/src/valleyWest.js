import * as T from 'three'
import {paint} from './materials.js'
import {westGap} from './valleyPlan.js'

// Looking east from Innovation Avenue, Z increases to the right. The two
// street fronts end on either side of the planted opening in the gallery.
const sand=0xe5d7ad,ivory=0xf4eacc,trim=0xcbbe91,olive=0x878b60
const frame=0x4c5851,glass=0x354c51,shade=0x7b7562
const face=-Math.PI/2

function collegeSign(k,h){
  // The orange characters and English baseline share the white slatted panel.
  const {box}=k
  box(0xf8f2dd,1024.72,h-2.2,529.4,.38,3.52,18.8)
  for(let j=0;j<6;j++)box(0x999584,1024.51,h-3.52+j*.51,522.76,.085,.082,5.4)
  const map=typeof document==='undefined'?null:paint(1536,384,c=>{
    c.textAlign='center';c.textBaseline='middle'
    c.shadowColor='#864121';c.shadowOffsetY=6;c.shadowOffsetX=3
    c.font='900 242px "PingFang SC","Microsoft YaHei",sans-serif'
    c.fillStyle='#ed6c0a';c.fillText('创新创业学院',768,145,1500)
    c.shadowColor='transparent';c.fillStyle='#ac501c'
    c.font='bold 55px Arial,sans-serif'
    c.fillText('SCHOOL OF INNOVATION AND ENTREPRENEURSHIP',768,327,1480)
  })
  const plate=new T.Mesh(new T.PlaneGeometry(13.35,3.34),
    new T.MeshBasicMaterial({map,alphaTest:.32,color:map?0xffffff:0xdf6611}))
  plate.name='工大创谷 · 西立面创新创业学院'
  plate.rotation.y=face;plate.position.set(1024.48,h-2.19,532.1)
  k.group.add(plate)
}

// Recesses in the projecting wall, with individual sills, mullions and reveals.
// The wall stays outside the walkable edge of the upper galleries.
function panel(k,y,lo,hi,windows=[]){
  const {box}=k
  function fill(a,b,bottom,top){
    if(b>a)box(ivory,1024.9,y+(bottom+top)/2,(a+b)/2,.24,top-bottom,b-a)
  }
  let start=lo
  for(const [z,w,h=.86,sill=1.52] of windows){
    const a=z-w/2,b=z+w/2
    fill(start,a,0,3.61);fill(a,b,0,sill);fill(a,b,sill+h,3.61)
    box(frame,1024.99,y+sill+h/2,z,.08,h,w)
    const count=Math.ceil(w/1.23)
    for(let i=0;i<count;i++){
      box(i%2?0x496368:glass,1024.934,y+sill+h/2,a+(i+.5)*w/count,.04,h-.13,w/count-.09)
    }
    box(trim,1024.8,y+sill,z,.37,.095,w+.18)
    box(shade,1024.86,y+sill+h-.04,z,.19,.08,w)
    start=b
  }
  fill(start,hi,0,3.61)
}

function roofDetail(k,a,b,y,depth){
  const {box}=k
  const mid=(a+b)/2,len=b-a
  // Weathering strips and expansion joints break up the tiled apron.
  for(const d of [.62,1.04,depth-.54]){
    box(0x938576,1025+d,y+.067,mid,.09,.024,len-.22)
  }
  for(let z=a+5;z<b-.8;z+=6.2){
    box(0xa59580,1025+depth/2,y+.064,z,depth-.4,.025,.084)
  }
  for(const h of [.23,.46])box(shade,1025.03,y+h,mid,.068,.067,len)
  for(let z=a;z<b;z+=3.1)box(shade,1025.03,y+.22,z,.06,.46,.06)
  box(0xd5bf76,1024.9,y-.27,mid,.52,.56,len)
  box(0xf6e5b9,1024.74,y+.04,mid,.26,.14,len+.12)
}

// Open-sided service covers with dark waterproof caps.
export function roofHood(k,x,y,z,w,d){
  for(const s of [-1,1])for(const t of [-1,1])
    k.box(ivory,x+s*(w/2-.25),y+.61,z+t*(d/2-.2),.3,1.22,.29)
  k.box(0xc8b365,x,y+1.22,z,w,.54,d)
  k.box(0x615e54,x,y+1.55,z,w-.14,.14,d-.14)
  for(const t of [-1,1])k.box(trim,x,y+1.61,z+t*(d/2-.09),w,.23,.18)
}

export function valleyWest(k,roof,tree,h){
  const {box,solid,sign}=k
  const [left,right]=westGap
  // The broader roof terrace on Six and the narrow strip around Five's
  // open light well terminate independently above the covered walks.
  roof(1030.6,498,h,11.2,30)
  roof(1027.5,601.5,h,5,25)
  roof(1031.5,534,h,13,10)
  roof(1027.5,568,h,5,10)
  // Service bay above the end of the north stair. The eastern
  // supports stand clear of the stair landing and the courtyard paving.
  for(const z of [533.2,538.55]){
    box(sand,1037.6,h/2,z,.54,h,.54)
    solid(1037.6,z,.54,.54)
    box(trim,1033.68,h-.54,z,8.3,.34,.42)
  }
  for(const z of [left-.3,right+.3]){
    box(ivory,1025.23,h/2,z,.38,h,.5)
    solid(1025.23,z,.38,.5)
  }
  for(const [a,b,d] of [[467,left,11.2],[right,630,5]]){
    const len=b-a,z=(a+b)/2
    roofDetail(k,a,b,h,d)
    for(let y=4;y<h;y+=4){
      box(olive,1024.92,y-.23,z,.52,.5,len)
      box(sand,1024.76,y-.12,z,.24,.25,len)
      box(0xd6ceab,1024.91,y+.28,z,.21,.58,len)
      box(0x878977,1024.9,y+.61,z,.27,.095,len)
    }
    for(let t=a+.34;t<b;t+=6.35){
      box(sand,1025.23,h/2+1.95,t,.35,h-4,.48)
      box(shade,1025.2,h-.56,t,.44,.22,.64)
    }
  }
  // Recessed end walls behind the open galleries are in permanent shade.
  for(const z of [475,521,581,622]){
    for(let y=4;y<h;y+=4){
      box(0xa29b84,1026.89,y+1.82,z,.045,3.64,10.92)
      box(0x776f60,1026.85,y+3.42,z,.06,.42,10.92)
    }
  }
  // Six has long alternating white panels, with the college sign at the
  // south end of the top storey. Five has smaller, staggered window groups.
  for(const [y,spans] of [
    [12,[[485,499],[506,520]]],
    [8,[[475,491],[514,531]]],
    [4,[[474,486],[499,506],[521,535]]]
  ])for(const [a,b] of spans)panel(k,y,a,b)
  collegeSign(k,h)
  for(const entry of [
    [12,570,577,[[572.3,1.58,1.2,1.05],[575.9,.95,.8,2.42]]],
    [12,608,624,[[612,1.98,1.31,.83],[618.5,4.15,2.27,.58],[622.6,.87]]],
    [8,564,580,[[566,1.56,.93,1.53],[571.3,.9,.8,2.48],[575.3,3.6,1.78,.64],[579,.82]]],
    [8,614,626,[[616.7,1.67,1.18,.98],[621.4,.92],[624.6,1.28,1.24,1.68]]],
    [4,565,572,[[570.3,1.2]]],[4,590,599,[[594.7,1.5,1.2,1.1]]],
    [4,611,625,[[614,1.6],[619,1.2,.82,2.3],[623,1.5]]]
  ])panel(k,...entry)
  for(const [z,name] of [[500,'第 六 教 学 楼'],[596,'第 五 教 学 楼']]){
    const y=8.03
    box(0xf8eed8,1024.57,y,z,.22,1.15,14.1)
    sign(1024.446,y,z,13.9,1.06,face,'◆    '+name+'    ◆','','#fff8e8','#c64e20')
  }
  for(const z of [492,511])roofHood(k,1033,h,z,3.4,6.4)
  roofHood(k,1031.7,h,535.64,12.6,5.7)
  roofHood(k,1027.5,h,601,4.86,6.1)
  roofHood(k,1033.5,h,627,12,5.4)
  // Roof drain runs and the narrow return on the lift housing.
  for(const z of [487,516,588,609]){
    k.line(0x798385,[1026.8,h+.16,z],[z===609?1029.6:1035.3,h+.16,z],.079)
    k.line(0x798385,[1026.8,h+.16,z],[1026.8,h+.16,z+3.7],.079)
  }
  k.floor([[1015,459],[1025,459],[1025,639],[1015,639]],.074,'#cec9b9')
  // The low curb stops the racks short of the covered through route.
  for(const z of [604.3,616.05]){
    box(0x8d8b80,1022.47,.133,z,.14,.116,9.6)
    for(let i=-5;i<=5;i++)box(0xc9c5ac,1023.55,.082,z+i*.8,2.02,.01,.047)
  }
  // The street level stays open between the lobby and the bicycle canopy.
  for(const [a,b] of [[476,509],[589,622]]){
    const z=(a+b)/2
    box(0xcdcbb7,1023.8,3.54,z,3.5,.29,b-a)
    box(0xf3eddc,1022.06,3.39,z,.16,.55,b-a)
    for(let v=a;v<=b;v+=5.5){
      box(0xd5d5bd,1022.28,1.7,v,.24,3.4,.24)
      solid(1022.28,v,.24,.24)
    }
  }
  for(let i=0;i<22;i++){
    const z=589.75+i*1.5
    box(i%3?0x416269:0x52747b,1025.03,1.66,z,.12,3.23,1.46)
    box(frame,1024.94,1.67,z-.75,.105,3.34,.08)
  }
  for(const y of [.18,2.59,3.26])box(frame,1024.94,y,605.5,.1,.09,33)
  solid(1025.03,605.5,.14,33)
  box(0x235286,1024.95,1.6,501,.18,3.06,16)
  sign(1024.84,1.9,501,13.3,1.52,face,'创 新 创 业 学 院','','#235286','#e4edf6')
  solid(1024.95,501,.2,16)
  // A single shade tree frames the entrance without covering the sign.
  const x=1021,z=552.2
  tree(x,z,13.6,.077)
  k.cyl(0x878679,x,.17,z,2.5,.26,2.5)
  k.cyl(0x586945,x,.315,z,2.28,.05,2.28)
  solid(x,z,2.25,2.25)
}
