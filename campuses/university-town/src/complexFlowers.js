import * as T from 'three'
import {paint,randomSource} from './materials.js'

const greens=[0x35522a,0x55782e,0x678331,0x7f9834,0x9ba94a]
const shaded=[0x274720,0x314f20,0x405e22,0x4e7326,0x60832d]
const flowers={
  pink:[0xcd2b62,0xec476f,0xf97093,0xff9ca9],
  magenta:[0xaf174d,0xd61b62,0xef3e89,0xff71aa],
  coral:[0xab3329,0xdb473f,0xf55945,0xff9070]
}

// The silhouettes need fine gaps even at the scale of the campus view.
// Three angled sprays and a horizontal crown cost eight triangles per tuft.
function canopy(){
  const positions=[],uv=[],indices=[],rgb=[]
  function quad(corners){
    const i=positions.length/3
    positions.push(...corners.flat())
    uv.push(0,0,1,0,1,1,0,1)
    indices.push(i,i+1,i+2,i+2,i+3,i)
    for(const [,y] of corners){
      const light=2.1+y*1.4
      rgb.push(light,light,light)
    }
  }
  for(let i=0;i<3;i++){
    const a=Math.PI*i/3,u=.56*Math.cos(a),v=.56*Math.sin(a),s=i%2?-.35:.35
    quad([[-u-s*v,-.55,-v+s*u],[u-s*v,-.55,v+s*u],
      [u+s*v,.54,v-s*u],[-u+s*v,.54,-v-s*u]])
  }
  quad([[-.54,.02,.54],[.54,.16,.54],[.54,.16,-.54],[-.54,.02,-.54]])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function bracts(){
  if(typeof document==='undefined')return null
  return paint(128,128,c=>{
    const rnd=randomSource(322)
    c.translate(64,64)
    for(let i=0;i<74;i++){
      const a=i*2.4,r=45*Math.sqrt(1-i/74),s=.67+rnd()*.53
      c.save()
      c.translate(Math.cos(a)*r,Math.sin(a)*r)
      c.rotate(a+(rnd()-.5)*1.38)
      c.scale(s,s)
      const tone=172+rnd()*83
      for(const side of [-1,1]){
        const k=Math.round(tone*(side<0 ? .83 : 1))
        c.fillStyle='rgb('+k+','+k+','+k+')'
        c.beginPath();c.moveTo(-12,0)
        c.bezierCurveTo(-9,side*15,7,side*6,17,0)
        c.fill()
      }
      c.restore()
    }
  })
}

// Short folded bracts and leaves on the surface of a unit clump. One
// geometry serves all the beds, including the tapered ends of the vines.
function sprig(){
  const xyz=[],rgb=[],rnd=randomSource(421)
  const up=new T.Vector3(0,1,0)
  for(let i=0;i<14;i++){
    const h=(i+.5)/7-1,r=Math.sqrt(1-h*h),a=i*2.4
    const axis=new T.Vector3(r*Math.cos(a),h,r*Math.sin(a))
    const tangent=new T.Vector3().crossVectors(axis,up).normalize()
    const normal=new T.Vector3().crossVectors(axis,tangent)
    const base=axis.clone().multiplyScalar(.35)
    const tip=axis.clone().multiplyScalar(.56+rnd()*.13)
    tip.y-=.08
    const mid=base.clone().lerp(tip,.55)
    for(const sign of [-1,1]){
      const edge=mid.clone().addScaledVector(tangent,.13*sign).addScaledVector(normal,.063)
      xyz.push(...base.toArray(),...edge.toArray(),...tip.toArray())
      const light=.97+.26*h+.27*rnd()
      rgb.push(.52,.52,.52,light,light,light,1.34,1.34,1.26)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.computeVertexNormals()
  return geometry
}

// Depth runs outwards from the mounting rail, or from the rear face of
// a freestanding planter on the shaded upper galleries.
export function complexFlowers(group,beds,crowns=[]){
  if(!beds.length)return
  const building=group.name.split(' · ')[0]
  const troughs=[],plants=[],tmp=new T.Object3D(),color=new T.Color()
  const bounds=new T.Box3()
  for(const {x,z,y,length,axis,side,tint,cascade,inset} of beds){
    const alongX=axis==='x',palette=flowers[tint]
    const rnd=randomSource(Math.round(x*257+z*811+y*4153))
    const pick=list=>list[Math.floor(rnd()*list.length)]
    function place(items,c,t,h,d,w,height,depth,angle=0){
      tmp.position.set(x+(alongX?t:side*d),y+h,z+(alongX?side*d:t))
      tmp.rotation.y=(alongX?0:Math.PI/2)+angle
      tmp.scale.set(w,height,depth)
      tmp.updateMatrix()
      items.push([tmp.matrix.clone(),c])
      if(items===plants)bounds.expandByPoint(tmp.position)
    }
    const tuft=(c,t,h,d,w,height,depth)=>place(plants,c,t,h,d,w,height,depth,rnd()*Math.PI)
    if(inset){
      // Low limestone plinth, raised lip and exposed soil behind the rail.
      place(troughs,0x766958,0,.056,.28,length-.08,.112,.48)
      place(troughs,0xc1b49e,0,.331,.28,length,.44,.53)
      place(troughs,0xe1d7c3,0,.552,.28,length,.067,.56)
      place(troughs,0x483c28,0,.59,.28,length-.078,.021,.46)
      const count=Math.ceil(length/.218),step=length/count,phase=rnd()*6.28
      for(let i=0;i<count;i++){
        const t=(i+.32+.36*rnd())*step-length/2
        const wave=Math.sin(2.2*t+phase),h=1.32+wave*.079+.17*rnd()
        tuft(pick(shaded),t,.856,.27,.53,.645,.52)
        tuft(pick(shaded),t-.054,h-.273,.218,.447,.612,.434)
        tuft(pick(shaded),t+.036,h-.237,.446,.391,.461,.38)
        if(rnd()<.18)tuft(pick(greens),t,h-.05,.334,.215,.416,.239)
        // Flowers appear between the leaves, never as a solid band.
        if(palette&&Math.sin(t*2.83+phase)+rnd()>-.51){
          for(let j=0;j<4;j++)
            tuft(pick(palette),t+(rnd()-.5)*.226,h-.181+.225*rnd(),.393+.183*rnd(),.253,.246,.257)
        }
        if(rnd()<.11){
          const n=3+Math.floor(rnd()*3)
          for(let j=0;j<n;j++)
            tuft(pick(shaded),t+.06*Math.sin(j),h-.34-j*.13,.545,.16-j*.016,.234,.157)
        }
      }
      continue
    }
    place(troughs,0xb5a793,0,.63,.265,length,.26,.4)
    place(troughs,0xdfd9c9,0,.77,.265,length+.04,.064,.46)
    const supports=Math.ceil(length/1.6)
    for(let i=0;i<supports;i++){
      const t=length*((i+.5)/supports-.5)
      place(troughs,0x57615c,t,.49,.23,.058,.06,.5)
      place(troughs,0x57615c,t,.69,.037,.058,.45,.06)
    }
    const count=Math.ceil(length/(cascade ? .166 : .27)),step=length/count
    const phase=rnd()*6.28
    for(let i=0;i<count;i++){
      const t=(i+.24+.52*rnd())*step-length/2
      const wave=Math.sin(2.19*t+phase),h=.92+.063*wave+.142*rnd()
      const blooming=palette&&Math.sin(t*2.3+z)+rnd()*.9>(tint==='coral'?-.19:-.59)
      tuft(pick(shaded),t,h-.069,.262,.44,.434,.562)
      tuft(pick(greens),t+.052,h-.146,.483,.337,.441,.373)
      // Pick a local mass colour, then scatter lighter and darker bracts
      // across the crown, face and lower edges of the same spray.
      const base=blooming&&pick(palette)
      const hue=()=>rnd()<.42?base:pick(palette)
      if(blooming){
        tuft(hue(),t-.06,h+.084,.272,.294,.245,.31)
        tuft(hue(),t+.05,h+.014,.487,.31,.309,.324)
        tuft(hue(),t,h-.153,.617,.27,.315,.251)
        if(rnd()<.44){
          const accent=rnd()<.12?0xffdfcf:palette[rnd()<.5?2:3]
          tuft(accent,t+.04,h+.084,.561,.155,.173,.196)
        }
      }
      if(cascade){
        const drape=.38+.14*Math.sin(t*1.47+y)+rnd()*.362
        for(let j=0;j<4;j++){
          const c=blooming&&rnd()>.11?hue():pick(greens)
          const u=t+step*(rnd()-.5),v=h+.043-j*drape/3
          tuft(c,u,v,.592+.151*rnd(),.21+rnd()*.104,.294,.225)
          if(j===1||j===2)
            tuft(blooming?hue():pick(greens),u-.073,v+.046,.729,.16,.18,.166)
        }
      }
      if(rnd()<.38){
        const drop=.27+.781*rnd()**2,bend=(rnd()-.5)*.31
        for(let j=0;j<drop;j+=.125){
          const f=j/drop,w=.214-.096*f
          const u=t+bend*f+.044*Math.sin(j*13+i)
          const c=blooming&&rnd()>.23+.29*f?hue():pick(greens)
          tuft(c,u,h-.32-j,.573+.056*Math.sin(5*j+i),w,.289-.085*f,w*.92)
        }
      }
    }
  }
  // Use the same leaf atlas on the patio trees as on the low hedges.
  // The solid cores carry the shade and the leaf sprays break up the rim.
  const rnd=randomSource(477)
  for(const {x,y,z} of crowns){
    for(let i=0;i<86;i++){
      const a=i*2.4,r=1.38*Math.sqrt(i/86)
      tmp.position.set(x+Math.sin(a)*r,y+.5-.57*r+rnd()*.32,z+Math.cos(a)*r)
      tmp.scale.set(.54,.49,.5)
      tmp.rotation.y=a
      tmp.updateMatrix()
      plants.push([tmp.matrix.clone(),greens[Math.floor(rnd()*greens.length)]])
      bounds.expandByPoint(tmp.position)
    }
  }
  function batch(items,geometry,material,name){
    const mesh=new T.InstancedMesh(geometry,material,items.length)
    items.forEach(([matrix,c],i)=>{
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,color.setHex(c))
    })
    mesh.name=building+' · '+name
    mesh.receiveShadow=true
    return mesh
  }
  const solid=new T.MeshLambertMaterial()
  group.add(batch(troughs,new T.BoxGeometry(),solid,'临湖花箱与托架'))
  const body=batch(plants,canopy(),new T.MeshLambertMaterial({
    map:bracts(),alphaTest:.36,side:T.DoubleSide,vertexColors:true
  }),'露台花簇与垂枝')
  group.add(body)
  // Keep folded leaves out of distant shots and reuse the canopy buffers.
  const detail=new T.InstancedMesh(sprig(),new T.MeshLambertMaterial({
    vertexColors:true,side:T.DoubleSide
  }),plants.length)
  detail.instanceMatrix=body.instanceMatrix
  detail.instanceColor=body.instanceColor
  detail.name=building+' · 近景花叶'
  detail.receiveShadow=true
  const lod=new T.LOD()
  bounds.getCenter(lod.position)
  detail.position.copy(lod.position).negate()
  lod.addLevel(detail,0)
  lod.addLevel(new T.Group(),92,.12)
  group.add(lod)
}
