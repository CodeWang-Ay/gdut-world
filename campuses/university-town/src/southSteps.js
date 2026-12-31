import * as T from 'three'
import {boxKit,paint,grain,randomSource,stone} from './materials.js'
import {buildTrees} from './trees.js'
import {inscription} from './southInscription.js'
import {plazaStone,plazaTint} from './southPaving.js'
import {rockX} from './southPlazaGrid.js'
import {stepWest as west,stepHead as north,stepFoot as foot,stepCuts as cuts,plazaFloor as floor,plazaBands,onForecourt,plazaEdge} from './southPlazaPlan.js'
export {west as stepWest}

const east=cuts.at(-1),top=4.6
const run=14/3,landing=1.5,rise=(top-floor)/3
const clamp=T.MathUtils.clamp

// The landing bands break the long rise into three flights. The collision
// surface follows the same profile without a camera jolt at every nosing.
function walkY(z){
  if(z>=foot)return floor
  let y=floor
  for(let k=0;k<3;k++)y+=rise*clamp((foot-z-k*(run+landing))/run,0,1)
  return y
}

export function stepHeight(x,z){
  if(z>=foot||x>east)return onForecourt(x,z)?floor:null
  if(x<cuts[0]||z<north)return null
  return walkY(z)
}

export function plazaPaving(){
  const positions=[],uv=[],indices=[],colors=[]
  for(const [i,band] of plazaBands.entries()){
    const tint=plazaTint(i)
    const idx=positions.length/3
    for(const [x,z] of band){
      positions.push(x,floor,z);uv.push((x-west)/9.5,(foot-z)/6.5)
      colors.push(tint.r,tint.g,tint.b)
    }
    // The strip at the bend contains an extra corner of the perimeter fence.
    for(let j=2;j<band.length;j++)indices.push(idx,idx+j-1,idx+j)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
}

function forecourt(group){
  const map=stone(plazaStone,10,.086)
  const mesh=new T.Mesh(plazaPaving(),new T.MeshLambertMaterial({map,vertexColors:true}))
  mesh.name='南门广场 · 拼色花岗岩';mesh.receiveShadow=true
  group.add(mesh)
}

// Read the red part of the campus seal as a planting mask. Darken the
// existing leaves so their grain continues through the lettering.
function plantSeal(map){
  const icon=document.querySelector('link[rel="icon"]')
  if(!icon)return
  const image=new Image()
  image.onload=()=>{
    const mask=document.createElement('canvas')
    mask.width=mask.height=555
    const ctx=mask.getContext('2d')
    ctx.drawImage(image,0,0,555,555)
    const pixels=ctx.getImageData(0,0,555,555),d=pixels.data
    for(let i=0;i<d.length;i+=4){
      d[i+3]*=clamp((d[i]-d[i+1])/170,0,1)
      d[i]=25;d[i+1]=58;d[i+2]=16
    }
    ctx.putImageData(pixels,0,0)
    const c=map.image.getContext('2d')
    // Correct for the non-square atlas tile and the incline of the bed.
    const aspect=960/640*(cuts[2]-cuts[1]-.49)/Math.hypot(16.59,top-floor)
    const width=Math.min(274,312/aspect),height=width*aspect
    c.save()
    c.globalAlpha=.79
    c.shadowColor='#192d0d88';c.shadowOffsetY=2;c.shadowBlur=2
    c.drawImage(mask,320-width/2,771-height/2,width,height)
    c.restore()
    map.needsUpdate=true
  }
  image.src=icon.href
}

// A single atlas holds three clipped hedges. In plan, the lime shrubs
// change to a burgundy band and a darker topiary bed towards the street.
function planting(group,rnd){
  const tile=640
  const map=paint(tile*3,960,(c,w,h)=>{
    c.fillStyle='#bbb534';c.fillRect(0,0,w,343)
    c.fillStyle='#78434b';c.fillRect(0,343,w,235)
    c.fillStyle='#63912d';c.fillRect(0,578,w,h-578)
    for(let k=0;k<73000;k++){
      const x=rnd()*w,y=rnd()*h
      const colors=y<343?['#f6da3c','#dbda49','#85902d']:y<578?
        ['#ae586a','#542d43','#905365']:['#9cc82a','#8ca730','#3f7027']
      c.fillStyle=colors[k%3];c.fillRect(x,y,1+rnd()*5,2+rnd()*5)
    }
    for(let j=0;j<3;j++){
      const x=tile*(j+.5)
      const ramp=c.createLinearGradient(x-tile/2,0,x+tile/2,0)
      for(const [t,a] of [[0,.56],[.049,.04],[.951,.04],[1,.56]])ramp.addColorStop(t,'rgba(23,35,15,'+a+')')
      c.fillStyle=ramp;c.fillRect(x-tile/2,0,tile,h)
    }
    c.save()
    c.fillStyle='#345a18'
    c.shadowColor='#18290cd4';c.shadowOffsetY=12;c.shadowBlur=9
    c.textAlign='center';c.textBaseline='middle'
    c.font='bold 148px "STKaiti","Kaiti SC","PingFang SC",sans-serif'
    c.fillText('广东工业大学',960,753,566)
    c.restore()
    grain(c,w,h,rnd,39)
  })
  plantSeal(map)
  const pos=[],uv=[],idx=[]
  const nx=32,nz=56
  for(let k=0;k<3;k++){
    const a=cuts[2*k+1]+.245,b=cuts[2*k+2]-.245
    const base=pos.length/3
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/nz,z=north+.17+v*16.59
      const seam=Math.min(Math.abs(v-.36),Math.abs(v-.6))
      const bevel=Math.max(0,1-Math.min(u,1-u,v,1-v)*28)
      const y=top-(top-floor)*v+.852-bevel*.154-Math.max(0,.14-6*seam)+rnd()*.088
      pos.push(a+(b-a)*u,y,z)
      uv.push((k+.003+.994*u)/3,1-v)
      if(i&&j){
        const n=base+j*(nx+1)+i
        idx.push(n-nx-2,n-1,n,n-nx-2,n,n-nx-1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  const carpet=new T.Mesh(g,new T.MeshLambertMaterial({map}))
  carpet.name='南门广场 · 彩叶花坛';group.add(carpet)
}

// A tapered, asymmetrical granite monolith on the east side of the steps.
function granite(group,x,z){
  const rings=[[0,1.43,0],[.84,1.58,-.06],[1.94,1.48,-.13],
    [3.28,1.17,-.22],[4.36,.76,-.27],[5.02,.34,-.36],[5.43,0,-.48]]
  const geo=new T.BufferGeometry(),pos=[],uv=[],indices=[]
  for(let j=0;j<rings.length;j++){
    const [y,r,shift]=rings[j]
    for(let k=0;k<=17;k++){
      const angle=(k%17)*Math.PI*2/17
      const rr=r*(.976+.048*Math.sin(3*angle+.21*j)+.032*Math.cos(7*angle-j))
      const px=shift+rr*Math.cos(angle)
      const py=y+(j&&r ? .095*Math.cos(5*angle+j) : 0)
      pos.push(px,py,rr*.61*Math.sin(angle))
      // Planar projection in metres keeps the brushwork upright as the
      // granite narrows. The other half of the atlas is unlettered stone.
      uv.push((k<=8?2+px:-2-px)/8,py/5.5)
      if(j&&k){
        const n=j*18+k
        indices.push(n-19,n-1,n,n-19,n,n-18)
      }
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  const map=paint(1536,1056,(c,w,h)=>{
    const grainSeed=randomSource(238)
    const stone=c.createLinearGradient(0,0,0,h)
    stone.addColorStop(0,'#e2d7c9');stone.addColorStop(.55,'#cfbfa9');stone.addColorStop(1,'#b89e7c')
    c.fillStyle=stone;c.fillRect(0,0,w,h)
    for(let i=0;i<650;i++){
      const x=grainSeed()*w,y=grainSeed()*h,r=3+grainSeed()**2*124
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,i%2?'#69401c36':'#fff9ec59');g.addColorStop(1,'#bca88a00')
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
    }
    // A dark upper lip and a light lower edge give the painted cuts depth.
    const strokes=new Path2D(inscription)
    c.save()
    c.translate(192*(2-.26),192*(5.5-4.69))
    c.scale(.155,.13)
    c.transform(1,0,-.051,1,0,0)
    c.translate(-8450,-1440)
    for(const [offset,ink] of [[13,'#f6e0c2'],[0,'#591721'],[7,'#a51327']]){
      c.save();c.translate(0,offset);c.fillStyle=ink;c.fill(strokes,'evenodd');c.restore()
    }
    c.restore()
    grain(c,w,h,grainSeed,32)
  })
  const rock=new T.Mesh(geo,new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0035,roughness:.92,side:T.DoubleSide}))
  rock.name='南门广场 · 立石'
  rock.position.set(x,.227,z);group.add(rock)
}

function sculpture(group,b,x,z){
  const vermilion='#b62e22',gold='#f4bc47'
  b('#877667',x,.157,z,6.82,.222,2.43)
  b('#852b21',x,.365,z,6.45,.211,2.13)
  b(vermilion,x,.672,z,5.86,.419,1.47)
  const wave=new T.Shape()
  wave.moveTo(-2.84,0);wave.bezierCurveTo(-2.14,2.66,-.42,.33,2.91,2.26)
  wave.quadraticCurveTo(2.63,1.57,2.47,0);wave.closePath()
  const sheet=new T.Mesh(new T.ExtrudeGeometry(wave,{depth:.24,bevelSize:.045,bevelThickness:.045,bevelSegments:3}),
    new T.MeshStandardMaterial({color:'#d73721',roughness:.42,metalness:.22}))
  sheet.position.set(x,.826,z-.18);group.add(sheet)
  const arc=new T.Mesh(new T.TorusGeometry(1.748,.09,10,48,Math.PI),
    new T.MeshStandardMaterial({color:gold,metalness:.32,roughness:.4}))
  arc.position.set(x-.525,.959,z-.367);group.add(arc)
  const map=paint(1024,256,(c,w,h)=>{
    c.fillStyle='#ffe9a9';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 147px "STKaiti","Kaiti SC","PingFang SC",sans-serif'
    c.shadowColor='#792214';c.shadowOffsetY=7;c.fillText('广东工业大学',w/2,h/2,948)
  })
  const name=new T.Mesh(new T.PlaneGeometry(5.03,1.23),new T.MeshBasicMaterial({map,alphaTest:.4}))
  name.position.set(x,1.34,z+.139);group.add(name)
}

export function buildSouthSteps(group){
  const plaza=new T.Group()
  plaza.name='南门广场 · 花坛与大阶梯';group.add(plaza)
  const {box:b,line,done}=boxKit(plaza,10)
  const rng=randomSource(1683),solids=[]
  const block=(x,z,w,d)=>solids.push([x-w/2,x+w/2,z-d/2,z+d/2])
  forecourt(plaza)
  const rail='#f4f2e7',rim='#d5c9b6',facing='#9f9b93',hedge='#526d29'
  const tread=new T.MeshLambertMaterial({map:stone('#d5d1c8',12,.07)})
  const tiles=(cuts[1]-cuts[0])/5.8
  tread.map.repeat.set(tiles,1/12)
  const plate=new T.MeshLambertMaterial({map:stone('#e2ddd3',10,.084)})
  plate.map.repeat.set(tiles,.3)
  const leafMap=paint(512,128,(c,w,h)=>{
    const rnd=randomSource(687),shade=c.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#6a972a');shade.addColorStop(1,'#2f4418')
    c.fillStyle=shade;c.fillRect(0,0,w,h)
    for(let j=0;j<5200;j++){
      c.fillStyle=j%3?'#b9d33b45':'#213b1666'
      c.fillRect(rnd()*w,rnd()*h,2+rnd()*3,rnd()*4+2)
    }
    grain(c,w,h,rnd,14)
  })
  leafMap.repeat.x=4
  const leafFace=new T.MeshLambertMaterial({map:leafMap})
  // The rail line follows both landings without projecting into the upper square.
  function handrail(x,outer){
    const a=north+.072,d=foot-.072
    const joints=[a,north+run,north+run+landing,foot-run-landing,foot-run,d]
    for(let j=0;j<joints.length-1;j++){
      const u=joints[j],v=joints[j+1]
      for(const h of outer?[.24,.46,.68,.91]:[.91])
        line(rail,[x,walkY(u)+h,u],[x,walkY(v)+h,v],h===.91?.048:.032)
      const count=Math.ceil((v-u)/1.55)
      for(let k=0;k<count;k++){
        const z=u+(v-u)*k/count,y=walkY(z)
        line(rail,[x,y-.093,z],[x,y+.94,z],.042)
        line(facing,[x,y-.064,z],[x,y+.042,z],.067)
      }
    }
    line(rail,[x,floor,d],[x,walkY(d)+.94,d],.042)
    block(x,(a+d)/2,.112,d-a)
  }
  // Finish the gap between the road-side guard and the first paving band.
  // Keep the curb separate so the four stair widths remain identical.
  const kerb=cuts[0]-west
  block(west+kerb/2,(north+foot)/2,kerb,foot-north)
  for(let k=0;k<cuts.length-1;k++){
    const left=cuts[k],right=cuts[k+1],cx=(left+right)/2,w=right-left
    if(k%2){
      block(cx,(north+foot)/2,w,foot-north)
      // Stepped retaining walls support the continuous sloping planting.
      for(let j=0;j<38;j++){
        const z=north+(j+.5)*17/38,h=top-(j+.5)*(top-floor)/38+.686
        b(hedge,cx,h*.5,z,w-.49,h,17/38)
        for(const x of [left+.131,right-.131])
          b(rim,x,(h-.26)/2,z,.262,h-.26,17/38)
      }
      b(leafFace,cx,.418,foot-.024,w-.484,.741,.072)
      for(const x of [left+.115,right-.115])handrail(x,true)
      continue
    }
    for(let j=0;j<3;j++){
      const base=foot-(run+landing)*j
      for(let n=0;n<10;n++){
        const z=base-(n+.5)*run/10,y=walkY(z)
        b(facing,cx,y/2-.026,z,w,y-.052,run/10)
        b(tread,cx,y-.026,z,w,.052,run/10)
        b('#6c6a62',cx,y+.003,z+.184,w-.104,.007,.023)
        if(k===0)b(rim,west+kerb/2,(y+.08)/2,z,kerb,y+.08,run/10)
      }
      if(j<2){
        const z=base-run-landing/2,y=walkY(z)
        b(facing,cx,y/2-.041,z,w,y-.082,landing)
        b(plate,cx,y-.041,z,w,.082,landing)
        if(k===0)b(rim,west+kerb/2,(y+.08)/2,z,kerb,y+.08,landing)
      }
    }
    for(const f of w>9?[1/3,2/3]:[.5])handrail(left+f*w,false)
    if(k===0||k===6){
      const x=k===0?west+.135:east-.135
      handrail(x,true)
      block(x,(north+foot)/2,.31,foot-north)
    }
  }
  planting(plaza,rng)
  const trees=[],shrubs=[]
  const shadeMap=paint(256,256,c=>{
    const g=c.createRadialGradient(128,128,0,128,128,128)
    g.addColorStop(0,'#2021146c');g.addColorStop(.47,'#1a221636');g.addColorStop(1,'#1e2e1800')
    c.fillStyle=g;c.fillRect(0,0,256,256)
  })
  const shade=new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false})
  // Frame the flights with planting and leave clear paths through their centres.
  for(const [x,z,h] of [[1261,1140,8.8],[cuts[3]+3,1144.2,7.3],[cuts[4]-3,1150.5,8.2],
    [east-3,1143.3,8.6],[west+2.3,1150.5,7.6],[1260,1159.6,8.3],[cuts[6]+3,1154,7.2]]){
    trees.push({x,z,y:.091,h,pale:true,seed:Math.round(x*61+z*3),distant:true})
    b('#786749',x,.146,z,2.55,.182,2.55)
    for(const s of [-1,1]){
      b(rim,x+s*1.299,.176,z,.177,.268,2.756)
      b(rim,x,.176,z+s*1.297,2.415,.268,.174)
    }
    for(let k=0;k<13;k++){
      const a=k*2*Math.PI/13
      shrubs.push({x:x+Math.sin(a)*.892,z:z+Math.cos(a)*.892,h:.54+rng()*.27,y:.19})
    }
    b(shade,x+1.31,.057,z-1,9,.005,8)
    block(x,z,2.77,2.77)
  }
  buildTrees(plaza,trees,shrubs)
  b('#ac8a70',rockX,.147,1137,4.52,.21,3.49)
  granite(plaza,rockX,1137)
  b(shade,rockX+.8,.059,1136.4,6.4,.005,4.99)
  block(rockX,1137,4.52,3.49)
  sculpture(plaza,b,1284,1150.3)
  b(shade,1285,.059,1150.1,9.3,.005,5.72)
  block(1284,1150.3,6.82,2.43)
  done()
  return {
    height:stepHeight,
    blocked(x,z,r=.23){
      if(x<west-r||x>east+r||z<north-r||z>plazaEdge(west)+r)return false
      return solids.some(([l,h,a,b])=>x>l-r&&x<h+r&&z>a-r&&z<b+r)
    }
  }
}
