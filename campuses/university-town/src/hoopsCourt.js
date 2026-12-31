import * as T from 'three'
import {boxKit,paint,grain,randomSource} from './materials.js'
import {aRows,aPitch,sportBounds,courtBanks,SPORTS_Y,trackRoof} from './sportsPlan.js'

export const HEIGHT=3.05, RIM=.225, OFFSET=12.425, SURFACE=.044, GRAVITY=9.81
const foulDepth=5.8
export const FREE_THROW=14-foulDepth
export const fields=courtBanks.map(({key,height,axisZ,runs,gates})=>{
  const [w,e,n,s]=sportBounds[key]
  const config=key==='b'?{columns:6,pitch:16.15,player:'阿杰',number:23}:
    {columns:4,pitch:19,player:'小林',number:7}
  return {name:key.toUpperCase(),x:(w+e)/2,z:axisZ,gates,north:n,northFence:n-runs[2],south:s,width:e-w,depth:s-n,ground:height,...config}
})
// The central row extends west beyond the two outer rows.
const [west,east,north,south]=sportBounds.a
export const hillCourt={
  name:'A',x:(west+east)/2,z:(north+south)/2,matchX:east-1.5*aPitch,
  width:east-west,depth:south-north,columns:4,pitch:aPitch,ground:SPORTS_Y,
  player:'阿航',number:11
}
const tau=2*Math.PI
const board='#e5efeb',blue='#125da2',dark='#134982',green='#235447',iron='#34484c'

// Paint in court metres so the key, lines and basket have the same centre.
function courtMap(name,length){
  const rnd=randomSource(length*100)
  return paint(960,Math.round(length*64),(c,w,h)=>{
    const b=name==='B',practice=name==='grove',accent=practice?'#cadcea':name==='A'?'#36b9af':b?'#55b7b0':'#34aa91'
    c.fillStyle=practice?'#475eaa':name==='A'?'#338bc9':b?'#438fc7':'#1974c8';c.fillRect(0,0,w,h)
    for(let i=0;i<260;i++){
      const x=rnd()*w,y=rnd()*h,r=20+rnd()*130
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,i%2?'#11192519':'#d8e0ec10');g.addColorStop(1,'#434e5700')
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
    }
    c.save();c.translate(w/2,h/2);c.scale(64,64)
    c.lineWidth=.064;c.strokeStyle='#f5f4df';c.fillStyle=accent
    c.beginPath();c.arc(0,0,length<21?1.25:1.8,0,tau);c.fill();c.stroke()
    c.strokeRect(-7.462,-length/2+.038,14.924,length-.076)
    c.beginPath();c.moveTo(-7.47,0);c.lineTo(7.47,0);c.stroke()
    for(const side of [-1,1]){
      c.save();c.translate(0,side*length/2);c.scale(1,-side)
      c.fillRect(-2.45,.06,4.9,foulDepth-.06)
      c.strokeRect(-2.45,.06,4.9,foulDepth-.06)
      c.beginPath();c.arc(0,foulDepth,1.8,0,Math.PI);c.stroke()
      c.setLineDash([.26,.22]);c.beginPath();c.arc(0,foulDepth,1.8,Math.PI,tau);c.stroke();c.setLineDash([])
      const a=Math.acos(6.6/6.75)
      c.beginPath();c.moveTo(6.6,0);c.arc(0,1.575,6.75,a,Math.PI-a);c.lineTo(-6.6,0);c.stroke()
      c.beginPath();c.arc(0,1.575,1.25,0,Math.PI);c.stroke()
      for(const s of [-1,1])for(const y of [1.75,2.6,3.55,4.5,5.35]){
        c.beginPath();c.moveTo(s*2.45,y);c.lineTo(s*2.61,y);c.stroke()
      }
      c.restore()
    }
    c.restore();grain(c,w,h,rnd,27)
  })
}
function gateTexture(name){
  return paint(1024,208,(c,w,h)=>{
    c.fillStyle=name==='C'?'#11655c':'#144675';c.fillRect(0,0,w,h)
    c.fillStyle='#f4b547';c.fillRect(0,h-10,w,10)
    c.font='bold 105px "PingFang SC",sans-serif'
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#faf9ed'
    c.fillText('篮球场   '+name+'  区',512,85)
    c.font='bold 32px sans-serif';c.fillText('广 东 工 业 大 学     /     G D U T    B A S K E T B A L L',512,165)
  })
}

function enclosure(group,b,line,field,block){
  const {x,width,north,northFence,south,name,ground,gates}=field
  const fenceMap=paint(256,256,c=>{
    c.strokeStyle='#254840';c.lineWidth=2.7
    c.beginPath()
    for(let i=-256;i<=256;i+=32)for(const s of [-1,1]){
      c.moveTo(i,128-128*s);c.lineTo(i+256,128+128*s)
    }
    c.stroke()
  })
  fenceMap.repeat.set(3,2.6)
  const fence=new T.MeshLambertMaterial({map:fenceMap,transparent:true,alphaTest:.07,depthWrite:false,side:T.DoubleSide})
  fence.forceSinglePass=true
  const sign=new T.MeshBasicMaterial({map:gateTexture(name)})
  const netting=[]
  // The north fence sits at the foot of the incline. The short returns
  // climb to the playing surface and meet the two long side fences.
  for(const side of [-1,1]){
    const cx=x+side*(width/2-.4),span=north-northFence
    const at=(f,y)=>[cx,y+(f-1)*ground,northFence+f*span]
    block(cx,northFence+span/2,.12,span)
    for(const y of [.12,1.19,3.45])line(green,at(0,y),at(1,y),.042)
    line(green,at(.5,0),at(.5,3.51),.054)
    netting.push([...at(.5,1.785),span,Math.PI/2,-ground])
  }
  const west=x-width/2+.4,east=x+width/2-.4
  for(const edge of ['north','south','west','east']){
    const front=edge==='north',across=front||edge==='south'
    const openings=edge==='west'&&gates.westPool!=null?[gates.westPool,gates.west]:
      gates[edge]==null?[]:[gates[edge]]
    const at=(t,y)=>across?[t,y-(front?ground:0),front?northFence:south-.4]:[edge==='west'?west:east,y,t]
    const yaw=across?0:Math.PI/2
    const start=across?west:north,end=across?east:south-.4
    for(let i=0;i<=openings.length;i++){
      const a=i?openings[i-1]+3:start,bound=i<openings.length?openings[i]-3:end
      const mid=(a+bound)/2,span=bound-a
      const [cx,,cz]=at(mid,0)
      block(cx,cz,across?span:.12,across?.12:span)
      for(const y of [.12,1.19,3.45])line(green,at(a,y),at(bound,y),.042)
      if(front){
        b('#92948c',...at(mid,.15),span,.31,.25)
        b('#d7d5c9',...at(mid,.33),span,.064,.31)
      }
      const n=Math.ceil(span/4)
      for(let j=0;j<=n;j++){
        const t=a+span*j/n,post=j===0&&a!==start||j===n&&bound!==end
        line(green,at(t,0),at(t,post?4.48:3.51),post?.096:.054)
        if(j<n)netting.push([...at(t+span/n/2,1.785),span/n,yaw])
      }
    }
    for(const gate of openings){
      b(green,...at(gate,4),6.26,1.113,.16,yaw)
      for(const dir of [-1,1]){
        const panel=new T.Mesh(new T.PlaneGeometry(6.13,1.062),sign)
        panel.name=name+'区 · 场门标牌'
        panel.position.set(...at(gate,4))
        panel.rotation.y=yaw+(dir<0?Math.PI:0)
        panel.translateZ(.091);group.add(panel)
      }
    }
  }
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),fence,netting.length),tmp=new T.Object3D()
  netting.forEach(([x,y,z,w,a,rise=0],i)=>{
    tmp.position.set(x,y,z);tmp.scale.set(w,3.33,1);tmp.rotation.y=a;tmp.updateMatrix()
    // At yaw π/2 the local horizontal points north, downhill.
    tmp.matrix.elements[1]=rise
    mesh.setMatrixAt(i,tmp.matrix)
  })
  mesh.name=name+'区 · 菱形围网';group.add(mesh)
}

export function buildCourts(group,venues=fields){
  const {box:b,line,done}=boxKit(group,10)
  const boxes=[],block=(x,z,w,d)=>boxes.push([x-w/2,z-d/2,x+w/2,z+d/2])
  const hoops=[],cord=[],leaves=[],rnd=randomSource(411)
  const glass=new T.MeshPhongMaterial({color:0xa5d9e0,transparent:true,opacity:.21,depthWrite:false})
  const white='#edf4f0',orange='#e76525'
  function basket(x,z,side,pole,horizontal=false){
    // Work along the long axis of the court, swapping axes for the north
    // court so the board, supports, rim and net all face the painted key.
    const point=([u,y,v])=>horizontal?[v,y,u]:[u,y,v]
    const panel=horizontal?(color,u,y,v,w,h,d)=>b(color,v,y,u,d,h,w):b
    const brace=horizontal?(color,a,b,r)=>line(color,point(a),point(b),r):line
    const back=z+.375*side
    panel(glass,x,3.515,back,1.806,1.07,.027)
    for(const s of [-1,1]){
      panel(board,x+s*.902,3.515,back,.052,1.128,.057)
      panel(board,x,3.515+s*.534,back,1.807,.052,.057)
      panel(white,x+s*.294,3.278,back-side*.029,.038,.456,.028)
      panel(white,x,3.278+s*.21,back-side*.029,.616,.037,.028)
      brace(blue,[x+.764*s,4.023,back],[x,3.005,pole-side*.61],.033)
      brace(blue,[x+.764*s,3.008,back],[x,3.036,pole-side*.61],.042)
    }
    brace(blue,[x,2.228,pole],[x,2.949,pole-side*.67],.097)
    brace(blue,[x,2.949,pole-side*.66],[x,2.949,back],.097)
    brace(dark,[x,1.721,pole],[x,2.951,pole-side*1.24],.037)
    panel(orange,x,HEIGHT-.027,z+side*.286,.134,.068,.201)
    hoops.push(point([x,HEIGHT,z]))
    const vertex=(i,k)=>point([x+Math.cos(i*tau/12)*(RIM-k*.019),HEIGHT-.11*k,z+Math.sin(i*tau/12)*(RIM-k*.019)])
    for(let k=0;k<4;k++)for(let i=0;i<12;i++){
      for(const dir of [-1,1])cord.push(...vertex(i+k*.5,k),...vertex(i+k*.5+dir*.5,k+1))
      if(k===3)cord.push(...vertex(i,k+1),...vertex(i+1,k+1))
    }
  }
  for(const field of venues){
    const {name,x,z,width,depth,columns,pitch}=field
    if(field.practice){
      // One transverse court and two parallel courts share an apron.
      b('#35488b',x,-.079,z,width,.222,depth)
      const paints=new Map()
      for(const [dx,dz,length,horizontal] of field.practice){
        if(!paints.has(length))paints.set(length,new T.MeshLambertMaterial({
          map:typeof document==='undefined'?null:courtMap(name,length),polygonOffset:true,polygonOffsetUnits:-2
        }))
        const cx=x+dx,cz=z+dz
        b(paints.get(length),cx,SURFACE-.01,cz,15,.02,length,horizontal?Math.PI/2:0)
        for(const side of [-1,1]){
          const offset=side*(length/2+1)
          const px=horizontal?cx+offset:cx,pz=horizontal?cz:cz+offset
          line(blue,[px,.03,pz],[px,2.276,pz],.122)
          line(dark,[px,.03,pz],[px,.22,pz],.16)
          block(px,pz,.38,.38)
          const rim=side*(length/2-1.575)
          if(horizontal)basket(cz,cx+rim,side,px,true)
          else basket(cx,cz+rim,side,pz)
        }
      }
      continue
    }
    const elevated=name==='A'
    const paper=elevated?'#3cafa4':name==='C'?'#299a83':'#41b1a1'
    if(elevated){
      for(const [w,e,n,s] of aRows)b(paper,(w+e)/2,-.079,(n+s)/2,e-w,.222,s-n)
      // Keep both lamps clear of the backboard posts on the last baseline.
      for(const px of [trackRoof.west+2.4,trackRoof.west+trackRoof.width+4]){
        const pz=trackRoof.north-.82
        line(white,[px,.04,pz],[px,10.25,pz],.115)
        b('#b6c1c2',px,.26,pz,.5,.5,.5)
        b(white,px,10.24,pz,2.15,.105,.1)
        for(const d of [-.68,.68])b('#fcfcf2',px+d,10.27,pz-.12,.71,.18,.4)
        block(px,pz,.5,.5)
      }
    }else{
      b(paper,x,-.079,(field.north+field.south)/2,width,.222,depth)
      enclosure(group,b,line,field,block)
    }
    if(name==='B'){
      // Small red sideline shelters on the apron behind the baseline.
      for(const cx of [x-2*pitch,x+2*pitch]){
        const cz=field.north+4.3
        for(const dx of [-1.98,1.98])for(const dz of [-1.29,1.29]){
          line(board,[cx+dx,0,cz+dz],[cx+dx,2.45,cz+dz],.042)
          block(cx+dx,cz+dz,.09,.09)
        }
        for(const dir of [-1,1]){
          const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),dir*.36)
          b('#ed2533',cx,2.72,cz+dir*.73,4.42,.085,1.59,q)
          b('#c6192c',cx,2.36,cz+dir*1.47,4.42,.2,.055)
        }
        b(board,cx,.49,cz,3.66,.12,.52)
        for(const dx of [-1.43,1.43])b(iron,cx+dx,.26,cz,.11,.46,.43)
        block(cx,cz,3.66,.52)
      }
    }
    // Cap each outer row at regulation length. The extra strip behind
    // B's north baskets is the sideline apron along the gallery wall.
    const spacing=elevated?16:17
    const surfaces=new Map()
    const rows=[-1,0,1].map(side=>{
      const size=elevated||side===0?28:Math.min(28,(side<0?z-field.north:field.south-z)-19.8)
      // The paint sits only 12 mm above the apron. Keep it visible when
      // the aerial camera cannot resolve that separation in the depth buffer.
      if(!surfaces.has(size))surfaces.set(size,new T.MeshLambertMaterial({
        map:courtMap(name,size),polygonOffset:true,polygonOffsetUnits:-2
      }))
      return {side,size,material:surfaces.get(size)}
    })
    for(let j=0;j<columns;j++){
      const cx=x+(j-(columns-1)/2)*pitch
      for(const {side,size,material} of rows){
        const cz=z+side*(spacing+size/2)
        const painted=!elevated||cx>aRows[side+1][0]
        if(painted)b(material,cx,SURFACE-.01,cz,15,.02,size)
        if(!side)continue
        // Each baseline has its own frame. Keep a clear aisle even in
        // the narrower two-metre gap on A's staggered terrace.
        const setback=elevated?.52:.85
        const inner=z+side*(14+setback)
        const outer=z+side*(spacing-setback)
        const end=z+side*(spacing+size+(elevated?1:1.5))
        for(const pole of painted?[inner,outer,end]:[inner]){
          line(blue,[cx,.03,pole],[cx,2.276,pole],.122)
          line(dark,[cx,.03,pole],[cx,.22,pole],.16)
          block(cx,pole,.374,.374)
        }
        basket(cx,z+side*OFFSET,side,inner)
        if(!painted)continue
        basket(cx,z+side*(spacing+1.575),-side,outer)
        basket(cx,z+side*(spacing+size-1.575),side,end)
      }
    }
    for(let j=0;j<columns-1;j++){
      const cx=x+(j-(columns-2)/2)*pitch
      if(cx===x)continue // preserve the central aisle
      for(const sign of [-1,1]){
        for(const gap of [10.5,30]){
          if(elevated&&cx<aRows[0][0]&&sign<0&&gap>14)continue
          const cz=z+sign*gap
          line(green,[cx,0,cz],[cx,8.9,cz],.079)
          line(iron,[cx,0,cz],[cx,.25,cz],.21)
          block(cx,cz,.41,.41)
          for(const dir of [-1,1]){
            line(green,[cx,8.33,cz],[cx+dir*.62,8.59,cz],.046)
            b(iron,cx+dir*.72,8.55,cz,.554,.171,.39)
            b('#fff4ce',cx+dir*.72,8.456,cz,.491,.031,.347)
          }
        }
        const cz=z+sign*6.61
        b('#d9d2bd',cx,.462,cz,.49,.112,1.98)
        for(const dir of [-1,1])b('#908f81',cx,.238,cz+.779*dir,.426,.41,.214)
        block(cx,cz,.49,1.99)
        if(name==='C')for(const offset of [3.25,14,20.3,25.1,34.6]){
          const zz=z+sign*offset
          b('#e9b63c',cx,.31,zz,1.08,.54,1.08)
          b('#ffdc75',cx,.58,zz,1.18,.11,1.18)
          b('#615634',cx,.645,zz,.98,.04,.98)
          const h=1.48+rnd()*.55
          line('#7b633a',[cx,.63,zz],[cx,h,zz],.087)
          for(let i=0;i<12;i++){
            const a=i*2.4,dx=Math.sin(a),dz=Math.cos(a),up=.28+rnd()*.49
            const elbow=[cx+dx*.48,h+up,zz+dz*.48]
            line('#669436',[cx,h,zz],elbow,.068)
            line('#87ac3b',elbow,[cx+dx*.94,h+up-.36,zz+dz*.94],.089)
            leaves.push([cx+.24*dx,.75+rnd()*.21,zz+.24*dz])
          }
          block(cx,zz,1.18,1.18)
        }
      }
    }
  }
  done()
  if(leaves.length){
    const shrubs=new T.InstancedMesh(new T.IcosahedronGeometry(.258,0),new T.MeshLambertMaterial(),leaves.length)
    leaves.forEach(([x,y,z],i)=>{
      shrubs.setMatrixAt(i,new T.Matrix4().makeRotationY(rnd()*tau).setPosition(x,y,z))
      shrubs.setColorAt(i,new T.Color(y<.68?0x426329:rnd()<.5?0x869938:0x678632))
    })
    shrubs.name='球场绿篱';group.add(shrubs)
  }
  const rims=new T.InstancedMesh(new T.TorusGeometry(RIM,.014,8,36),new T.MeshLambertMaterial({color:orange}),hoops.length)
  hoops.forEach(([x,y,z],i)=>rims.setMatrixAt(i,new T.Matrix4().makeRotationX(Math.PI/2).setPosition(x,y,z)))
  rims.name='标准高度篮筐';group.add(rims)
  const net=new T.BufferGeometry()
  net.setAttribute('position',new T.Float32BufferAttribute(cord,3))
  const strands=new T.LineSegments(net,new T.LineBasicMaterial({color:0xfff9ea}))
  strands.name='交织篮网';group.add(strands)
  const blocked=(x,z,r=.23)=>boxes.some(([l,n,h,s])=>x>l-r&&x<h+r&&z>n-r&&z<s+r)
  return {blocked, ...animateBasket(hoops,rims,net.attributes.position)}
}

// The rear edge stays on the bracket. Use the same transform for the ring,
// the top row of knots and the gripping hands.
export function rimFrame(matrix,{x,z,side},angle){
  return matrix.makeRotationX(Math.PI/2-side*angle)
    .setPosition(x,HEIGHT-RIM*Math.sin(angle),z+side*RIM*(1-Math.cos(angle)))
}

function animateBasket(hoops,rims,positions){
  const length=positions.array.length/hoops.length
  const rest=new T.Matrix4()
  let index=-1,start,knots
  function upload(){
    rims.instanceMatrix.addUpdateRange(index*16,16)
    rims.instanceMatrix.needsUpdate=true
    positions.addUpdateRange(start,length)
    positions.needsUpdate=true
  }
  function resetBasket(){
    if(index<0)return
    rims.setMatrixAt(index,rest)
    positions.array.set(knots,start)
    upload()
    index=-1
  }
  function moveBasket(rim,matrix,t){
    if(t>=1.1)return resetBasket()
    if(index<0){
      index=hoops.findIndex(([x,,z])=>Math.abs(x-rim.x)<.001&&Math.abs(z-rim.z)<.001)
      if(index<0)return
      start=index*length
      knots=positions.array.slice(start,start+length)
      rims.getMatrixAt(index,rest)
    }
    rims.setMatrixAt(index,matrix)
    const e=matrix.elements
    // The ball opens successive rows. The loose hem trails the top knots
    // and swings back after the ball has cleared the net.
    for(let j=0;j<length;j+=3){
      const x=knots[j]-rim.x,z=knots[j+2]-rim.z
      const depth=HEIGHT-knots[j+1],v=T.MathUtils.clamp(depth/.44,0,1)
      const age=Math.max(0,t-v*.085)
      const wave=v*Math.exp(-4.6*age)*Math.sin(19*age)
      const open=1+v*.47*Math.exp(-((age-.055)**2)/.003)*Math.min(1,age*35)
      positions.setXYZ((start+j)/3,rim.x+x*open+.052*wave,
        e[13]+e[5]*z-depth-.116*wave,e[14]+e[6]*z*open+rim.side*.079*wave)
    }
    upload()
  }
  return {moveBasket,resetBasket}
}
