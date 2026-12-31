import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {hallKit} from './campusHallKit.js'
import {trackRunners} from './trackRunners.js'
import {sportBounds} from './sportsPlan.js'

// Centre the oval between the north fence and the south gallery wall at z=603.
const X=748,Z=528,ground=.057
const halfStraight=39.4,inner=24.4,lane=1.08,outer=inner+8*lane
const white=0xfafcf8,steel=0xc6d2d1,navy=0x284d62
const matZ=halfStraight+4.3,end=34.5
// Widen only the east apron. The oval, runners and west stairs stay fixed.
const left=704.5-X,right=sportBounds.north[1]-X,width=right-left,centre=(left+right)/2
// Centre the two lanes and both landing areas between the track rim and wall face.
const rim=outer+.32,east=(rim+right-.22)/2

function surface(c,w,h){
  const rand=randomSource(408),chalk='#fff6e3cc'
  // The extra six metres to the west continue under the stand stairs.
  c.scale(w/width,h/149);c.translate(-left,74.5)
  const rectangle=(x,z,a,b,color)=>{
    c.fillStyle=color;c.fillRect(x-a/2,z-b/2,a,b)
  }
  const arc=(x,z,r,start=0,end=2*Math.PI)=>{
    c.beginPath();c.arc(x,z,r,start,end);c.stroke()
  }
  function mottling(n,x,z,width,depth,size,light,dark){
    for(let i=0;i<n;i++){
      c.save()
      c.translate(x+(rand()-.5)*width,z+(rand()-.5)*depth)
      c.scale(size*(.2+rand()),size*(.2+rand()))
      const wash=c.createRadialGradient(0,0,0,0,0,1),tint=i%2?light:dark
      wash.addColorStop(0,tint);wash.addColorStop(1,tint.slice(0,7)+'00')
      rectangle(0,0,2,2,wash)
      c.restore()
    }
  }
  function oval(r,fill){
    c.beginPath()
    c.roundRect(-r,-r-halfStraight,2*r,2*(r+halfStraight),r)
    if(fill){c.fillStyle=fill;c.fill()}
    else c.stroke()
  }
  rectangle(centre,0,width,149,'#5ca697')
  mottling(1800,centre,0,width,149,2.4,'#c3efda38','#1e62552a')
  // The single practice strip beside the grandstand.
  rectangle(-38.4,0,1.35,69,'#b65448')
  for(const side of [-1,1])rectangle(-38.4+side*.64,0,.055,69,'#efd4b980')
  rectangle(-38.4,31,.95,.24,chalk)
  oval(rim,'#94463b')
  for(let i=7;i>=0;i--)oval(inner+(i+1)*lane,i%2?'#c95746':'#ce604b')
  oval(inner,'#c75040')
  for(const d of [-1,1]){
    // The straight sprint lanes run beyond the tangent onto the apron.
    const middle=(halfStraight+57)/2,span=57-halfStraight
    rectangle(-d*(inner+4*lane),-d*middle,8*lane+.6,span,'#c55847')
    c.save()
    c.beginPath();c.arc(0,d*halfStraight,inner,0,Math.PI*2);c.clip()
    mottling(950,0,d*52,49,25,1.7,'#f6986725','#7b2c2427')
    mottling(2400,0,d*52,49,25,.53,'#ffc59c2d','#6b292329')
    c.restore()
    for(let i=0;i<=8;i++)rectangle(-d*(inner+i*lane),-d*middle,.076,span,chalk)
    rectangle(-d*(inner+4*lane),-d*54,8*lane,.12,chalk)
  }
  c.strokeStyle='#ffad7c';c.lineWidth=.038
  for(let i=0;i<72;i++){
    c.globalAlpha=.14+rand()*.15
    oval(inner+rand()*lane*2)
  }
  c.globalAlpha=1;c.strokeStyle=chalk;c.lineWidth=.083
  for(let i=0;i<=8;i++)oval(inner+i*lane)
  c.strokeStyle='#955447';oval(inner-.18)
  c.fillStyle=chalk;c.textAlign='center';c.textBaseline='middle'
  c.font='bold 1px Arial, sans-serif'
  for(const d of [-1,1]){
    rectangle(-d*(inner+4*lane),d*halfStraight,lane*8,.137,chalk)
    for(let i=0;i<8;i++){
      const r=inner+(i+.5)*lane
      const a=(d>0?2:1)*Math.PI*lane*i/r
      c.save()
      c.translate(-d*r*Math.cos(a),d*(halfStraight+r*Math.sin(a)))
      c.rotate((d<0?Math.PI:0)-a)
      rectangle(0,0,lane,.13,chalk)
      c.scale(-1,-1.6)
      c.fillText(String(i+1),0,-.72);c.restore()
      for(let j=-3;j<=3;j++){
        const z=d*(j*10+1.2)
        rectangle(-d*(r+.4),z,.24,.09,j%2?'#ffcf48':'#cbe6f6')
      }
      c.save();c.translate(-d*r,d*36.5);c.scale(-d,-1.55*d)
      c.fillStyle=chalk;c.fillText(String(i+1),0,0);c.restore()
    }
  }
  // The grass ends square at the tangents. Keep the worn red D-zones clear.
  c.save()
  c.beginPath();c.rect(-inner,-halfStraight,2*inner,2*halfStraight);c.clip()
  rectangle(0,0,2*inner,2*halfStraight,'#999541')
  mottling(480,0,0,2*inner,2*halfStraight,6,'#e2bf601c','#4366331f')
  mottling(3300,0,0,2*inner,2*halfStraight,1.2,'#e2c37c28','#5675482f')
  for(let j=0;j<22000;j++)
    rectangle((rand()-.5)*2*inner,(rand()-.5)*2*halfStraight,.06+rand()*.23,.083,j%3?'#f9d67036':'#163d323b')
  c.restore()
  // Fan of concentric range marks at the northeast corner of the grass.
  const x=21.8,z=-37.8
  c.strokeStyle='#fffae4bc';c.lineWidth=.078
  for(let r=5;r<=14;r++)arc(x,z,r,1.83,2.61)
  for(const a of [1.83,2.61]){
    c.beginPath();c.moveTo(x,z);c.lineTo(x+14*Math.cos(a),z+14*Math.sin(a));c.stroke()
  }
  // Throwing circles, runway lines and take-off boards on the two ends.
  for(const d of [-1,1]){
    for(const u of [-12,-3,9]){
      const v=d*(u===-3?58:48)
      c.strokeStyle='#fff1d583';c.lineWidth=.088
      arc(u,v,1.08)
      rectangle(u,v,1.22,.24,'#f1dbb692')
    }
    for(const side of [-1,1])rectangle(0,d*52.2+side*.61,33,.066,'#ffe4c57a')
    rectangle(d*14,d*52.2,.24,1.16,chalk)
  }
  for(const u of [-6,0,6]){
    rectangle(u,-46,.07,12,'#ffe5c384')
    rectangle(u,-69,4,1.15,'#b04d45')
  }
  rectangle(1,-61,3.34,3.34,'#fff7e7')

  // Two straight lanes share a centre line on the apron by the east fence.
  rectangle(east,0,2*lane+.1,2*end,'#b65448')
  for(const i of [-1,0,1])rectangle(east+i*lane,0,.09,2*end,chalk)
  for(const side of [-1,1])rectangle(east,side*(end-3.5),2*lane,.26,chalk)

  // The dark green cover at the south end sits flush with the rubber.
  const coverZ=end+4.25
  rectangle(east,coverZ,3.88,8.5,'#42665b')
  rectangle(east,coverZ,3.7,8.32,'#23634e')
  mottling(120,east,coverZ,3.05,7.6,.3,'#98c0a225','#0c382632')
  for(const side of [-1,1]){
    rectangle(east+side*1.79,coverZ,.055,8.22,'#58866c')
    for(let i=-3;i<=3;i++)rectangle(east+side*1.74,coverZ+i*1.2,.1,.1,'#a7af96')
  }
}

// A single small repeating texture gives the turf and rubber granules
// close-up detail without enlarging the entire field texture.
function trackFloor(group){
  const available=typeof document!=='undefined'
  const map=available?paint(width*16,2384,surface):null
  const material=new T.MeshLambertMaterial({map,color:map?0xffffff:0x578e55})
  if(available){
    const speckle=paint(256,256,(c,w,h)=>{
      c.fillStyle='#888';c.fillRect(0,0,w,h)
      grain(c,w,h,randomSource(251),67)
    })
    material.onBeforeCompile=shader=>{
      shader.uniforms.flecks={value:speckle}
      shader.fragmentShader='uniform sampler2D flecks;\n'+shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\n diffuseColor.rgb *= .81 + .72 * texture2D(flecks, vMapUv*vec2(24.,50.)).r;')
    }
  }
  const field=new T.Mesh(new T.PlaneGeometry(width,149).rotateX(-Math.PI/2),material)
  field.position.set(centre,ground,0);field.name='北田径场 · 八道跑道与田赛区'
  field.receiveShadow=true;group.add(field)
}

// The open pit shares the runway centre line and stays flush for walkers.
function sandPit(k){
  const width=3.4,length=7.5,z=-end-length/2
  const map=typeof document==='undefined'?null:paint(256,576,(c,w,h)=>{
    const rand=randomSource(453)
    c.fillStyle='#e2c18b'
    c.fillRect(0,0,w,h)
    for(let i=0;i<340;i++){
      c.fillStyle=i%2?'#a5733514':'#fff0c620'
      c.beginPath()
      c.ellipse(rand()*w,rand()*h,4+rand()*23,2+rand()*9,rand()-.5,0,2*Math.PI)
      c.fill()
    }
    for(let i=0;i<w;i+=6){
      c.fillStyle='#92653123'
      c.fillRect(i,0,1,h)
    }
    grain(c,w,h,rand,45)
  })
  const sand=new T.Mesh(new T.PlaneGeometry(width,length).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({map,color:map?0xffffff:0xe2c18b}))
  sand.name='北田径场 · 东侧跳远沙坑'
  sand.position.set(east,ground+.012,z)
  sand.receiveShadow=true
  k.group.add(sand)
  for(const side of [-1,1]){
    k.box(0xd6cebc,east+side*(width/2+.06),ground+.016,z,.12,.04,length+.24)
    k.box(0xd6cebc,east,ground+.016,z+side*(length/2+.06),width,.04,.12)
  }
}

function lights(k,x,z){
  const yaw=Math.atan2(-x,-z)
  k.out(0xc5bbae,x,.36,z,1.25,.72,1.25)
  k.column(0x86969b,x,6.2,z,.38,11.2,.38)
  k.column(steel,x,17.9,z,.256,12.5,.256)
  k.cyl(0x606e73,x,1.02,z,.46,.57,.46)
  k.cyl(steel,x,11.8,z,.452,.18,.452)
  k.shadow(x,ground+.007,z,3.6,3.6);k.solid(x,z,1.26,1.26)
  for(const side of [-1,1]){
    const dx=side*1.78*Math.cos(yaw),dz=-side*1.78*Math.sin(yaw)
    k.line(steel,[x,20.5,z],[x+dx,21.58,z+dz],.063)
    k.line(steel,[x+dx,21.58,z+dz],[x+dx,24.15,z+dz],.056)
  }
  for(const h of [21.6,22.36,23.12,23.88]){
    k.box(0x6c8086,x,h,z,4.45,.14,.14,yaw)
    for(let i=-2;i<=2;i++){
      const u=x+i*.903*Math.cos(yaw),v=z-i*.903*Math.sin(yaw)
      const lamp=(color,d,w,hgt,depth)=>k.out(color,u+d*Math.sin(yaw),h-.47*d,v+d*Math.cos(yaw),w,hgt,depth,yaw,.52)
      lamp(navy,.23,.81,.65,.28)
      lamp(0xfff9df,.371,.717,.56,.065)
    }
  }
}

export function buildNorthTrack(scene){
  const k=hallKit(scene,'北田径场',X,Z)
  trackFloor(k.group)
  sandPit(k)
  // The south-west mast sits beside the outer cheek of the G stair.
  for(const [x,z] of [[-32,-65],[32,-65],[32,65],[705.4-X,600.5-Z]])lights(k,x,z)
  // The blue landing pad sits against the south end of the grass.
  k.shadow(0,ground+.01,matZ,10,7)
  k.out(0x204972,0,.364,matZ,6.2,.612,4)
  k.out(0x4e9dc5,0,.745,matZ,6.23,.16,4.03)
  for(let j=-2;j<=2;j++)k.box(0x89c9e6,j*1.24,.835,matZ,1.21,.03,3.95)
  for(const x of [-2.3,2.3]){
    k.box(white,x,.1,matZ-2.2,.27,.086,1.02)
    k.cyl(white,x,1.24,matZ-2.26,.063,2.35,.063)
  }
  k.line(0xffcc4b,[-2.3,1.58,matZ-2.29],[2.3,1.58,matZ-2.29],.024)
  k.solid(0,matZ-.35,6.27,4.8)
  k.finish()
  // Lane index, distance along that lane, speed, vest colour and stature.
  const team=[
    [1,25,3.4,0x315783,.96],[3,47,3.1,0xeee6db,1],[2,109,3.6,0xa83532,.93],
    [1,148,3.4,0x235073,1],[2,172,3.25,0xf3e7c5,.97],[1,186,3.4,0xaf382a,.95],
    [1,198,3.4,0x22384f,.98],[2,201,3.25,0x2b82b3,1],[1,211,3.4,0xfbca53,.92],
    [2,228,3.25,0xc94733,.95],[1,244,3.4,0x375474,1],[3,279,3.1,0xf4eedc,.94]
  ]
  const update=trackRunners(k.group,{straight:halfStraight,curve:inner,lane,ground},team)
  return {
    update,
    blocked(x,z,r=.235){
      return Math.abs(x-X-centre)<=width/2+r&&Math.abs(z-Z)<=74.5+r&&k.blocked(x-X,z-Z,r)
    }
  }
}
