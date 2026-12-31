import {cutWall} from './libraryBalconies.js'
import {rise,flight,levels,upperPlan,stairWidth,stairEnd,halfLanding,firstOffset,wellZ} from './libraryLevels.js'
import * as THREE from 'three'

// Ground floor of the library. Coordinates are in metres, with the entrance
// at (0,6,0). Columns, stairs and desk bays share the same local grid.
export function atriumLayout(campus=false) {
  const colliders = []
  const spots = [
    { label:'图书馆中庭', x:0, z:-6.4, yaw:0, pitch:0.07 },
    { label:'采光天井', x:0, z:-24, yaw:0, pitch:1.18 },
    { label:'自习区', x:2.6, z:-21.5, yaw:-0.72, pitch:-0.15 },
    { label:'书架区', x:23.9, z:-21.1, yaw:-0.48, pitch:-0.08 }
  ]
  // Keep the walkable plan available before any texture or mesh is loaded.
  const columns=[],desks=[],shelves=[],cabinets=[]
  const block=(x,z,w,d)=>colliders.push([x-w/2,x+w/2,z-d/2,z+d/2])
  if(!campus){
    block(0,-63.9,75,.28)
    for(const s of [-1,1])block(s*37.4,-32,.24,64)
  }
  function table(x,z,lit=false){
    desks.push([x,z,lit])
    block(x,z,4.4,2.64)
  }
  block(0,-62.49,14.12,1.24)
  for(const s of [-1,1]){
    for(const z of [-6,-13.4,-21,-29,-37,-44.6,-53,-61])for(const col of [11.6,22.4,35.8]){
      // Keep the north reading-room doors and the side lobbies clear.
      if(campus&&(z===-61&&(col===35.8||s*col===11.6||s*col===-22.4)||
        col===35.8&&(z===-6||z===-37||s>0&&z===-21)))continue
      block(s*col,z,1,1)
      columns.push([s*col,z])
    }
    block(s*3.35,flight(0,s).z,4.3,stairWidth+.03)
    for(const z of [-22.5,-26.75,-31,-35.25]){
      table(s*5.6,z,true)
      // Allow a person past the inner column even in the narrower campus shell.
      for(const col of campus?[15.23,19.68]:[14.9,19.55])table(s*col,z)
    }
    for(const z of [-50,-55,-60])for(const x of [4,14.9,19.55,27.5])table(s*x,z)
    for(const z of [-6,-10,-14])for(const x of [26,31])table(s*x,z)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      if(campus&&i===3&&(j===1||j===2))continue
      const x=s*(25.5+2.86*i),z=-22.4-j*6.6
      shelves.push([x,z,i])
      block(x,z,.66,5.8)
    }
    block(s*17.8,-12.71,10.82,.25)
    block(s*17.8,-9.94,8.12,.98)
    for(const x of [15,20,25,30,35]){
      if(campus&&[-20,15].includes(s*x))continue
      cabinets.push(s*x)
      block(s*x,-63.42,4.86,.57)
    }
    for(let k=0;k<5;k++)block(s*(1.72+k*1.25),-47.2,1.17,1.26)
  }
  const upper=levels.map((_,i)=>i?upperPlan(i,columns):null)
  return {colliders,spots,columns,desks,shelves,cabinets,campus,upper}
}

export function buildAtrium(group,layout=atriumLayout()) {
  const {colliders,spots,columns,desks,shelves,cabinets,campus}=layout
  let seed = 345
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const canvas = (w,h) => {
    const c = document.createElement('canvas')
    c.width=w
    c.height=h
    return c.getContext('2d')
  }
  const mapFor = ctx => {
    const map = new THREE.CanvasTexture(ctx.canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    return map
  }
  // Bake broad daylight, pools of lamp light and contact shading onto the
  // floor. This keeps the six levels independent of the outdoor shadow map.
  const floor = canvas(2400,2048)
  floor.scale(32,32)
  floor.translate(37.5,64)
  const ink = (x,z,w,d,color) => {
    floor.fillStyle=color
    floor.fillRect(x-w/2,z-d/2,w,d)
  }
  const wash = (x,z,w,d,color) => {
    floor.save()
    floor.translate(x,z)
    floor.scale(w,d)
    const g=floor.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color)
    g.addColorStop(1,'transparent')
    floor.fillStyle=g
    floor.fillRect(-1,-1,2,2)
    floor.restore()
  }
  const gray=['#9e9fa1','#c7c5bf','#b7b6b3','#b9b8b4','#a6a7a6','#848987']
  ink(0,-32,75,64,'#818381')
  for(let i=0;i<64;i++) for(let j=0;j<50;j++){
    const x=1.5*j-36.75,z=-i-.5
    const c = gray[(Math.abs(x)>24?1:i%6)]
    ink(x,z,1.485,.99,c)
    ink(x,z,1.485,.99,'rgba(30,22,24,'+random()*.08+')')
  }
  // Glass inset between the desk rows, ending just before each first flight.
  const gridDepth=2*(firstOffset-stairWidth/2-.34)
  ink(0,wellZ,6.4,gridDepth+.4,'#e4e3da')
  ink(0,wellZ,6.12,gridDepth+.12,'#bfc5bd')
  for(let i=0;i<6;i++) for(let j=0;j<15;j++){
    const x=i-2.5,z=wellZ+(j-7)*gridDepth/15
    ink(x,z,.945,gridDepth/15-.06,random()>.5?'#718c89':'#708786')
    ink(x,z,.89,gridDepth/15-.12,'#a2b8b650')
  }
  wash(0,-29,26,27,'#f4fffc68')
  wash(0,0,31,14,'#f8ffffb0')
  for(const s of [-1,1]) {
    wash(s*36,-31,12,55,'#27242140')
    for(let i=1;i<=7;i++) wash(s*16,-i*8,4,6,'#ffe9c73a')
  }
  // Directional shading is stored in local face colours for stable interior
  // exposure even if the outdoor sun or time of day is changed.
  function bevelColors(geometry) {
    const n = geometry.attributes.normal, rgb = []
    for(let i=0;i<n.count;i++){
      const light = .73 + .27*n.getY(i) + .08*n.getZ(i) - .1*n.getX(i)
      rgb.push(light,light,light)
    }
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
    return geometry
  }
  const solid = bevelColors(new THREE.BoxGeometry())
  const plane = new THREE.PlaneGeometry()
  let batches = new Map(),offset=0
  const stone = new THREE.MeshBasicMaterial({vertexColors:true})
  const round = stone.clone()
  const cylinder = bevelColors(new THREE.CylinderGeometry(.5,.5,1,12))
  const tube = (...args) => part(round,...args)
  const mat = (ctx) => new THREE.MeshBasicMaterial({map:mapFor(ctx)})
  const tool = new THREE.Object3D()
  function part(material,color,x,y,z,w,h,d,rz=0,ry=0,rx=0){
    if(!batches.has(material)) batches.set(material,[])
    tool.position.set(x,y+offset,z)
    tool.rotation.set(rx,ry,rz)
    tool.scale.set(w,h,d||1)
    tool.updateMatrix()
    batches.get(material).push([tool.matrix.clone(),color])
  }
  const box = (...args) => part(stone,...args)
  const card = (material,x,y,z,w,h,angle=0) => part(material,0xffffff,x,y,z,w,h,0,0,angle)
  const wall=0xf5f4ea, shade=0xbfbeb7, trim=0x555253, black=0x24232a, white=0xffffff
  const pairs=[-1,1], base=6, height=rise, top=37.8
  // Outer walls and six ring corridors. The 22 x 30 m light well stays open.
  // The campus facade provides its own ground-floor walls with open bays.
  const low=campus?11.3:6
  const exits=layout.exits??[]
  for(const axis of ['x','z'])for(const sign of pairs){
    if(!campus&&axis==='z'&&sign>0)continue
    const holes=exits.filter(e=>e.axis===axis&&e.sign===sign).map(e=>{
      const y=base+e.level*rise
      return [e.centre-e.half,e.centre+e.half,y,y+3.08]
    })
    if(axis==='x')cutWall(-64,0,low,top,holes,(z,y,d,h)=>box(wall,sign*37.41,y,z,.16,h,d))
    else cutWall(-37.5,37.5,low,top,holes,(x,y,w,h)=>box(shade,x,y,sign<0?-63.91:-.09,w,h,.16))
  }
  for(const [l,r,b,t] of colliders)wash((l+r)/2,(b+t)/2,(r-l)*.9+.5,(t-b)*.9+.5,'#191722b3')
  const sky = canvas(64,256)
  const grad = sky.createLinearGradient(0,0,0,256)
  grad.addColorStop(0,'#bdddf2')
  grad.addColorStop(.55,'#f7fdff')
  grad.addColorStop(1,'#dfedfa')
  sky.fillStyle=grad
  sky.fillRect(0,0,64,256)
  const light=mat(sky)
  light.side=THREE.DoubleSide
  part(light,white,0,top-.07,-29,22,30,0,0,0,-Math.PI/2)
  for(let i=-5;i<=5;i++){
    box(white,i*2.2,top-.48,-29,.38,.96,30)
    box(trim,i*2.2+.2,top-.17,-29,.04,.08,30)
  }
  for(let i=-6;i<=6;i++){
    box(white,0,top-.46,-29+i*2.5,22,.91,.35)
    box(trim,0,top-.17,-29+i*2.5+.2,22,.08,.04)
  }
  for (let i=1; i<=6; i++) {
    const y = base+i*height
    const slab = i===6 ? 0xe6e2d8 : 0xcac6bf
    box(slab,0,y-.39,-7,75,.78,14)
    box(slab,0,y-.39,-54,75,.78,20)
    for(const s of pairs){
      box(slab,s*24.25,y-.39,-29,26.5,.78,30)
      const z=-29+s*15
      // Raised fascias, bronze rails, supports and a recessed light trough.
      box(wall,s*11,y-.66,-29,.38,1.33,30.2)
      const fascia=i===1?.76:1.31
      box(wall,0,y-fascia/2,z,22,fascia,.38)
      box(white,s*11,y-.22,-29,.48,.46,30.4)
      box(white,0,y-.22,z,22,.46,.48)
      box(0xfffbdf,s*11.72,y-.8,-29,.11,.06,31.45)
      box(0xfffbdf,0,y-.8,z+s*.72,23.45,.06,.11)
      for(let j=0;j<5;j++) {
        const x = s*(14.7+j*4.68)
        box(trim,x,y-.791,-32,.21,.025,62)
        for(let k=0;k<10;k++) box(white,x,y-.811,-3.8-k*6.25,.18,.03,4.72)
      }
    }
    if(i<levels.length){
      // The same pad edges define the void and the openings in the handrail.
      const {landings,rails}=layout.upper[i]
      for(const {x,z,w,d} of landings){
        box(wall,x,y-.37,z,w,.74,d)
        box(white,x,y-.23,z+Math.sign(wellZ-z)*d/2,w,.46,.1)
      }
      for(const [x,z,u,v] of rails){
        const dx=u-x,dz=v-z,n=Math.ceil(Math.hypot(dx,dz)/2.4)
        for(const lift of [.19,.48,.77,1.07])
          box(black,(x+u)/2,y+lift,(z+v)/2,Math.abs(dx)+.07,.075,Math.abs(dz)+.07)
        for(let j=0;j<=n;j++)box(black,x+dx*j/n,y+.53,z+dz*j/n,.072,1.08,.072)
      }
    }
    for(const z of [-7,-54]){
      for(let j=-5;j<=5;j++) {
        box(0xe9e8dd,j*2,y-.82,z,.25,.08,z===-7?12:17)
        box(white,j*2+.22,y-.827,z,.11,.05,z===-7?10:15)
      }
    }
  }
  for(const [x,z] of columns){
    box(Math.abs(x)===11.6?0xc4c1bb:0xe2dfd5,x,21.5,z,1,31,1)
    for(const h of [.15,.42,.65,1.25,2.32,3.38]){
      box(0x8a8d89,x,base+h,z,1.014,h<1?.055:.016,1.014)
    }
    box(trim,x,base+.055,z,1.02,.11,1.02)
  }
  if(!campus)for(const s of pairs){
    for(const h of [.1,.4,.75,1,2.48,3.54])box(0x888b88,s*37.3,base+h,-32,.06,h<1.2?.1:.03,64)
  }

  // Each flight rests on two stringers, with a level landing between runs.
  // The void under the upper half remains walkable at eye level.
  function stairs(z,dir,y) {
    const half=halfLanding, run=stairEnd-half, rise=height/2, width=stairWidth, count=16
    const rail = 0x1d1d24, deck = 0xd6d0c5
    box(black,0,y+rise-.29,z,half*2,.52,width)
    box(deck,0,y+rise-.047,z,half*2+.04,.094,width+.018)
    for(const s of pairs){
      const angle=Math.atan2(rise,run)*dir
      const cx=(half+run*.5)*s*dir, cy=y+rise*(1+s*.5)
      for(const edge of pairs) {
        const rz=z+edge*(width/2-.1)
        box(black,cx,cy-.2,rz,Math.hypot(run,rise)+.25,.49,.17,angle)
        for (const lift of [.38,.68,1]) {
          box(rail,cx,cy+lift,rz,Math.hypot(run,rise)+.03,.053,.064,angle)
          if(s===1) box(rail,0,y+rise+lift,rz,half*2,.053,.064)
        }
        for(let k=0;k<=4;k++){
          box(rail,cx+dir*(k/4-.5)*run,cy+(k/4-.5)*rise+.48,rz,.047,1.08,.053)
        }
      }
      for(let j=0;j<count;j++){
        const k=(j+.5)/count-.5
        const x=cx+dir*k*run, h=cy+rise*k
        box(deck,x,h-.02,z,run/count+.024,.10,width)
        box(trim,x-dir*.09,h+.033,z,.027,.008,width-.1)
      }
    }
  }
  for(const s of pairs){
    wash(0,flight(0,s).z,10,2.5,'#25232960')
    for(let i=0;i<levels.length-1;i++){
      const {dir,z}=flight(i,s),y=base+i*height
      stairs(z,dir,y)
    }
  }

  // Rows of open oak reading tables with desk lamps and outlet plates.
  const oak=canvas(1024,384)
  const og=oak.createLinearGradient(0,0,0,384)
  og.addColorStop(0,'#b37342')
  og.addColorStop(.35,'#eeb572')
  og.addColorStop(.5,'#b57943')
  og.addColorStop(.65,'#eeb572')
  og.addColorStop(1,'#b37342')
  oak.fillStyle=og
  oak.fillRect(0,0,1024,384)
  for(let i=0;i<2700;i++) {
    oak.fillStyle=random()<.4?'#5e3d180e':'#ffe9bb13'
    oak.fillRect(random()*1300-320,random()*384,40+random()*280,.25+random()*.9)
  }
  const oakMap=mat(oak)
  const lamp=canvas(8,256)
  const lg=lamp.createLinearGradient(0,0,0,256)
  lg.addColorStop(0,'#fff8ee')
  lg.addColorStop(.35,'#f7e7d3')
  lg.addColorStop(1,'#b89886')
  lamp.fillStyle=lg
  lamp.fillRect(0,0,8,256)
  const lightMap=mat(lamp)
  lightMap.side=THREE.DoubleSide
  const notes = canvas(1024,704)
  notes.scale(2,2)
  notes.fillStyle='#fff8ea'
  notes.fillRect(0,0,512,352)
  for(let page=0;page<2;page++){
    const offset=page*256
    notes.fillStyle='#635444'
    notes.font='bold 16px "Kaiti SC", serif'
    notes.fillText(page?'03   空间与光影':'02   校园建筑',offset+17,35)
    notes.fillStyle='#556761'
    notes.fillRect(offset+17,45,220,1)
    notes.font='10px "Songti SC", serif'
    const copy=page?[
      '沿着大厅的楼梯拾级而上，从不同高度',
      '观察中庭。阳光穿过方格天窗，在回廊的',
      '墙上留下长短不一的影子。透过扶手，',
      '还能看见楼下低头读书的同学。'
    ]:[
      '图书馆朝向广场，三组台阶通往门厅。',
      '深色的玻璃映出天空的颜色，几何形的',
      '开口为立面带来变化。阳台的橙、绿与',
      '蓝色构成独特的视觉节奏。'
    ]
    copy.forEach((line,i)=>notes.fillText(line,offset+17,65+i*16))
    notes.fillStyle=page?'#e9dccc':'#dde4df'
    notes.fillRect(offset+17,137,220,143)
    if(page){
      // Section through the five stair landings.
      notes.strokeStyle='#47575f'
      notes.lineWidth=2
      for(let i=0;i<=5;i++){
        const y=260-i*20
        notes.beginPath()
        notes.moveTo(offset+40,y)
        notes.lineTo(offset+70,y)
        if(i<5) {
          notes.lineTo(offset+115,y-10)
          notes.lineTo(offset+139,y-10)
          notes.lineTo(offset+184,y-20)
        }
        notes.moveTo(offset+184,y)
        notes.lineTo(offset+214,y)
        notes.stroke()
      }
      notes.fillStyle='#af7750'
      notes.fillRect(offset+40,152,174,4)
    } else {
      notes.fillStyle='#4e635f'
      notes.fillRect(34,160,184,76)
      for(let i=0;i<16;i++) {
        notes.fillStyle='#9ab1ae'
        notes.fillRect(34+i*12,160,1,76)
        if(i%2===0) notes.fillRect(34+i*12,236,3,23)
      }
      for(let i=0;i<8;i++) notes.fillRect(34,160+i*10,184,1)
      for(let i=0;i<5;i++){
        notes.fillStyle=['#cda275','#8bc3d0','#d3aa7f','#59946e','#deab72'][i]
        notes.fillRect(47+i*34,i%2?184:214,23,7)
      }
      notes.fillStyle='#818d8a'
      notes.fillRect(27,259,200,3)
    }
    notes.fillStyle='#55534b'
    notes.fillText(page?'图 3     中庭剖面示意':'图 2     主立面示意',offset+17,298)
    notes.fillText(page?'13':'12',offset+118,330)
  }
  notes.fillStyle='#cbbca6'
  notes.fillRect(252,0,8,352)
  const notesMap=mat(notes)
  function desk(x,z,fancy,computer=false){
    const wood=fancy?0xbf814a:0x694132
    const leg=fancy?0xc99158:0x46302c
    const chair=fancy?0xd6a165:0x684136
    box(wood,x,6.71,z,4.4,.08,1.4)
    if(fancy) {
      part(oakMap,white,x,6.753,z,4.4,1.4,0,0,0,-Math.PI/2)
      part(lightMap,white,x,7.18,z,4.32,.45,0)
      box(black,x,7.405,z,4.4,.06,.084)
      box(black,x,6.95,z,4.4,.055,.057)
      box(0xfff9ce,x,7.37,z,4.33,.027,.126)
      for(const dx of [-2.15,0,2.15]) box(black,x+dx,7.06,z,.046,.72,.052)
    }
    for(const s of pairs) {
      box(leg,x+2.14*s,6.34,z,.093,.68,1.36)
      box(0x454141,x+2.14*s,6.03,z,.099,.06,1.37)
      for (let i=0;i<4;i++){
        const cx=x+(i-1.5)*1.0667
        const cz=z+s*(.93+random()*.14)
        if(!offset)wash(cx,cz,.54,.46,'#1614159b')
        box(chair,cx,6.43,cz,.46,.055,.45)
        box(chair,cx,6.77,cz+s*.21,.47,fancy?.088:.17,.055,0,0,-s*.08)
        for (const k of pairs){
          box(leg,cx+k*.18,6.22,cz-s*.175,.034,.44,.042,0,0,-s*.1)
          box(leg,cx+k*.18,6.39,cz+s*.178,.036,.76,.036,0,0,s*.072)
        }
        if(fancy){
          box(0x443932,cx,6.762,z+s*.145,.15,.014,.066)
          box(0x9c9487,cx,6.771,z+s*.145,.122,.008,.034)
        }
        if(computer){
          box(0xa13332,cx,6.475,cz,.46,.055,.43)
          box(0x942d2b,cx,6.7,cz+s*.21,.41,.27,.07)
          box(black,cx,6.78,z+s*.18,.32,.042,.2)
          box(trim,cx,6.91,z+s*.18,.065,.25,.05)
          box(0x181d21,cx,7.16,z+s*.18,.61,.37,.06)
          box(0x324855,cx,7.17,z+s*.212,.57,.315,.005)
          box(0x98ced4,cx+.24,7,z+s*.213,.03,.008,.005)
          box(black,cx,6.768,z+s*.49,.41,.028,.15)
          box(black,cx+s*.32,6.776,z+s*.49,.065,.04,.09)
          continue
        }
        const focus=x===5.6&&z===-22.5&&i===0&&s===1
        if(focus||(x!==5.6||z!==-22.5||i!==0)&&random()<.078){
          const paperZ=z+s*.399
          box(0x294052,cx,6.778,paperZ,.43,.033,.305)
          part(notesMap,white,cx,6.796,paperZ,.422,.296,0,s>0?0:Math.PI,0,-Math.PI/2)
          box(0x4a4639,cx+.29,6.766,paperZ,.012,.012,.16,0,.36)
        }
        if((focus||random()<.05)&&fancy) {
          tube(0x789c99,cx-.35,6.865,z+s*.29,.085,.22,.085)
          tube(0xcbd9d0,cx-.35,6.97,z+s*.29,.087,.011,.087)
          tube(0x263840,cx-.35,6.99,z+s*.29,.086,.028,.086)
          tube(0x4e5f62,cx-.35,7.007,z+s*.29,.076,.007,.076)
        }
      }
    }
  }
  for(const [x,z,lit] of desks)desk(x,z,lit)

  // Draw spines and call-number labels into a shared shelf atlas instead of
  // creating tens of thousands of sub-centimetre boxes.
  const bookColors=['#ded5b9','#eedec9','#d1c19f','#cfc7ad','#b8854b','#8d3435','#255970','#393c53','#375f6c','#525234','#499078','#937044','#f0e9d2']
  function books(){
    const c=canvas(1536,1024)
    c.fillStyle='#2b221e'
    c.fillRect(0,0,1536,1024)
    for(let i=0;i<6;i++){
      const y=1024-i*1024/6
      for(let x=0;x<1536;){
        const w=9+random()*17, h=112+random()*41
        c.fillStyle=bookColors[Math.floor(random()*bookColors.length)]
        c.fillRect(x,y-h,w-1,h)
        c.fillStyle='#08080b42'
        c.fillRect(x,y-h,w*.21,h)
        c.fillStyle='#fffee555'
        c.fillRect(x+w-3,y-h,2,h)
        c.fillStyle=random()>.65?'#e9d897':'#393534'
        const letters=Math.floor(random()*6)+3
        for(let j=0;j<letters;j++) c.fillRect(x+w*.29,y-h+6+j*9,w*.45,6)
        c.fillStyle='#eee7d4'
        c.fillRect(x+1,y-29,w-3,18)
        c.fillStyle='#686159'
        for(let j=0;j<3;j++) c.fillRect(x+w*.21,y-26+j*5,w*.58,2)
        x+=w+(random()<.037?18:0)
      }
      const cover=c.createLinearGradient(0,y-171,0,y)
      cover.addColorStop(0,'#100c09c9')
      cover.addColorStop(.55,'#30170306')
      cover.addColorStop(1,'#0d07093a')
      c.fillStyle=cover
      c.fillRect(0,y-171,1536,171)
    }
    return mat(c)
  }
  const stacks=[books(),books(),books()]
  function label(normal,en,bg='#3f4448',color='#fff9e9'){
    const c=canvas(768,160)
    c.fillStyle=bg
    c.fillRect(0,0,768,160)
    c.fillStyle=color
    c.textAlign='center'
    c.font='bold 68px "PingFang SC", sans-serif'
    c.fillText(normal,384,84)
    c.font='500 27px sans-serif'
    c.fillText(en,384,132)
    return mat(c)
  }
  const labels=[label('人文社科','HUMANITIES'),label('工业技术','ENGINEERING'),label('自然科学','SCIENCES')]
  function stack(x,z,i){
    box(0x45332b,x,7.06,z,.43,2.12,5.8)
    box(0x3b2a26,x,6.07,z,.64,.14,5.8)
    for(const s of pairs){
      for(const k of pairs) card(stacks[Math.floor(random()*3)],x+s*.267,7.12,z+k*1.45,2.88,2,s*Math.PI/2)
      box(0x603b31,x,7.12,z+s*2.895,.675,2.24,.07)
      card(labels[i%3],x,7.725,z+s*2.937,.59,.127,s>0?0:Math.PI)
    }
    for(let k=-2;k<=2;k++) box(0x776757,x,7.12,z+k*.967,.603,2.03,.043)
    for(let k=0;k<=6;k++) box(k===6?0x61392b:0xc6bda2,x,6.12+k/3,z,.625,k===6?.069:.032,5.77)
  }
  for(const row of shelves)stack(...row)
  const quiet=label('请 保 持 安 静','QUIET PLEASE','#26636f')
  const service=label('综 合 服 务 台','INFORMATION','#a67143')
  for(const s of pairs){
    for(const z of [-13.4,-44.6]) card(quiet,s*11.6,7.68,z+.51,.87,.18)
    // Entrance gallery, warm timber slats and stone service counter.
    const x=s*17.8
    box(0x986039,x,8.22,-12.71,10.82,4.44,.25)
    for(let i=0;i<61;i++) box(0xd49f6b,x-5.16+i*.172,8.22,-12.52,.098,4.44,.15)
    box(0xfff2cd,x,10.16,-12.39,10.53,.06,.12)
    card(service,x,8.625,-12.39,4.9,1.02)
    box(0xad7f54,x,6.47,-9.94,8,.94,.87)
    box(wall,x,6.967,-9.94,8.12,.085,.98)
    box(0xffe4ac,x,6.9,-9.49,7.97,.036,.035)
    box(0x483d3b,x,6.065,-9.94,8.04,.13,.89)
    for (let i=-1;i<=1;i++) {
      box(black,x+i*2,7.253,-10,.58,.331,.04)
      box(black,x+i*2,7.091,-10,.085,.16,.085)
    }
  }

  // Deep-set wall cabinets, a reading alcove and warm recessed lighting
  // end the long sightline through both flights of stairs.
  box(0x765037,0,8.21,-63.49,campus?15.8:25,4.42,.3)
  box(0xf1e5c9,0,8.54,-63.22,14.4,2.53,.24)
  box(0xfff5ce,0,9.88,-63.19,14.7,.1,.35)
  card(label('广 东 工 业 大 学 图 书 馆','GDUT LIBRARY','#f1e5c9','#674b3e'),0,8.55,-63.08,8.7,1.81)
  box(0x9b5a39,0,6.43,-62.49,14,.86,1.18)
  box(wall,0,6.92,-62.49,14.12,.12,1.24)
  for(const x of cabinets){
    box(0x775845,x,8,-63.42,4.86,4,.57)
    card(stacks[Math.abs(x)%3],x,7.21,-63.112,4.68,2.25)
    box(0xf7e8c9,x,8.41,-63.11,4.71,.085,.17)
  }
  for(const side of pairs) {
    for (let k=0;k<5;k++){
      const x=side*(1.72+k*1.25)
      box(0x975c47,x,6.43,-47.2,1.17,.85,1.26)
      box(0xaf604b,x,6.86,-47.74,1.17,.65,.33)
      box(0xf0a178,x,6.69,-47.15,1.18,.21,.89)
    }
  }
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(75,64),mat(floor))
  // Approximate the polished floor's reflections analytically. Project the
  // light strips, glazing and stair silhouettes from the reflected eye ray.
  // No extra scene render, render target or screen-space history is needed.
  function surface(material,fragment) {
    const isStone=material===stone
    material.customProgramCacheKey=()=>isStone?'library-stone':'library-granite'
    material.onBeforeCompile=shader=>{
      if(!isStone){
        shader.uniforms.localEye={value:eye}
        shader.fragmentShader='uniform vec3 localEye;\n'+shader.fragmentShader
      }
      const vary='varying vec3 roomPos; varying vec3 localN;\n'
      shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        roomPos=(${isStone?'instanceMatrix*':''}vec4(position,1.)).xyz;
        localN=normal;
      `)
      shader.fragmentShader=vary+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        ${fragment}
      `)
    }
  }
  surface(stone,`
    vec3 p=roomPos;
    float sun=(1.-smoothstep(8.,20.,abs(p.x)))*(1.-smoothstep(11.,24.,abs(p.z+29.)));
    float lift=mod(p.y-6.,5.3);
    float shade=smoothstep(3.3,4.55,lift);
    float floorShade=1.-smoothstep(.0,.45,lift);
    float ambient=.79+.36*sun+.07*sin(p.x*1.9+p.z*.15)+.09*cos(p.z*1.4);
    ambient-=.36*shade+.22*floorShade;
    float whiteLight=step(.8,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
    if(localN.y<-.98&&abs(mod(p.x,2.)-.22)<.065&&abs(lift-4.445)<.025&&abs(p.x)<11.) {
      diffuseColor.rgb=vec3(2.8,2.8,2.6);
    }
    float down=step(.95,-localN.y);
    vec3 grad=vec3(1.,.98,.959)+vec3(.0,.023,.052)*sun;
    diffuseColor.rgb*=mix(ambient*grad,vec3(1.),whiteLight*.55);
    if(localN.y>.99 && p.y>11.2 && abs(lift-2.65)>2.648){
      vec2 tile=p.xz/vec2(1.5,1.);
      vec2 edge=abs(fract(tile+.5)-.5);
      vec2 grout=1.-smoothstep(vec2(.001),.01+fwidth(tile),edge);
      diffuseColor.rgb*=1.23-.22*max(grout.x,grout.y)-.1*step(5.,mod(floor(p.z),6.));
    }
    // Acoustic ceiling tile seams and narrow fluorescent strips.
    if(down>.5 && abs(lift-4.52)<.05 && abs(p.x)>11.5) {
      vec2 coord=p.xz*vec2(1.68,.84);
      vec2 fw=max(fwidth(coord),vec2(.001));
      vec2 edge=abs(fract(coord)-.5);
      vec2 line=1.-smoothstep(vec2(.004)-fw*.5,vec2(.004)+fw*.5,edge);
      diffuseColor.rgb*=.90-.21*max(line.x,line.y);
      float led=abs(fract((abs(p.x)-14.7)/4.68+.5)-.5);
      diffuseColor.rgb+=.11*exp(-led*11.) + .76*(1.-smoothstep(.018,.025,led))*step(.105,abs(fract((p.z+3.8)/6.25)-.5));
    }
  `)
  // Use the same coordinates as the furniture, even when the whole
  // building is translated and scaled inside the campus.
  const eye=new THREE.Vector3()
  deck.onBeforeRender=(_,scene,camera)=>group.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
  surface(deck.material,`
    vec2 pos=vec2(roomPos.x,-roomPos.y-32.);
    vec3 v=normalize(vec3(pos.x-localEye.x,localEye.y-6.,pos.y-localEye.z));
    vec2 slope=v.xz/max(.09,v.y);
    vec2 ceiling=pos+4.52*slope;
    float hole=(1.-smoothstep(10.,12.,abs(ceiling.x)))*(1.-smoothstep(14.,16.,abs(ceiling.y+29.)));
    float strip=abs(fract((abs(ceiling.x)-14.7)/4.68+.5)-.5);
    float down=abs(fract((ceiling.y+3.8)/6.25+.5)-.5);
    float nearStair=step(abs(ceiling.x),11.)*step(ceiling.y,-3.);
    float seam=abs(fract((ceiling.x-.22)/2.+.5)-.5);
    float lamps=mix(.46*exp(-strip*22.)*(1.-smoothstep(.36,.44,down)),.31*exp(-seam*18.),nearStair);
    float lighting=mix(.10+lamps,.55,hole);
    float staircase=0.;
    for(int i=0;i<2;i++) {
      float dir=i==0?1.:-1.;
      float z=-29.+${firstOffset}*dir;
      float h=(z-pos.y)/((abs(slope.y)<.01)?.01:slope.y);
      float dx=(pos.x+slope.x*h)*dir;
      float ramp=2.65-sign(dx)*max(abs(dx)-1.2,0.)*.564;
      float shadow=(1.-smoothstep(.49,1.68,abs(h-ramp)))*(1.-smoothstep(5.8,7.1,abs(dx)));
      staircase=max(staircase,shadow*smoothstep(-.2,.1,h));
    }
    float fresnel=.055+.19*pow(1.-v.y,2.);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    diffuseColor.rgb=mix(diffuseColor.rgb*.89,lighting*vec3(.94,.97,1.),fresnel);
    diffuseColor.rgb*=1.-.30*staircase;
    diffuseColor.rgb+=(grain-.5)*.038;
  `)
  deck.rotation.x=-Math.PI/2
  deck.position.set(0,base,-32)
  deck.name='磨石地坪'
  group.add(deck)
  function flush(parent){
    const tint=new THREE.Color()
    for (const [material, parts] of batches) {
      const mesh = new THREE.InstancedMesh(material===stone?solid:material===round?cylinder:plane,material,parts.length)
      parts.forEach(([transform,color],i) => {
        mesh.setMatrixAt(i,transform)
        mesh.setColorAt(i,tint.setHex(color))
      })
      mesh.name=(material===stone||material===round)?'图书馆内构与家具':'书脊、灯片与标识'
      parent.add(mesh)
    }
    batches=new Map()
  }
  flush(group)

  // Keep the atrium visible through every storey, but cull the large
  // furniture batches independently behind each concrete floor slab.
  const ao=canvas(128,128)
  const shadow=ao.createRadialGradient(64,64,0,64,64,64)
  shadow.addColorStop(0,'#23181385')
  shadow.addColorStop(.55,'#23181354')
  shadow.addColorStop(1,'#23181300')
  ao.fillStyle=shadow
  ao.fillRect(0,0,128,128)
  const contact=mat(ao)
  contact.transparent=true
  contact.depthWrite=false
  const upperGroups=[]
  for(let i=1;i<levels.length;i++){
    offset=i*rise
    const room=new THREE.Group()
    room.name='图书馆 · '+(i+2)+'F '+levels[i][0]
    const sign=label((i+2)+'F  '+levels[i][0],levels[i][1],'#28565a')
    for(const {type,x,z,w,d} of layout.upper[i].items){
      part(contact,white,x,6.014,z,w*1.6+1,d*1.5+1,0,0,0,-Math.PI/2)
      if(type==='stack')stack(x,z,i)
      else if(type==='screen'){
        const side=Math.sign(x)
        box(wall,x,8.23,z,.2,4.46,8)
        box(0x6b4935,x,6.21,z,.23,.42,8)
        for(const k of pairs){
          box(0x9b714e,x,8.23,z+k*3.89,.26,4.46,.21)
          card(k===1?sign:quiet,x-side*.11,8.12,z+k*1.84,3.16,.66,-side*Math.PI/2)
          card(stacks[i%3],x+side*.11,7.2,z+k*1.93,3.74,1.96,side*Math.PI/2)
        }
      }else if(type==='lounge'){
        // Segmented upholstered horseshoe facing the gallery.
        tube(0x5b4537,x,6.28,z,.17,.55,.17)
        tube(0xb28158,x,6.56,z,1.21,.08,1.21)
        for(let j=-6;j<=6;j++){
          const a=j*Math.PI/9+Math.sign(x)*Math.PI/2
          const piece=(color,d,y,h,w)=>box(color,x+d*Math.sin(a),6+y,z+d*Math.cos(a),d*.366,h,w,0,a)
          piece(0x484849,1.37,.2,.4,.68)
          piece(0x979696,1.36,.45,.16,.69)
          piece(0x78787c,1.67,.71,.6,.16)
        }
      }else if(type==='bar'){
        box(0x925e3b,x,6.51,z-.32,5.45,1,.59)
        box(0xd4a36b,x,7.04,z-.32,5.6,.1,.88)
        box(0xffdc91,x,6.93,z,5.38,.05,.04)
        box(0x694932,x,9.48,z-.32,5.6,.22,.9)
        for(const k of [-1.5,-.5,.5,1.5]){
          const u=x+k*1.3
          tube(0xfff3cf,u,9.35,z-.32,.38,.05,.38)
          tube(0x483833,u,6.35,z+.52,.12,.7,.12)
          tube(0x544846,u,6.05,z+.52,.46,.07,.46)
          tube(0xc28c55,u,6.72,z+.52,.47,.11,.47)
        }
      }else desk(x,z,type==='lamp',type==='computer')
    }
    for(const side of pairs){
      // Daylight behind horizontal blinds, with dark timber reveals.
      for(let j=0;j<9;j++){
        const z=-4-j*7
        if(exits.some(e=>e.level===i&&e.axis==='x'&&e.sign===side&&Math.abs(e.centre-z)<e.half+3.3))continue
        box(0x6f6359,side*37.23,8.41,z,.13,2.93,6.55)
        box(0xe4f5ff,side*37.15,8.41,z,.05,2.76,6.36)
        for(let k=0;k<14;k++)box(0xc5c6bf,side*37.06,7.11+k*.2,z,.14,.055,6.36)
        box(trim,side*37,8.41,z,.07,2.8,.068)
        box(0xae8764,side*37.05,6.96,z,.42,.09,6.56)
      }
      for(const z of [-63.78,-.22]){
        const overlaps=(x,w)=>exits.some(e=>e.level===i&&e.axis==='z'&&e.sign===(z<-32?-1:1)&&Math.abs(e.centre-x)<e.half+w/2)
        if(!overlaps(side*10,4.5))card(sign,side*10,8.36,z,4.5,.94,z<-32?0:Math.PI)
        for(let j=0;j<3;j++){
          const x=side*(19+j*5)
          if(overlaps(x,2.2))continue
          box(0x705040,x,8.17,z,2.2,2.88,.09)
          box(wall,x,8.17,z,2.06,2.74,.11)
          box([0x43747b,0xb66643,0x436078][j],x,8.4,z,1.74,1.85,.13)
          card(labels[j],x,8.41,z+(z<-32?.07:-.07),1.68,.36,z<-32?0:Math.PI)
        }
      }
    }
    flush(room)
    group.add(room)
    upperGroups.push(room)
  }
  group.userData.setFloor=y=>upperGroups.forEach((room,i)=>{
    room.visible=Math.abs(y-(i+1)*rise-6)<rise*1.65
  })
  return {colliders,spots}
}
