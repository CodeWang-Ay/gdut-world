import * as T from 'three'
import { randomSource } from './materials.js'

// The road lies to the left when looking from the red carpet at the library
// (+X). The lake is on the opposite side. Distances beyond the plaza are
// approximate and these background buildings have no walkable interiors.
export function distantCampus(group) {
  const rng = randomSource(2337)
  const campus = new T.Group()
  campus.name = '教学区与湖岸远景'
  group.add(campus)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const ctx = canvas.getContext('2d')
  ctx.setTransform(4, 0, 0, 4, 1024, 1024)
  ctx.fillStyle = '#759353'
  ctx.fillRect(-256,-256,512,512)
  for (let i=0; i<11500; i++) {
    ctx.fillStyle = rng() < .5 ? '#1f523410' : '#ece59814'
    ctx.beginPath()
    ctx.arc(rng()*512-256,rng()*512-256,2+rng()*6,0,2*Math.PI)
    ctx.fill()
  }

  function line(path, width, color) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(path)
  }
  const lake = new Path2D('M-225 -266 C-215 -190 -104 -210 -99 -119 S-151 -57 -98 -13 C-63 19 -140 65 -138 95 Q-145 145 -60 172 C-22 199 -60 216 -90 202 C-126 186 -120 231 -155 211 C-185 189 -169 72 -212 40 C-261 4 -120 -133 -252 -180 Z')
  line(lake,10,'#808660')
  line(lake,7,'#bdaf98')
  line(lake,2,'#475249')
  const water = ctx.createLinearGradient(-180,-152,-96,177)
  water.addColorStop(0,'#567775')
  water.addColorStop(.45,'#3c6361')
  water.addColorStop(1,'#749196')
  ctx.fillStyle=water
  ctx.fill(lake)
  for(let i=0;i<5500;i++){
    const x=rng()*170-255, z=rng()*400-180
    if(ctx.isPointInPath(lake,1024+x*4,1024+z*4)){
      ctx.fillStyle='#c2e9dd27'
      ctx.fillRect(x,z,1+rng()*2,.18)
    }
  }
  const walks=new Path2D('M-58 -31 L-128 -31 M-30 -99 L-93 -154 M-90 -31 Q-57 20 -111 64 L-52 65 M49 31 L82 31 M0 -105 L0 -136 M-111 64 L-57 140 L66 140 L66 125 M-107 -126 L-62 -183 L-65 -253 M-65 -191 H256 M-215 145 L-169 106 M-50 127 V253 M-69 127 H-52')
  line(walks,6,'#e0d9c5')
  line(walks,4.4,'#aaa99f')
  function avenue(path) {
    const road=new Path2D(path)
    line(road,21,'#bfa78d')
    line(road,19,'#a87563')
    line(road,12,'#d8d4be')
    line(road,11,'#696e6d')
    ctx.setLineDash([4,5])
    line(road,.32,'#e7dcb3')
    ctx.setLineDash([])
  }
  avenue('M-83 -136 H256 M-89 127 H256 M193 -256 V256')
  avenue('M85 -256 V256')
  for(const z of [-136,127]){
    for(let n=-4;n<=4;n++){
      ctx.fillStyle='#dad8ce'
      ctx.fillRect(70,z+n*1.15,5,.59)
      ctx.fillRect(95,z+n*1.15,5,.59)
      ctx.fillRect(85+n*1.15,z+10,.59,5)
      ctx.fillRect(85+n*1.15,z-15,.59,5)
    }
  }
  const parts=[], crowns=[]
  const box=(c,x,y,z,w,h,d)=>parts.push([c,x,y,z,w,h,d])
  box('#a29984',-131,.22,-31,10,.54,12)
  for(const z of [-34,-28]) box('#f3eee1',-119,.54,z,16,.49,.37)
  const rail='#698479', pillar='#cdc2aa', slab='#d7d0bb', shade='#374548'
  function wing(x,z,len,levels,cross=false) {
    const rise=4.16, h=levels*rise
    function add(c,a,y,b,w,t,d) {
      if(cross) box(c,x+a,y,z+b,w,t,d)
      else box(c,x+b,y,z+a,d,t,w)
    }
    ctx.fillStyle='#b4ae99'
    ctx.fillRect(x-(cross?len:24)/2,z-(cross?24:len)/2,cross?len:24,cross?24:len)
    ctx.fillStyle='#292e364d'
    ctx.fillRect(x-(cross?len:20)/2+9,z-(cross?20:len)/2-9,cross?len:20,cross?20:len)
    add(shade,0,h/2,0,len-.8,h,11)
    for(let n=1;n<=levels;n++){
      add(slab,0,n*rise,0,len,.46,17)
      for(const s of [-1,1]){
        if(n<levels) add(rail,0,n*rise+.58,s*8.35,len,.79,.29)
        add('#778588',0,n*rise-1.6,s*5.51,len-.5,1.8,.14)
      }
    }
    add('#9c978a',0,h+.25,0,len-.84,.15,15.5)
    for(let i=0;i<=Math.round(len/6);i++){
      const a=len*(i/Math.round(len/6)-.5)
      for(const s of [-1,1]) add(pillar,a,h/2,s*8,.49,h+1,.58)
      add(slab,a,h+.49,0,.18,.28,17.5)
    }
    for(const end of [-1,1]) add(slab,end*len/2,h+.68,0,.52,.95,17)
    if(len>45){
      add('#aeaa9e',len*.32,h+1.19,1,8,2.1,6)
      add(slab,len*.32,h+2.34,1,8.4,.27,6.4)
    }
  }

  // Long academic blocks flank open courtyards. Links sit above the gardens.
  for(const x of [112,161]){
    wing(x,-83,75,5)
    wing(x,11,77,5)
  }
  for(const z of [-112,-56,-18,42]){
    box(shade,136.5,9,z,31,17,8)
    for(let i=1;i<=5;i++) box(slab,136.5,i*4.16,z,31,.52,9.2)
  }
  for(const x of [112,161]){
    box(slab,x,20.78,-36.5,12,.49,18)
    box('#454e4f',x,16.1,-36.5,10,6,18)
  }
  for(const z of [-165,-218]) for(const x of [-15,111,216]) wing(x,z,86,4,true)
  for(const x of [12,53,115,163,218]) wing(x,189,81,x<100?6:4)
  for(const z of [-96,41]) for(const x of [216,260]) wing(x,z,102,5)
  for(const z of [-109,4,116]) wing(-294,z,91,4)

  // An elevated covered walk, visible beyond the tree line.
  for (const z of [83,97]){
    box(pillar,126,5.5,z,188,.65,5)
    box(slab,126,9.1,z,188,.52,5.4)
    for(let x=32;x<224;x+=9) for(const s of [-1,1]) box(pillar,x,4.57,z+s*2,.34,9.3,.34)
  }

  // Paint tree shadows into the ground atlas to keep distant foliage out of
  // the library's shadow map. One matrix batch for trunks, one for crowns.
  function tree(x,z,h=8+rng()*9) {
    if(ctx.isPointInPath(lake,1024+x*4,1024+z*4)) return
    const r=h*(.28+rng()*.12)
    const shadow=ctx.createRadialGradient(x,z,.1,x,z,r*1.27)
    shadow.addColorStop(0,'#142c26ae')
    shadow.addColorStop(1,'#0b291300')
    ctx.fillStyle=shadow
    ctx.fillRect(x-r*1.3,z-r*1.3,r*2.6,r*2.6)
    ctx.fillStyle='#21362855'
    ctx.beginPath()
    ctx.ellipse(x+h*.4,z-h*.42,r*1.46,r,-.75,0,2*Math.PI)
    ctx.fill()
    box('#584937',x,h*.29,z,.37,h*.61,.36)
    const color=new T.Color().setHSL(.215+rng()*.095,.39+rng()*.22,.087+rng()*.105)
    for(let n=0;n<4;n++){
      const a=n*2.094+rng()*.6
      const k=n===3?0:r*.55
      const scale=r*(.61+rng()*.26)
      crowns.push([color.clone().multiplyScalar(n===3?1.33:.8+rng()*.27),
        x+Math.sin(a)*k,h*(n===3?.79:.58+rng()*.1),z+Math.cos(a)*k,scale,scale*(.93+rng()*.48),scale])
    }
  }
  for(let s of [-1,1]){
    for(let j=0;j<23;j++){
      tree(s*(60+rng()*15),-72-rng()*51)
      tree(s*(99+rng()*4),-119+j*10.8,9+rng()*6)
    }
  }
  for(let j=0;j<54;j++){
    tree(-72+rng()*142,-148-rng()*4)
    tree(-102+rng()*173,139+rng()*16)
    tree(-87-rng()*17,rng()*198-110)
  }
  for(let j=0;j<60;j++){
    tree(-110+rng()*33,-153-rng()*81)
    tree(-221+rng()*75,-113+rng()*180)
    tree(-60+rng()*247,-181-rng()*21)
    tree(-130+rng()*55,74+rng()*47)
  }
  for(let j=0;j<66;j++){
    tree(129+rng()*17,rng()*165-121,6+rng()*7)
    tree(177+rng()*6,rng()*234-119)
  }
  for(let i=0;i<720;i++){
    const a=rng()*Math.PI*2, r=178+rng()*207
    const x=r*Math.cos(a), z=r*Math.sin(a)
    if((x>0||z< -133) && r<271) continue
    tree(x,z,11+rng()*14)
  }
  const groundTexture=new T.CanvasTexture(canvas)
  groundTexture.colorSpace=T.SRGBColorSpace
  groundTexture.anisotropy=4
  // Keep the entire atlas clear of the detailed paving. At grazing angles
  // polygon offset alone can lift a distant surface over the plaza steps.
  const outline=new T.Shape()
  outline.moveTo(-256,-256).lineTo(256,-256).lineTo(256,256).lineTo(-256,256).closePath()
  const plaza=new T.Path()
  plaza.moveTo(-54,-117).lineTo(-54,0).lineTo(-66,0).lineTo(-66,65)
    .lineTo(-57,65).lineTo(-57,120).lineTo(57,120).lineTo(57,65)
    .lineTo(66,65).lineTo(66,0).lineTo(54,0).lineTo(54,-117).closePath()
  outline.holes.push(plaza)
  const land=new T.ShapeGeometry(outline)
  const uv=land.attributes.uv
  for(let i=0;i<uv.count;i++) uv.setXY(i,.5+uv.getX(i)/512,.5+uv.getY(i)/512)
  const ground=new T.Mesh(land.rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({map:groundTexture}))
  ground.position.y=-.08
  ground.receiveShadow=true
  campus.add(ground)
  function batch(list,geo,name,map=null){
    const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({map}),list.length)
    mesh.name=name
    const m=new T.Matrix4()
    list.forEach(([color,x,y,z,w,h,d],i)=>{
      mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z))
      mesh.setColorAt(i,new T.Color(color))
    })
    campus.add(mesh)
  }
  batch(parts,new T.BoxGeometry(),'教学楼与连廊')
  const leaves=document.createElement('canvas')
  leaves.width=leaves.height=256
  const painter=leaves.getContext('2d')
  painter.fillStyle='#dbe1ce'
  painter.fillRect(0,0,256,256)
  for(let i=0;i<4200;i++){
    painter.beginPath()
    painter.fillStyle=rng()<.5?'#ffffff8a':'#32422b56'
    painter.arc(rng()*256,rng()*256,rng()*5,0,Math.PI*2)
    painter.fill()
  }
  const foliage=new T.CanvasTexture(leaves)
  foliage.wrapS=T.RepeatWrapping
  const crown=new T.IcosahedronGeometry(1,0)
  crown.setAttribute('normal',crown.getAttribute('position').clone())
  batch(crowns,crown,'远景林荫',foliage)
}
