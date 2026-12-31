import {splitWings,splitNumber} from './eastDirectory.js'
import {dormFence} from './dormFence.js'
import * as T from 'three'
import {GALLERIES,CROSS,MIDDLE,RETURN,EAST,EAST_END,galleryPosts} from './galleries.js'
import {WEST} from './westPaths.js'
import {paint,sharedPaint,randomSource,grain,InstanceBatch} from './materials.js'

// East 1–8: facing 532, the doors read 534, 532, 530 from left to right.
// Odd rooms stay opposite their even partners. East 12–14 run the other way.
export const roomNumber=(storey,bay,opposite=false,north=false)=>
  storey*100+32+(north?2:-2)*bay-Number(opposite)

const texture=(w,h,draw)=>typeof document==='undefined'?null:paint(w,h,draw)
const material=(w,h,draw)=>new T.MeshBasicMaterial({map:texture(w,h,draw)})
const label=(c,text,x,y,size,color='#fffbed',max=9999)=>{
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+size+'px "PingFang SC","Microsoft Yahei",sans-serif'
  c.fillText(text,x,y,max)
}

// In metres. The two long elevations of East 8 run parallel to the canteen.
// The shell is built bay by bay so 532 and the staircase have real openings.
export function buildEast8(group,{shared=false,north,west,split=false}={}){
  const rowPlan=north??west
  const rnd=randomSource(8532)
  const stone=0xe2dfd2,cream=0xfaf2dc,green=0x498683,teal=0x245a5e,iron=0x304748
  const body=0xd5d4c7
  const exterior=new T.MeshLambertMaterial()
  const lit=new T.MeshBasicMaterial()
  const solid=new T.BoxGeometry()
  const plain=new T.PlaneGeometry()
  const batches=new Map(), cursor=new T.Object3D()
  // Each room occupies one contiguous range per material. Swap only those
  // ranges when the player opens a door, keeping the rest of the batch intact.
  const shells=new Map()
  let recording=null
  function part(material,geometry,tint,x,y,z,w,h,d,yaw=0,roll=0){
    if(!batches.has(material)) batches.set(material,new InstanceBatch(geometry,material))
    const batch=batches.get(material)
    if(recording){
      if(!recording.has(batch))recording.set(batch,{start:batch.length,count:0})
      recording.get(batch).count++
    }
    cursor.position.set(x,y,z)
    cursor.rotation.set(0,yaw,roll,'YXZ')
    cursor.scale.set(w,h,d)
    cursor.updateMatrix()
    batch.add(cursor.matrix,tint)
  }
  // Keep glass and the inside of each balcony in the existing facade batch.
  const facade=new T.BoxGeometry(),panelsByInstance=[]
  function facadePart(kind){
    return (...args)=>{
      panelsByInstance.push(kind)
      part(exterior,facade,...args)
    }
  }
  const b=facadePart(0),pane=facadePart(1),reveal=facadePart(3)
  const i=(...args)=>part(lit,solid,...args)
  const card=(mat,x,y,z,w,h,angle=0)=>part(mat,plain,0xffffff,x,y,z,w,h,1,angle)
  function banner(text,sub,back='#1a5956',fg='#fffbed'){
    return material(768,256,(c,w,h)=>{
      c.fillStyle=back;c.fillRect(0,0,w,h)
      c.lineWidth=4;c.strokeStyle=fg;c.strokeRect(10,10,w-20,h-20)
      label(c,text,w/2,h*(sub ? .415 : .51),sub?111:131,fg,w-63)
      if(sub)label(c,sub,w/2,h*.788,37,fg,w-63)
    })
  }
  const paving=material(1024,640,(c,w,h)=>{
    c.fillStyle='#9c9e9b';c.fillRect(0,0,w,h)
    for(let a=0;a<8;a++)for(let k=0;k<5;k++){
      const x=a*128,y=k*128
      c.fillStyle=rnd()<.45?'#c7cfd1':'#ced6d8'
      c.fillRect(x+1,y+1,126.5,126.5)
      c.fillStyle='#ffffff45'
      c.fillRect(x+1,y+1,126,1);c.fillRect(x+1,y+1,1,126)
    }
    grain(c,w,h,rnd,19)
  })
  // Only the long galleries are shaded by walls along their edges.
  const floorMap=material(1024,640,(c,w,h)=>{
    c.drawImage(paving.map.image,0,0)
    const ramp=c.createLinearGradient(0,0,0,h)
    for(const [y,color] of [[0,'#15262380'],[.05,'#34363330'],[.22,'#d4d3b807'],[.5,'#fff7d438'],[.78,'#d4d3b807'],[.95,'#34363330'],[1,'#15262380']])ramp.addColorStop(y,color)
    c.fillStyle=ramp;c.fillRect(0,0,w,h)
  })
  const deck=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const lay=(x,y,z,width,depth,mat=floorMap)=>part(mat,deck,0xffffff,x,y,z,width,1,depth)
  const tileMap=new T.MeshLambertMaterial({map:texture(512,256,(c,w,h)=>{
    c.fillStyle='#bcb9ab';c.fillRect(0,0,w,h)
    for(let a=0;a<16;a++)for(let k=0;k<8;k++){
      c.fillStyle=rnd()<.55?'#ede8d8':'#e7e4d3'
      c.fillRect(a*32+1,k*32+1,31,31)
    }
    grain(c,w,h,rnd,9)
  })})
  const wall=(...args)=>part(tileMap,solid,0xffffff,...args)
  const ac=material(256,148,(c,w,h)=>{
    c.fillStyle='#dcdad2';c.fillRect(0,0,w,h)
    c.fillStyle='#606669';c.beginPath();c.arc(85,74,63,0,2*Math.PI);c.fill()
    c.lineWidth=2;c.strokeStyle='#c2c5c0'
    for(let r=8;r<65;r+=5){c.beginPath();c.arc(85,74,r,0,2*Math.PI);c.stroke()}
    for(let a=0;a<12;a++){c.beginPath();c.moveTo(85,74);c.lineTo(85+62*Math.cos(a*Math.PI/6),74+62*Math.sin(a*Math.PI/6));c.stroke()}
    c.fillStyle='#518fa9';c.fillRect(162,17,73,18)
    c.fillStyle='#a4a5a2'
    for(let k=0;k<11;k++)c.fillRect(166,67+k*6,66,3)
  })
  const panels=material(1504,1024,(c,w,h)=>{
    const wash=c.createLinearGradient(0,0,0,h)
    wash.addColorStop(0,'#867362');wash.addColorStop(.14,'#dbc8b8')
    wash.addColorStop(.7,'#f3e6d6');wash.addColorStop(.95,'#e8dac8');wash.addColorStop(1,'#96816d')
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    // Small ceramic wall tiles from the corridor reference.
    for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=32){
      c.fillStyle='rgba(108,78,51,'+(.01+rnd()*.04)+')';c.fillRect(x,y,32,32)
      c.fillStyle='#66584668';c.fillRect(x,y,32,1.6);c.fillRect(x,y,1.6,32)
      c.fillStyle='#fffdf63a';c.fillRect(x+1.6,y+1.6,29,1);c.fillRect(x+1.6,y+1.6,1,29)
    }
    grain(c,w,h,rnd,9)
  })
  const clothes=[0xe8efe4,0xedc470,0x40749c,0x8ebfc7,0x293f55,0xceb99c,0xc57458,0xc4d3dc,0x667555]
  // A room facade has a recessed balcony behind a deep tile fascia.
  function balcony(x,y,back,w=4.7){
    const gallery=!rowPlan&&!split&&!back&&y===3.3
    const yaw=back?0:Math.PI
    const z=t=>back?27.4-t:t
    reveal(body,x,y+1.61,z(4.9),w-.015,3.22,6.4)
    reveal(0x938d80,x,y+.04,z(1),w-.018,.1,1.97)
    wall(x,y-.045,z(.885),w-.008,.23,2.01)
    b(0x9b998d,x,y-.168,z(.02),w-.008,.048,.15)
    reveal(cream,x-w/2+.079,y+1.6,z(.97),.158,3.21,1.95)
    reveal(cream,x+w/2-.045,y+1.6,z(.95),.09,3.21,1.90)
    reveal(0xaaa89b,x,y+2.95,z(.85),w-.16,.29,1.65)
    if(gallery){
      b(iron,x,y+1.46,z(1.667),w-.35,2.55,.09)
      for(const a of [-1,0,1])pane(0x4b5a58,x+a*1.414,y+1.48,z(1.609),1.36,2.46,.035)
    }else if(w>=3.9){
      // Tinted windows, assorted curtains and utility door.
      b(iron,x+.32,y+1.48,z(1.665),2.45,1.42,.095)
      const glass=[0x3e565a,0x617d84,0x415057,0x3e555e]
      for(let q=-1;q<=1;q++){
        const color=rnd()>.75?clothes[Math.floor(rnd()*clothes.length)]:glass[Math.floor(rnd()*4)]
        pane(color,x+.32+q*.79,y+1.49,z(1.60),.75,1.31,.044)
      }
      b(0xbec5bd,x+.32,y+1.93,z(1.557),2.37,.036,.046)
      b(0xcac7bc,x+.32,y+.74,z(1.512),2.55,.088,.33)
      b(0x304749,x-1.48,y+1.17,z(1.66),.95,2.31,.16)
      b(0x68918b,x-1.48,y+1.16,z(1.56),.83,2.2,.052)
      pane(0x324a51,x-1.48,y+1.71,z(1.519),.69,.88,.036)
      // AC compressor with cooling fan grill.
      b(0xd7d6cd,x+1.61,y+2.36,z(1.08),.92,.535,.4)
      card(ac,x+1.61,y+2.36,z(.871),.91,.525,yaw)
      b(0x747f7d,x+1.61,y+2.07,z(1.27),.99,.065,.86)
      // Laundry rail, linen and short-sleeved shirts.
      b(0x7f8f8c,x,y+2.51,z(.49),w-.2,.031,.031)
      const n=rnd()<.3?0:1+Math.floor(rnd()*4)
      for(let q=0;q<n;q++){
        const cx=x-1.47+q*.74+rnd()*.18
        const color=clothes[Math.floor(rnd()*clothes.length)]
        const h=.61+.24*rnd()
        b(iron,cx,y+2.411,z(.48),.016,.19,.016)
        b(color,cx,y+2.332-h/2,z(.48),.47,h,.034)
        if(rnd()>.3){
          for(const a of [-1,1])b(color,cx+a*.265,y+2.18,z(.48),.18,.226,.038,0,.36*a)
        }
      }
      if(rnd()>.36){
        b(0xb3b9b8,x+1.47,y+.48,z(.82),.64,.88,.64)
        b(0x455b62,x+1.47,y+.937,z(.82),.58,.036,.54)
      }
    }
    // The street-facing second storey has a continuous railing.
    if(gallery)return
    if(split){
      // Light balcony divisions and a salmon tile band below each opening.
      b(0xd58c70,x,y-.075,z(-.075),w-.008,.38,.14)
      b(0xfff4df,x,y+.16,z(.07),w-.14,.22,.16)
      for(const h of [.39,.62,.85,1.09])b(0xf4f0e6,x,y+h,z(.065),w-.14,.068,.09)
      for(const dx of [-.78,.78])b(0xb9c4bf,x+dx,y+.68,z(.07),.055,.88,.064)
      b(cream,x+w/2-.08,y+1.54,z(-.04),.16,3.17,.2)
      return
    }
    // West dorms have open rails in a white frame, recessed behind the slab edge.
    if(west){
      b(0xeeeae0,x,y-.05,z(-.09),w-.008,.36,.19)
      b(0xaaa498,x,y-.205,z(-.19),w-.008,.05,.04)
      b(0xf1efe7,x+w/2-.08,y+1.55,z(-.06),.18,3.2,.23)
      for(const h of [.25,.49,.72,1.02])b(0x9caaa8,x,y+h,z(.092),w-.14,.066,.075)
      for(const dx of [-1.15,0,1.15])b(0xc3ccc6,x+dx,y+.58,z(.092),.054,.91,.06)
      return
    }
    // East 12–14 have pale balcony fronts with a continuous ochre band.
    if(north){
      b(0xe8bd6c,x,y-.045,z(-.076),w-.008,.31,.108)
      b(0xfff9e7,x,y+.346,z(.077),w-.16,.515,.157)
      for(const h of [.625,.886,1.146])b(0xf3f3e6,x,y+h,z(.067),w-.14,.071,.086)
      b(0xe3e5dc,x,y+.875,z(.067),.068,.54,.086)
      b(0xfff9e7,x+w/2-.079,y+1.56,z(-.021),.165,3.19,.189)
      return
    }
    // Front sill and blue-green metal railings.
    b(0xdd9074,x,y-.087,z(.003),w-.01,.398,.063)
    wall(x,y+.148,z(.124),w-.16,.118,.193)
    for(let k=0;k<5;k++)b(0x65988d,x,y+.314+k*.205,z(.11),w-.16,.068,.081)
    b(green,x,y+.68,z(.11),.05,1.03,.058)
    b(0x909591,x+w/2-.13,y+1.55,z(.03),.099,3.3,.102)
  }
  // A shared atlas for all the door plates. This keeps the number of
  // materials independent of the length of the corridor.
  const tags=[]
  function hallDoor(x,y,num,back){
    const side=back?-1:1
    const z=d=>back?19.3-d:8.1+d
    const yaw=back?Math.PI:0
    i(0x253e3f,x,y+1.211,z(.012),1.27,2.422,.058)
    i(0x3c7377,x,y+1.189,z(.049),1.129,2.347,.028)
    i(0x487f80,x,y+.759,z(.068),1.016,1.342,.021)
    i(0x415456,x,y+1.9,z(.066),.86,.575,.027)
    i(0x95b1ac,x,y+1.9,z(.085),.792,.502,.015)
    for(const k of [-1,0,1])i(0x4c6665,x+.195*k,y+1.9,z(.097),.025,.528,.018)
    i(0xadb5b2,x+.422*side,y+1.012,z(.093),.072,.213,.027)
    i(0xbec3bf,x+.36*side,y+1.061,z(.132),.192,.027,.076)
    i(0x304044,x,y+.04,z(.069),1.25,.08,.088)
    tags.push({x,y:y+2.573,z:z(.027),yaw,num})
    const wx=x+side*1.445
    i(0x424543,wx,y+2.712,z(.015),1.25,.54,.061)
    for(const s of [-1,1])i(0x8c9a95,wx+s*.302,y+2.712,z(.055),.55,.46,.02)
    for(let k=-2;k<3;k++)i(0x404843,wx+.224*k,y+2.712,z(.068),.02,.49,.023)
  }
  function roomRows(floor,limit,first=-limit){
    const y=floor*3.3, equipped=floor===0||floor===4
    for(let n=first;n<=limit;n++){
      const x=n*4.7
      if(floor>0)for(const back of [false,true]){
        if(!shared&&!rowPlan&&!split&&!back&&n===0&&floor===4)continue
        if(floor===2&&back&&n===west?.passage)continue
        const number=split?splitNumber(floor+1,n,back):roomNumber(floor+1,n,back,!!rowPlan)
        recording=new Map()
        shells.set(number,recording)
        balcony(x,y,back)
        const wallZ=back?19.3:8.1
        const side=back?-1:1
        card(panels,x,y+1.6,wallZ+.005*side,4.7,3.2,back?Math.PI:0)
        i(0x786f62,x,y+.047,wallZ+.016*side,4.7,.094,.032)
        hallDoor(x,y,number,back)
        recording=null
      }
      lay(x,y,9.5,4.7,2.8)
      lay(x,y+.002,17.9,4.7,2.8)
      i(0xfffbdf,x,y+3.028,17.9,1.073,.044,.148)
      i(0x60615f,x,y+3.069,17.9,1.18,.062,.166)
      i(0xfffbdf,x,y+3.028,9.5,1.073,.044,.148)
      i(0x60615f,x,y+3.069,9.5,1.18,.062,.166)
      if(equipped)for(const z of [8.84,10.11]){
        i(0x4c524e,x,y+2.956,z,.072,.135,.17)
        i(0x9b968d,x,y+2.844,z,.212,.071,.194)
      }
    }
  }
  // Other plans share the room shells, door atlas and tiled galleries.
  // Their wells, stairs, terraces and bridge openings are built separately.
  if(rowPlan||split){
    const rows=split?splitWings:[{first:-rowPlan.limit,last:rowPlan.limit}]
    for(let floor=0;floor<7;floor++)for(const {first,last} of rows){
      roomRows(floor,last,first)
      if(!floor)continue
      for(const edge of [(first-.5)*4.7+.06,(last+.5)*4.7-.06])for(const z of [4.05,23.35])
        b(cream,edge,floor*3.3+1.58,z,.122,3.25,8.1)
    }
    // Keep each layout's labels on one texture below 2048 pixels per side.
    return finish(group,tags,batches,shells,{exterior,lit,tileMap,panelsByInstance,plateHeight:64})
  }
  // The hall is a shaded open gallery above a long light well. Independent
  // north and south slabs leave the void unroofed except at the bridges.
  const pipeMat=new T.MeshBasicMaterial({vertexColors:true})
  const cylinder=new T.CylinderGeometry(1,1,1,10)
  const shade=[]
  for(let k=0;k<cylinder.attributes.position.count;k++){
    const n=cylinder.attributes.normal
    const luminance=.72-.19*n.getX(k)+.08*n.getZ(k)
    shade.push(luminance,luminance,luminance)
  }
  cylinder.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  const pipe=(c,x,y,z,r,length,alongX=false)=>part(pipeMat,cylinder,c,x,y,z,r,length,r,0,alongX?Math.PI/2:0)
  const fireLabel=material(384,768,(c,w,h)=>{
    c.fillStyle='#a3292b';c.fillRect(0,0,w,h)
    c.fillStyle='#732224';c.fillRect(0,0,13,h);c.fillRect(0,483,w,8)
    label(c,'广东工业大学',192,76,42)
    label(c,'消 防 水 带 箱',192,209,44)
    label(c,'火警电话   119',192,290,32)
    label(c,'爱护消防器材',192,351,24)
    label(c,'保持通道畅通',192,392,24)
    label(c,'灭 火 器 箱',192,568,48)
    label(c,'FIRE  EXTINGUISHER',192,651,21)
    c.fillStyle='#ee994d';c.fillRect(80,699,224,4)
  })
  const shipment=material(384,200,(c,w,h)=>{
    c.fillStyle='#aa7954';c.fillRect(0,0,w,h)
    c.strokeStyle='#5f4932';c.lineWidth=3
    for(let k=0;k<4;k++)c.strokeRect(25+k*49,22,40,40)
    label(c,'↑↑    •    ☂    △',117,40,22,'#533923')
    c.fillStyle='#fff9e4';c.fillRect(232,111,134,71)
    c.fillStyle='#494031'
    for(let k=0;k<36;k++)c.fillRect(238+3.2*k,143,1+rnd()*1.6,33)
    label(c,'GDUT    |    东八',297,126,13,'#42382e')
    c.fillStyle='#875631';c.fillRect(16,172,179,5)
    grain(c,w,h,rnd,22)
  })
  const exitLabel=banner('安全出口   →','EXIT','#126247')
  function safety(y){
    for(const x of [-2.86,-20.3,12.82,30.55]){
      i(0x822124,x,y+1.20,8.197,.71,1.48,.19)
      i(0xb53432,x,y+1.196,8.297,.688,1.44,.017)
      card(fireLabel,x,y+1.196,8.31,.687,1.44)
      for(const h of [.786,1.60])i(0x4d4540,x-.298,y+h,8.327,.04,.088,.027)
      i(0x70685e,x-.702,y+1.025,8.14,.65,1.38,.087)
      i(0xbeb5a5,x-.702,y+1.025,8.19,.592,1.322,.026)
      card(exitLabel,x-.827,y+.264,8.131,.547,.17)
    }
    for(const x of [-5.95,-10.8,-24.95,16.1,26.8]){
      const count=x===-10.8||x===16.1?2:1
      for(let j=0;j<count;j++){
        const dx=x+.053*j, w=.84-.151*j, h=.51-.093*j
        const top=y+.51*j+h
        i(0xb88458,dx,top-h/2,8.415,w,h,.548)
        i(0xd2a679,dx,top,8.415,w+.007,.007,.55)
        i(0xb18762,dx,top+.009,8.415,w,.009,.055)
        i(0x7f5b37,dx,top+.016,8.415,w,.008,.005)
        card(shipment,dx,top-h/2,8.693,w-.011,h-.015)
        card(shipment,dx+w/2+.004,top-h/2,8.415,.542,h-.006,Math.PI/2)
        card(shipment,dx-w/2-.004,top-h/2,8.415,.542,h-.006,-Math.PI/2)
      }
    }
  }
  function railRun(y,l,r,z,sign) {
    const cx=(l+r)/2,span=r-l
    if(y>0){
      i(0xdb997a,cx,y-.148,z,span,.454,.244)
      i(0xf4debf,cx,y+.097,z,span,.077,.271)
      for(const h of [.351,.592,.832,1.073])pipe(0x466d6a,cx,y+h,z,.044,span,true)
    }
    const posts=galleryPosts(l,r)
    for(const [j,x] of posts.entries()){
      // Pillars, lintels, and the thin white drain by the courtyard edge.
      i(0xece2cd,x,y+1.635,z,.363,3.27,.305)
      i(0xd3c5ac,x-.17,y+1.635,z,.029,3.27,.31)
      i(0xbfae94,x,y+.177,z,.379,.071,.32)
      i(0xb3846a,x,y+2.971,z-sign*1.365,.29,.283,2.737)
      if(j%2===0){
        pipe(0xe2e7df,x+.07,y+1.66,z+sign*.252,.072,3.31)
        for(const h of [.21,2.79])pipe(0xacaa9d,x+.07,y+h,z+sign*.252,.09,.071)
      }
      if(y>0&&j+1<posts.length)pipe(0x3c5e5f,(x+posts[j+1])/2,y+.6,z,.036,.997)
    }
  }
  // Both long galleries approach an end stair, but turn opposite ways.
  const stairSigns=[]
  for(const [x,name] of [[WEST.center,'西楼梯'],[EAST.center,'东楼梯']]){
    for(const z of [9.5,17.9]){
      const left=(x<0)===(z<13.7)
      stairSigns.push({x,z,face:-Math.sign(x),map:banner(left?'←  '+name:name+'  →','')})
    }
  }
  for(let floor=0;floor<7;floor++){
    const y=floor*3.3
    roomRows(floor,7)
    if(!shared&&floor===4)safety(y)
    for(const [l,r] of GALLERIES){
      railRun(y,l,r,10.958,1)
      railRun(y,l,r,16.442,-1)
    }
    i(0xc5c5ba,0,y-.117,17.9,70.5,.234,2.8)
    i(0xad816a,0,y+3.115,17.9,70.46,.079,2.84)
    // Crossings are flush with the two galleries. Rails only face a void.
    for(const [l,r] of [[CROSS,MIDDLE.flight],[RETURN,EAST_END]]){
      const cx=(l+r)/2
      b(0xd09678,cx,y-.124,13.7,r-l,.24,5.6)
      for(const z of [12.3,15.1])lay(cx,y+.002,z,r-l,2.8,paving)
      if(y>0&&l===CROSS){
        i(0xf4debf,l+.062,y+.064,13.7,.124,.126,5.6)
        for(const h of [.351,.592,.832,1.073])i(0x466d6a,l+.062,y+h,13.7,.084,.087,5.6)
        for(const z of [10.99,12.38,13.7,15.02,16.41])pipe(0x3c5e5f,l+.062,y+.58,z,.045,1.058)
      }
      i(0xfffbdf,cx,y+3.024,13.7,.18,.044,1.15)
      i(0x60615f,cx,y+3.062,13.7,.2,.044,1.24)
    }
    // Ceiling service runs pass underneath the cross beams.
    for(const z of [8.84,10.11])pipe(0x64787a,0,y+2.927,z,.071,70.46,true)
    i(0xd1b097,0,y+3.121,9.5,70.5,.076,2.797)
    b(body,0,y-.091,9.5,70.5,.162,2.8)
    for(const side of [-1,1]){
      const x=side*35.19
      if(shared||floor!==0)b(cream,x,y+1.58,4.05,.122,3.25,8.1)
      b(cream,x,y+1.58,23.35,.122,3.25,8.1)
    }
    const marker=banner((floor+1)+' F',shared?'东区宿舍':'东区八栋')
    const markerX=-1.65
    i(teal,markerX,y+2.472,9.5,.062,.459,1.01)
    i(0x624c3a,markerX,y+2.892,9.5,.036,.416,.036)
    for(const s of [-1,1])card(marker,markerX+.034*s,y+2.47,9.5,1,.442,s*Math.PI/2)
    for(const {x,z,face,map} of stairSigns){
      i(teal,x,y+2.49,z,.065,.446,1.41)
      for(const s of [-1,1])i(iron,x,y+2.894,z+s*.53,.025,.406,.025)
      card(map,x+.035*face,y+2.49,z,1.4,.44,face*Math.PI/2)
    }
  }
  // Level, tiled circulation through the two light wells at ground level.
  // The recessed drain covers stay flush, with no rails or raised planters.
  for(const [l,r] of GALLERIES){
    const cx=(l+r)/2,span=r-l
    b(0xb1afa0,cx,-.08,13.7,span,.14,5.6)
    const count=Math.round(span/4.7)
    for(let j=0;j<count;j++)for(const z of [12.3,15.1])
      lay(l+(j+.5)*span/count,.002,z,span/count,2.8,paving)
    for(const z of [11.52,15.88]){
      i(0x525f5c,cx,.003,z,span,.004,.127)
      for(const dz of [-.048,-.017,.017,.048])i(0x9baba5,cx,.006,z+dz,span,.003,.013)
    }
  }

  // The canteen frontage is fenced. The opposite bicycle bays open
  // directly onto the tree-lined walk to East 7, without a curb.
  if(!shared){
    dormFence(b,0,.08,2*EAST_END)
    b(cream,-35.19,1.58,4.05,.122,3.25,8.1)
  }
  b(0xc57b58,0,3.021,-.149,70.5,.342,.335)
  b(0x9ba599,0,3.355,-.137,70.5,.336,.321)
  for(const h of [3.663,3.906,4.15,4.396])pipe(0x5d7573,0,h,-.178,.042,70.48,true)
  for(let k=0;k<=30;k++)pipe(0x4a6664,-35.18+k*70.36/30,3.974,-.174,.035,.877)
  const wayOut=banner('东侧出口  →',shared?'东侧连廊':'一饭  /  东侧连廊')
  const exitX=shared?4.7:0
  i(teal,exitX,2.54,8.21,2.148,.65,.081)
  card(wayOut,exitX,2.54,8.257,2.139,.64)
  // Tile coping, roof drains and rooftop utility cabinets.
  for(const center of [5.45,21.95]){
    b(0xa5a495,0,23.058,center,70.86,.156,11.02)
    b(stone,0,23.254,center,71.22,.25,11.36)
    b(0x939586,0,23.416,center,70.51,.11,10.96)
    for(const side of [-1,1]){
      b(stone,0,23.765,center+side*5.387,70.5,.612,.161)
      const x=side*28.4
      b(body,x,24.085,center,4.12,1.23,4.22)
      b(cream,x,24.796,center,4.57,.183,4.65)
      for(let j=-3;j<=3;j++)b(0x7a837e,x+j*.444,24.18,center-2.15,.29,.65,.065)
    }
  }
  b(stone,33.5,23.26,13.7,3.5,.246,5.41)
  b(stone,MIDDLE.center,23.26,MIDDLE.mid,MIDDLE.flight-CROSS,.246,5.41)
  return finish(group,tags,batches,shells,{exterior,lit,tileMap,panelsByInstance})
}

function finish(group,tags,batches,shells,{exterior,lit,tileMap,panelsByInstance,plateHeight=128}){
  // One texture atlas for all door numbers.
  const rows=Math.ceil(tags.length/8)
  const map=sharedPaint(['dorm-doors',...tags.map(t=>t.num)],16*plateHeight,plateHeight*rows,(c,w,h)=>{
    c.fillStyle='#236367';c.fillRect(0,0,w,h)
    if(plateHeight!==128)c.scale(plateHeight/128,plateHeight/128)
    tags.forEach(({num},n)=>{
      const x=n%8*256,y=Math.floor(n/8)*128
      c.strokeStyle='#deedef';c.lineWidth=3;c.strokeRect(x+7,y+7,242,114)
      label(c,String(num),x+128,y+68,94)
    })
  })
  const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[]
  tags.forEach(({x,y,z,yaw},n)=>{
    const u=n%8/8,v=1-Math.floor(n/8)/rows
    for(let k=0;k<4;k++){
      const dx=(k%2-.5),dy=.5-(k>>1)
      pos.push(x+Math.cos(yaw)*dx*.558,y+dy*.255,z)
      uv.push(u+(dx+.5)*.125,v-(.5-dy)/rows)
    }
    const j=n*4
    idx.push(j,j+2,j+1,j+1,j+2,j+3)
  })
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx);geo.computeVertexNormals()
  const signs=new T.Mesh(geo,new T.MeshBasicMaterial({map}))
  signs.name='东八 · 楼层门牌';group.add(signs)
  for(const [mat,batch] of batches){
    const mesh=batch.mesh()
    if(mat===exterior)mesh.geometry.setAttribute('dormPanel',new T.InstancedBufferAttribute(new Uint8Array(panelsByInstance),1))
    batch.slot=group.children.length
    mesh.name=mat===exterior?'东八 · 宿舍立面':mat===lit?'东八 · 走廊':mat===tileMap?'东八 · 瓷砖':'东八 · 细节'
    mesh.castShadow=mesh.receiveShadow=mat.isMeshLambertMaterial===true
    group.add(mesh)
  }
  // Cloned buildings share the range table, never their instance buffers.
  // Keep the saved matrices local to each building and release the batches.
  for(const [number,parts] of shells){
    shells.set(number,Array.from(parts,([{slot},{start,count}])=>({slot,start:start*16,size:count*16})))
  }
  return target=>{
    let saved=[]
    return number=>{
      for(const {attr,start,data} of saved){
        attr.array.set(data,start)
        attr.addUpdateRange(start,data.length)
        attr.needsUpdate=true
      }
      saved=[]
      if(number===null)return
      for(const {slot,start,size} of shells.get(number)){
        const attr=target.children[slot].instanceMatrix
        saved.push({attr,start,data:attr.array.slice(start,start+size)})
        attr.array.fill(0,start,start+size)
        attr.addUpdateRange(start,size)
        attr.needsUpdate=true
      }
    }
  }
}
