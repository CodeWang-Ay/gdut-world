import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {onEmblemLoad} from './gdutEmblem.js'

const centre=532,front=704.6,first=702.6,last=693,rear=690.5
const podium=2.88,top=7.2,end=61,aisles=[-36,-10,10,36]
const cream=0xe8e5d9,steel=0x9fa9af,white=0xfffdf1
const halfStepZ=4.86,halfStepWidth=.88
const blue=0x1075cb,green=0x05735e,red=0xd01736
const clamp=T.MathUtils.clamp

// In local coordinates the track lies to the east. From the pitch, larger
// z is to the left, starting at the blue G section of the grandstand.
function seatColour(z,row){
  const a=Math.abs(z)
  const base=a>36?blue:green
  if(row>=12)return base
  const u=((a>36?46:23)*Math.sign(z)-z)/4.55,v=(5-row)/4.65
  if(Math.abs(v)>1||Math.abs(u)>1.05)return base
  let mark
  if(a>36&&z>0){
    const r=Math.hypot(u,v)
    mark=r<=1&&(r>.69&&(u<.48||v<-.47||v>.1)||u>-.03&&v>=0&&v<.29)
  }else if(a>36){
    mark=v<-.63||Math.abs(u)<.187
  }else if(z>0){
    const r=Math.hypot(Math.max(0,u+.12),v)
    mark=u>=-.77&&r<=1&&(u<-.44||r>.67)
  }else{
    const r=Math.hypot(u,Math.max(0,v-.17))
    mark=r>=.51&&r<.85
  }
  return mark?white:base
}

// One slightly curved folded shell reused in every row. Colour resides on
// each seat, so the lettering resolves into individual chairs at close range.
function seating(group,chairs){
  const pos=[],index=[],tints=[]
  for(const [x,y,w,light] of [[.25,.24,.20,.74],[.21,.35,.23,1],[-.12,.335,.23,.85],[-.19,.405,.23,.78],[-.232,.69,.205,1]]){
    const i=pos.length/3
    for(const side of [-1,1]){
      pos.push(x,y,side*w);tints.push(light,light,light)
    }
    if(i)index.push(i-2,i,i-1,i,i+1,i-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  geo.setIndex(index)
  const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),chairs.length)
  const transform=new T.Matrix4(),tint=new T.Color()
  chairs.forEach(([x,y,z,col],i)=>{
    mesh.setMatrixAt(i,transform.makeTranslation(x,y,z))
    mesh.setColorAt(i,tint.setHex(col).multiplyScalar(.85+.05*((i*97)%5)))
  })
  mesh.name='田径场 · 分区座椅'
  group.add(mesh)
}

// Paint the existing red artwork in white on the concrete, leaving the field
// of the crest the same red as the terraces outside the circular keyline.
function crestTexture(material){
  onEmblemLoad(image=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=1080
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0)
    const pixels=ctx.getImageData(0,0,1080,1080)
    // The green channel separates the red ink from the white background.
    // Keep the lettering and lower inscription, omitting the petal border.
    const rgb=[red>>16,(red>>8)&255,red&255]
    for(let i=0;i<pixels.data.length;i+=4){
      const x=i/4%canvas.width,y=Math.floor(i/4/canvas.width)
      const inside=(x-538)**2+(y-539)**2<410**2||x>230&&x<845&&y>800&&y<948
      const ink=inside?1-pixels.data[i+1]/255:0
      for(let j=0;j<3;j++)pixels.data[i+j]=rgb[j]+(255-rgb[j])*ink
      pixels.data[i+3]=255
    }
    ctx.putImageData(pixels,0,0)
    ctx.beginPath();ctx.arc(540,540,505,0,Math.PI*2)
    ctx.lineWidth=23;ctx.strokeStyle='#fffdf1';ctx.stroke()
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    material.color.set(0xffffff);material.map=map;material.needsUpdate=true
  })
}

// Each row shares a UV seam at its nose and at the foot of the next riser.
// Give the upright face more of the artwork for the view from the track.
function redTerraces({group,out,box},a,b){
  const pos=[],uv=[],colors=[],indices=[]
  function edge(x,y,row,light){
    for(const z of [b,a]){
      pos.push(x,y,z)
      uv.push(.5-z/9,(row-.45)/10)
      colors.push(light,light,light)
    }
    const i=pos.length/3-2
    if(i)indices.push(i-2,i-1,i,i,i-1,i+1)
  }
  for(let i=0;i<12;i++){
    const x=first-.8*i,y=podium+.36*i
    out(red,x-.41,(y+.33+podium)/2,0,.78,y+.33-podium,b-a)
    edge(x,y,i,.65)
    edge(x,y+.345,i+.624,.92)
    edge(x,y+.36,i+.65,1.24)
    edge(x-.06,y+.36,i+.676,1.16)
    edge(x-.74,y+.36,i+.974,.88)
    // Half steps flank the crest on the wider concrete tiers.
    for(const side of [-1,1])box(0xd3203a,x+.2,y+.09,side*halfStepZ,.4,.18,halfStepWidth)
  }
  edge(last,top,12,.75)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  const material=new T.MeshBasicMaterial({color:red,vertexColors:true})
  const mesh=new T.Mesh(geometry,material)
  mesh.name='北田径场 · 广工校徽'
  group.add(mesh)
  if(typeof document!=='undefined')crestTexture(material)
}

// The gallery sits behind the top aisle. Leave both six-metre gym
// connections open at ±20 m and the full length of the aisle clear.
function pressGallery({out,box,line,column}){
  const stone=0xe1dbca,frame=0x616b6e
  function parapet(x,a,b){
    const w=b-a,z=(a+b)/2
    out(cream,x,top+.79,z,.32,1.58,w)
    out(white,x,top+1.59,z,.48,.13,w)
    box(0x877f70,x+.18,top+.18,z,.08,.08,w)
    const count=Math.ceil(w/5.6),span=w/count
    for(let i=0;i<count;i++){
      const u=a+(i+.5)*span
      box(frame,x+.17,top+.85,u,.055,.98,span-.35)
      for(let j=-1;j<=1;j++){
        const v=u+j*(span-.41)/3
        box(j?0x374953:0x41535d,x+.21,top+.85,v,.04,.86,(span-.41)/3-.05)
      }
      box(0xb4bab5,x+.25,top+1.01,u,.045,.042,span-.38)
    }
    for(const h of [1.9,2.16,2.43])line(steel,[x,top+h,a],[x,top+h,b],h>2.4?.046:.025)
    const posts=Math.ceil(w/2.25)
    for(let i=0;i<=posts;i++)column(steel,x,top+2.04,a+i*w/posts,.068,.83,.068)
  }
  for(const side of [-1,1]){
    const z=side*5.9
    // Two pale booths flank the open central bay. Recess the lower
    // glazing behind a sill and a projecting concrete sunshade.
    out(stone,688.14,9.26,z,3.74,4.12,7.85)
    out(white,688.28,11.41,z,4.19,.2,8.14)
    box(0x887e70,690.03,11.19,z,.09,.1,7.84)
    box(0x28353c,690.04,8.22,z,.09,1.64,7.42)
    for(let j=0;j<6;j++){
      const v=z+(j-2.5)*1.22
      box(j%2?0x38525c:0x43606c,690.1,8.29,v,.06,1.36,1.16)
      box(steel,690.15,8.29,v+.6,.07,1.48,.052)
    }
    out(cream,690.16,9.1,z,.55,.17,7.88)
    out(cream,690.11,7.43,z,.36,.44,7.85)
    for(const v of [-3.84,3.84])out(cream,690.11,9.26,z+v,.28,4.12,.21)
    for(let j=0;j<5;j++)box(0x868679,690.04,10.57+j*.085,z,.07,.046,2.18)
    parapet(690.15,side*13.5-3.5,side*13.5+3.5)
    parapet(690.15,side*29.5-6.5,side*29.5+6.5)
    for(const v of [16.7,23.3,30]){
      column(cream,690.12,9.84,side*v,.43,5.28,.43)
      out(cream,690.12,12.29,side*v,.65,.32,.65)
    }
  }
  parapet(690.15,-1.96,1.96)
}

// Six continuous membrane bays. The rear stays rise at each mast and the
// leading edge is pulled up between them, producing a saddle in each panel.
function canopy({group,line,column,out,box}){
  const pos=[],index=[],tints=[]
  const point=(bay,u,v)=>{
    const tension=4*v*(1-v),mast=1-Math.sqrt(tension)
    const peak=1-Math.abs(2*v-1)
    const y=13.48+4.77*mast*(1-u)**2-.65*u+1.88*u*u*peak-.54*Math.sin(Math.PI*u)
    return [686.48+18.7*u+(u-.35)*2.4*peak,y,-36+12*(bay+v)]
  }
  for(let i=0;i<6;i++){
    for(let j=0;j<=16;j++)for(let t=0;t<=24;t++){
      const u=j/16,v=t/24,q=point(i,u,v),b=pos.length/3
      pos.push(...q)
      const tone=1-.048*Math.cos(v*8*Math.PI)**20
      tints.push(tone,tone*.986,tone*.968)
      if(t&&j)index.push(b-26,b-25,b,b-26,b,b-1)
      if(t&&(j===0||j===16))line(cream,point(i,u,v-1/24),q,.084)
      if(j&&(t===0||t===24&&i===5))line(steel,point(i,u-1/16,v),q,.103)
    }
    // A projecting ridge is picked up by two diagonal steel stays.
    const z=-30+i*12,tip=point(i,1,.5)
    for(const side of [-1,1]){
      const v=z+side*6
      line(steel,[705.17,12.58,v],tip,.093)
      line(cream,[696,12.48,v],tip,.098)
      line(steel,[686.48,19.19,v],tip,.034)
      line(steel,[689.84,10.06,v],[696,12.48,v],.117)
    }
    if(i===1||i===4){
      // Paired suspension rods and a stepped speaker array.
      for(const sign of [-1,1])line(steel,[697,12.43,z+sign*6],[697,11.97,z],.062)
      for(const sign of [-1,1])line(steel,[697,11.97,z+sign*.29],[697,11.56,z+sign*.29],.029)
      for(let j=0;j<4;j++){
        const x=697-j*j*.026,y=11.38-j*.412
        box(0x20252a,x,y,z,.62,.4,.86)
        box(0x10171b,x+.315,y,z,.027,.33,.79)
      }
    }
    // Cap strip on the rear beam beneath each pair of stay cables.
    out(cream,687.14,12.7,-30+i*12,.85,.36,12)
    for(const dz of [-1,1])line(steel,[686.48,18.17,-30+i*12+dz*6],[687.14,12.68,-30+i*12],.061)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  g.setIndex(index);g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({
    color:0xf6f6f2,emissive:0x5d6367,vertexColors:true,side:T.DoubleSide
  }))
  mesh.name='田径场 · 张拉膜雨篷'
  mesh.userData.flightSurface=true
  mesh.castShadow=true;group.add(mesh)
  for(let i=0;i<=6;i++){
    const z=-36+i*12
    column(cream,686.48,9.38,z,.28,18.76,.28)
    column(white,686.48,19.03,z,.13,.87,.13)
    for(const side of [-1,1])line(steel,[686.48,19.38,z],[688.82,14.8,z+side*1.16],.028)
    column(cream,689.82,9.93,z,.57,5.46,.57)
    line(steel,[686.48,18.2,z],[689.82,11.91,z],.091)
    line(steel,[689.82,10.37,z],[700.15,12.02,z],.099)
    line(cream,[686.48,12.42,z],[705.17,12.58,z],.17)
    line(steel,[686.48,11.55,z],[705.17,12.58,z],.093)
    for(let j=0;j<11;j++){
      const x=686.48+j*1.68,y=11.55+j*.093
      line(steel,[x,y,z],[x+.84,12.45,z],.041)
      line(steel,[x+.84,12.45,z],[x+1.68,y+.093,z],.041)
    }
    for(const x of [694.5,701.17]){
      box(0x535e66,x,11.96,z,1.24,.16,.41)
      box(0xffefca,x,11.865,z,1.14,.051,.31)
    }
  }
}

// The flights run parallel to the track, rising away from the emblem.
// Distances are measured from the middle of the red seating bank.
const stairX=705.8,halfWidth=1.2,foot=2.25,run=2.8,landing=1.4
const middle=foot+run,upper=middle+landing,head=upper+run,returnEnd=11.25
const trackY=.057,rise=(podium-trackY)/16
const flightHeight=a=>trackY+8*rise*(clamp((a-foot)/run,0,1)+clamp((a-upper)/run,0,1))
export const standApproach=[[stairX,centre],[stairX,centre+10],[691.55,centre+10],[691.55,centre]]
export function standRouteHeight(x,z){
  const a=Math.abs(z-centre)
  if(x>front)return x<=stairX+halfWidth&&a<=returnEnd?flightHeight(a):trackY
  if(Math.abs(a-halfStepZ)<halfStepWidth/2)return aisleHeight(x-.4)
  return aisleHeight(x)
}

function rostrumStairs({out,box,line,cyl,shadow}){
  const pitch=Math.atan2(8*rise,run),step=run/8
  for(const side of [-1,1]){
    // Level slabs and columns leave daylight beneath the upper flight.
    for(const [a,b] of [[middle,upper],[head,returnEnd]]){
      const z=side*(a+b)/2,y=flightHeight(a)
      out(white,stairX,y-.15,z,2.4,.3,b-a)
      out(white,stairX,(y-.3)/2,z,.4,y-.3,.4)
      out(cream,stairX,y-.39,z,1.95,.18,.44)
      shadow(stairX,.063,z,3,2.4)
    }
    for(const start of [foot,upper]){
      const base=flightHeight(start),midY=base+4*rise,z=side*(start+run/2)
      const span=Math.hypot(run,8*rise)
      out(cream,stairX,midY-.115,z,2.26,.24,span,0,-side*pitch)
      for(const x of [stairX-1.12,stairX+1.12])
        out(white,x,midY-.055,z,.16,.41,span,0,-side*pitch)
      for(let i=0;i<8;i++){
        const y=base+(i+1)*rise,a=start+i*step
        out(0xb4142b,stairX,y-.108,side*(a+step/2),2.09,.216,step)
        box(0xe13544,stairX,y-.01,side*(a+.022),2.1,.024,.044)
      }
    }
    // Both rails follow each change of slope. The inside rail stops at
    // the opening to the concourse, the outer one wraps around the return.
    for(const x of [front+.08,stairX+1.12]){
      const outside=x>stairX
      const nodes=[foot,foot+run/2,middle,upper,upper+run/2,head]
      if(outside)nodes.push(returnEnd-.08)
      for(const [i,a] of nodes.entries()){
        const y=flightHeight(a)
        cyl(white,x,y+.51,side*a,.075,1.09,.075)
        if(!i)continue
        const b=nodes[i-1]
        for(const h of [.27,.52,.77,1.03])
          line(white,[x,flightHeight(b)+h,side*b],[x,y+h,side*a],h>1?.043:.026)
      }
    }
    const z=side*(returnEnd-.08)
    for(const h of [.27,.52,.77,1.03])
      line(white,[front-.056,podium+h,z],[stairX+1.12,podium+h,z],h>1?.043:.026)
    cyl(white,stairX,podium+.51,z,.075,1.04,.075)
  }
}

// Camera height is smoothed across the stair nosings. The two horizontal
// concourses stay continuous, but changing rows through a seat is blocked.
export const aisleHeight=x=>x>front?trackY:podium+(top-podium)*clamp((first+.2-x)/9.6,0,1)
function height(blocked,x,z,prev=0,r=.235){
  z-=centre
  const a=Math.abs(z),lane=Math.min(Math.abs(a-10),Math.abs(a-36))
  if(x>front&&x<=710.5&&z>end&&z<=70.5)return trackY
  if(x<686-r||x>710.5||a>end+r)return 0
  // Both outer aisles end at the front rail above a level arcade.
  if(prev<.24&&x<=front&&blocked(x,z,r))return null
  if(x>front-r){
    if(a>=foot-r&&a<=returnEnd+r&&x<=stairX+halfWidth+r){
      if(a>returnEnd-.08-r||x>stairX+1.12-r)return null
      if(a<head+r&&x<front+.08+r)return null
      const h=flightHeight(a)
      return Math.abs(h-prev)<.24?h:null
    }
    return prev<.24?trackY:null
  }else if(prev<.24)return trackY
  // The upper concourse continues straight onto the south bridge.
  const bridge=z>0&&x<last-r
  if(x<rear+.07+r||a>end-.12-r&&!bridge)return null
  if(Math.abs(a-halfStepZ)<halfStepWidth/2-r&&x<=first+.4+r&&x>=last-r){
    const h=aisleHeight(x-.4)
    return Math.abs(h-prev)<.24?h:null
  }
  if(x<=first&&x>=last&&lane>=1.2-r)return null
  if(lane>=1.2-r&&(Math.abs(x-first)<r||Math.abs(x-last)<r))return null
  // Centre the interpolation on the treads (half the 18 cm riser each way).
  const h=aisleHeight(x)
  return Math.abs(h-prev)<.24?h:null
}

// Two rows of supports carry the concourse. Keep the cross passage to
// the west gate clear between the bays on either side of z=27.45.
function arcade({group,box,out,column,cyl,shadow,solid}){
  const wall=697.6
  for(const [a,b] of [[-end,24.95],[29.95,end]]){
    out(0xa59d8f,(686+wall)/2,1.23,(a+b)/2,wall-686,2.46,b-a)
    solid((686+wall)/2,(a+b)/2,wall-686,b-a)
    box(0x403836,wall+.01,1.23,(a+b)/2,.04,2.46,b-a)
  }
  box(0xbab4a7,(686+wall)/2,.022,27.45,wall-686,.044,5)
  for(const x of [688,694])box(0xfff5d3,x,2.42,27.45,.35,.08,2.4)
  // Diffuse daylight falls off towards the recessed windows, even when
  // the moving sun shadow map is centred on another part of campus.
  const floor=new T.PlaneGeometry(6.32,2*end).rotateX(-Math.PI/2)
  const inner=new T.Color(0x271c1e),outer=new T.Color(0x813c33)
  floor.setAttribute('color',new T.Float32BufferAttribute([...inner,...outer,...inner,...outer],3))
  const path=new T.Mesh(floor,new T.MeshBasicMaterial({vertexColors:true}))
  path.position.set(700.76,trackY,0)
  group.add(path)
  box(0x437f72,704.21,.028,0,.58,.056,122)
  box(0x885047,703.83,.058,0,.045,.006,122)
  box(0x514741,700.72,2.434,0,6.22,.06,122)
  out(white,704.24,2.46,0,.72,.38,122)
  box(0xf6f3e8,704.62,2.58,0,.08,.62,122)
  box(white,704.64,2.884,0,.13,.08,122)
  for(let i=0;i<20;i++){
    const z=-57.95+i*6.1
    if(i===14)continue
    box(0x27272a,wall+.055,1.11,z,.08,2.12,5.62)
    for(let j=-2;j<=2;j++)box(0x333638,wall+.106,1.32,z+j*1.08,.03,1.35,1.02)
    box(0x65584c,700.9,2.31,z,6.36,.24,.42)
    out(0x988e81,699.4,1.19,z,.48,2.38,.5)
    solid(699.4,z,.48,.5)
    shadow(699.4,.064,z,2.6,2.6)
    const x=704.02
    column(white,x,1.2,z,.57,2.32,.57)
    cyl(0xe1ded2,x,2.23,z,.66,.16,.66)
    cyl(0xd9d6c9,x,.146,z,.64,.18,.64)
    cyl(0xb0aaa0,x,.075,z,.68,.05,.68)
    solid(x,z,.64,.64)
    shadow(x,.064,z,2.3,2.3)
    if(i%3===0){
      cyl(cream,x,1.19,z+.33,.09,2.28,.09)
      for(const y of [.36,1.92])cyl(steel,x,y,z+.33,.112,.044,.112)
      cyl(0x344f63,x,.18,z+.33,.121,.25,.121)
    }
  }
}

export function buildCultureStand(scene){
  const k=hallKit(scene,'田径场 · 西看台',0,centre)
  const {box,cyl,line,out}=k
  function rail(x,z,u,v,y,h=y){
    const n=Math.ceil(Math.hypot(x-u,z-v)/2.7)
    for(const dy of [.45,.93])line(steel,[x,y+dy,z],[u,h+dy,v],dy>.9?.042:.022)
    for(let i=0;i<=n;i++)cyl(steel,x+(u-x)*i/n,y+(h-y)*i/n+.46,z+(v-z)*i/n,.067,.93,.067)
  }
  arcade(k)
  k.sign(685.65,2.73,27.45,4.9,.45,-Math.PI/2,'北田径场  ·  场内通道')
  out(cream,695.3,2.67,0,18.6,.42,122)
  out(0xaba08e,689.5,4.83,0,7,3.9,122)
  out(0xe2ded2,689.5,6.99,0,7,.42,122)
  for(let i=0;i<20;i++){
    const z=-57.95+i*6.1
    for(const y of [1.38,5.41]){
      const x=685.953
      if(i===14&&y<2)continue
      box(0x344856,x,y,z,.095,1.61,5.88)
      for(let j=0;j<6;j++){
        box((i+j)%3?0x48616a:0x58717d,x-.056,y+.19,z+(j-2.5)*.97,.032,1.08,.907)
      }
    }
    out(cream,686,3.6,z-2.9,.36,7.2,.41)
  }
  out(cream,685.88,3.46,0,.51,.66,122)
  out(0x716d66,685.94,3.04,0,.42,.17,122)
  // Paired exit tunnels interrupt the rows. Their lintels and stair
  // parapets appear as short white notches either side of the lettering.
  const portals=[-53.75,-31.5,-14.5,14.5,31.5,53.75]
  for(const z of portals){
    out(0xbdb2a0,697,3.6,z,4.8,1.44,2.5)
    box(0x937e68,697,4.324,z,4.76,.015,2.23)
    box(0xa76a3a,694.644,5.38,z,.067,2.12,2.3)
    box(0xffda8c,694.79,6.31,z,.3,.12,2.22)
    out(cream,694.77,6.52,z,.34,.2,2.5)
    for(const side of [-1,1]){
      const edge=z+side*1.17
      for(let i=0;i<6;i++){
        const x=699-.8*i,h=.83+.36*i
        out(cream,x,4.32+h/2,edge,.8,h,.16)
      }
      rail(699.4,edge,694.6,edge,4.68,6.84)
    }
  }
  const chairs=[]
  function bank(a,b,row,wing){
    const z=(a+b)/2,w=b-a,n=Math.round(w/.5)
    const x=row<12?first-.8*row:rear-.8*(row-12),y=podium+.36*(row+1)
    const col=wing?blue:green
    const bottom=row<12?podium:top
    out(0xa49c90,x-.4,(y+bottom)/2,z,.8,y-bottom,w)
    box(col,x-.4,y+.009,z,.8,.018,w)
    box(0x2d4147,x-.48,y+.154,z,.105,.31,w-.08)
    let start=0,ink
    for(let j=0;j<=n;j++){
      const v=a+(j+.5)*w/n,colour=j<n?seatColour(v,row):null
      if(j<n)chairs.push([x-.47,y+.01,v,colour])
      if(ink!==colour){
        if(j)box(ink,x+.006,y-.18,a+(start+j)*w/(2*n),.023,.36,(j-start)*w/n)
        start=j;ink=colour
      }
    }
  }
  const sections=[[-61,-37.25],[-34.75,-11.25],[-8.75,8.75],[11.25,34.75],[37.25,61]]
  for(const [a,b] of sections){
    const wing=Math.abs(a+b)>72
    const gaps=portals.filter(z=>z>a&&z<b)
    if(a===-8.75){
      redTerraces(k,a,b)
      continue
    }
    for(let row=0;row<(wing?17:12);row++){
      let edge=a
      if(row>=4&&row<=9)for(const z of gaps){
        bank(edge,z-1.25,row,wing)
        edge=z+1.25
      }
      bank(edge,b,row,wing)
    }
    if(wing)rail(686.4,a,686.4,b,9)
  }
  for(const h of [.27,.52,.77,1.03])line(white,[front-.056,podium+h,-head],[front-.056,podium+h,head],h>1?.043:.026)
  for(let i=-5;i<=5;i++)cyl(white,front-.056,podium+.51,i*head/5,.075,1.04,.075)
  // Only the two rostrum stairs break the front guard.
  for(const [a,b] of [[-end,-returnEnd],[returnEnd,end]]){
    const n=Math.ceil((b-a)/2.5),x=front-.056
    for(const h of [.34,.68,1.03])line(white,[x,podium+h,a],[x,podium+h,b],h>1?.043:.026)
    for(let i=0;i<=n;i++)cyl(white,x,podium+.51,a+(b-a)*i/n,.075,1.04,.075)
  }
  seating(k.group,chairs)
  rostrumStairs(k)
  for(const side of [-1,1]){
    const edge=side*8.72
    line(cream,[702.6,3.53,edge],[693,7.85,edge],.093)
    for(let j=0;j<=12;j++)cyl(cream,702.6-.8*j,3.2+.36*j,edge,.086,.67,.086)
  }
  pressGallery(k)
  for(const z of aisles){
    for(let i=0;i<24;i++){
      const x=first-.4*(i+.5),h=(i+1)*.18
      out(0xb8afa1,x,podium+h/2,z,.4,h,2.5)
      box(cream,x+.178,podium+h-.015,z,.04,.033,2.5)
    }
    for(const d of [-1.19,1.19])rail(first,z+d,last,z+d,podium,top)
  }
  for(const s of [-1,1]){
    rail(front,s*60.91,first,s*60.91,podium)
    rail(first,s*60.91,last,s*60.91,podium,top)
    if(s<0)rail(last,s*60.91,rear,s*60.91,top)
    rail(rear,s*60.91,686.5,s*60.91,top,9)
    for(const z of [s*36,s*10])rail(rear,z-1.25,rear,z+1.25,top)
    rail(686.38,s*9,686.38,s*17,top)
    rail(686.38,s*23,686.38,s*35.98,top)
    rail(689.92,s*9.99,686.38,s*9.99,top)
  }
  canopy(k)
  k.finish()
  return {height:height.bind(null,k.blocked)}
}
