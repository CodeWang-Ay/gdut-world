import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'

const {sin,cos,PI,abs}=Math
const smooth=T.MathUtils.smoothstep

// One repeat is one padded cell. The dark pinholes and thread straddle
// its boundary, where the mesh is compressed by the quilting stitches.
function cotton(){
  return paint(384,384,(c,w,h)=>{
    const rng=randomSource(3187)
    c.fillStyle='#fffdf6'
    c.fillRect(0,0,w,h)
    for(let k=0;k<2;k++){
      for(let x=0;x<w;x+=3){
        c.fillStyle='rgba(121,109,97,'+(.025+.058*rng())+')'
        c.fillRect(x,0,1,h)
      }
      for(const x of [0,w]){
        const g=c.createLinearGradient(x-8,0,x+8,0)
        g.addColorStop(0,'#58453100')
        g.addColorStop(.5,'#63544785')
        g.addColorStop(1,'#58453100')
        c.fillStyle=g;c.fillRect(x-8,0,16,h)
        for(let y=0;y<h;y+=8){
          c.fillStyle='#fffef2';c.fillRect(x-1,y,2,6)
          c.fillStyle='#796e63';c.fillRect(x-1,y+6,2,1)
        }
      }
      c.translate(w,0);c.rotate(PI/2)
    }
    grain(c,w,h,rng,11)
  })
}

export function buildQuilt(){
  const group=new T.Group()
  group.name='阳台 · 晒棉被'
  const cols=160,rows=126,stride=cols+1,layer=stride*(rows+1)
  const position=[],uv=[],color=[],index=[]
  const radius=.074,arc=radius*PI/2,panelLength=.2966,panelWidth=.2635
  const G=x=>Math.exp(-x*x)
  function vertex(x,y,z,u,v,shade){
    position.push(x,y,z);uv.push(u,v)
    color.push(shade,shade,shade)
  }
  // Unroll the cloth in the direction across the rail. A circular crown
  // joins two vertical drops tangentially, with room for the lower tubes.
  for(let j=0;j<=rows;j++){
    const v=j/18,s=(v-3.5)*panelLength
    const angle=T.MathUtils.clamp(s/radius,-PI/2,PI/2)
    const drop=Math.max(0,abs(s)-arc)
    const loose=smooth(drop,0,.7),hem=smooth(drop,.65,.98)
    const rim=G((.96-drop)/.033)
    for(let i=0;i<=cols;i++){
      const u=i/20,t=(u-4)*panelWidth
      const edge=G((4*panelWidth-abs(t))/.035)
      const seamU=G((u-Math.round(u))/.083)
      const seamV=G((v-Math.round(v))/.081)
      const tuck=Math.max(seamU,seamV,rim,edge)
      // Gentle shear of the sewn grid. Folds fan out from the crown and
      // change direction as the loose hem bunches on the balcony sill.
      const z=t+.011*sin(6*s+5*t)+.008*sin(12*s-4*t)*loose+.012*sin(18*s)*edge
      const drift=.014*sin(11*t+3*s)+.008*sin(22*t-6*s)+.008*sin(6*t+7*s)
      const a=39*z+3*s+1.5*sin(11*t-2*s)
      const b=72*z+6*s+1.4*sin(8*z+4*s)
      const vertical=.015*sin(a)+.007*cos(b)+.003*sin(101*z+13*s+sin(a))
      const diagonal=.004*sin(47*z-37*s+3*cos(13*t+5*s))+.002*sin(64*z+59*s+sin(b))
      const gathers=.014*sin(66*(drop-drift)+sin(9*z))+.007*cos(91*drop+19*z)
      const fold=(.46+.54*smooth(drop,0,.24))*
        ((1-.67*hem)*vertical+diagonal+hem*gathers*.93)
      const puff=.008*Math.sqrt(abs(sin(PI*u)*sin(PI*v)))
      const pinched=.015*tuck+.006*Math.min(seamU,seamV)
      const inside=.058+(.018+.014*sin(16*z+7*s))*smooth(drop,0,.38)+.034*hem
      const thickness=Math.max(.012,.044+.009*loose+puff-pinched+fold)
      const r=inside+thickness
      const sag=smooth(drop,0,.32)*(drift+.018*sin(4*t-5*s))+.013*hem*sin(26*t)+hem*(.044+.043*sin(15*t)+.025*cos(21*t))
      const y=1.145-drop+sag
      const shade=(1-.18*hem-.085*loose)*(1-.15*tuck+fold*4.1)
      vertex(r*sin(angle),y+r*cos(angle),z,u,v,shade)
    }
  }

  // Derive the lining from the outer skin, pinching the edges into a
  // narrow bound hem. Keep its radius clear of the 56 mm steel handrail.
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const k=j*stride+i,s=(j/18-3.5)*panelLength
    const a=T.MathUtils.clamp(s/radius,-PI/2,PI/2)
    const drop=Math.max(0,abs(s)-arc)
    const z=position[3*k+2],y=position[3*k+1]
    const r=.058+(.018+.014*sin(16*z+7*s))*smooth(drop,0,.38)+.034*smooth(drop,.65,.98)
    const surface=abs(a)<PI/2?1.145+r*cos(a):y
    vertex(r*sin(a),surface,z,i/20,j/18,.54+.05*cos(21*z+4*s))
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=j*stride+i,b=a+1,c=a+stride,d=c+1
    index.push(a,b,c,c,b,d)
    index.push(layer+a,layer+c,layer+b,layer+c,layer+d,layer+b)
  }
  // A continuous rounded welt seals the two layers along all four edges.
  const border=[]
  for(let i=0;i<cols;i++)border.push(i)
  for(let j=0;j<rows;j++)border.push(j*stride+cols)
  for(let i=cols;i>0;i--)border.push(rows*stride+i)
  for(let j=rows;j>0;j--)border.push(j*stride)
  const start=position.length/3
  border.forEach((k,i)=>{
    const x=(position[3*k]+position[3*(layer+k)])*.5
    const y=(position[3*k+1]+position[3*(layer+k)+1])*.5
    const end=k<stride||k>=rows*stride
    const dz=k%stride===0 ? -.009 : k%stride===cols ? .009 : 0
    vertex(x,y-(end ? .009 : 0),position[3*k+2]+dz,uv[k*2],uv[k*2+1],.83)
    const next=(i+1)%border.length,n=border[next],p=start+i,q=start+next
    index.push(k,p,n,n,p,q,p,k+layer,q,q,k+layer,n+layer)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeVertexNormals()
  const m=new T.MeshStandardMaterial({map:cotton(),vertexColors:true,roughness:.97})
  const quilt=new T.Mesh(g,m)
  quilt.castShadow=quilt.receiveShadow=true
  quilt.name='暖白绗缝棉被'
  group.add(quilt)
  return group
}

export function buildDryingRack(){
  const group=new T.Group()
  group.name='阳台 · 折叠晾衣架'
  const steel=0xe0e6e6,cap=0x435861,hinge=0x819499
  const tubes=[],axis=new T.Vector3(0,1,0),tmp=new T.Object3D()
  function pipe(a,b,r,color=steel){
    const from=new T.Vector3(...a),to=new T.Vector3(...b)
    const dir=to.clone().sub(from)
    tmp.position.lerpVectors(from,to,.5)
    tmp.scale.set(r,dir.length(),r)
    tmp.quaternion.setFromUnitVectors(axis,dir.normalize())
    tmp.updateMatrix()
    tubes.push([tmp.matrix.clone(),new T.Color(color)])
  }
  for(const side of [-1,1]){
    const x=.271*side,z=.689*side
    pipe([x,1,-.691],[x,1,.691],.014)
    pipe([-.27,1,z],[.27,1,z],.013)
    // Offset scissor legs pass on opposite sides of the pivot axle.
    for(const cross of [-1,1]){
      const legX=(.238+.014*cross)*side
      pipe([legX,.021,-.549*cross],[legX,.978,.549*cross],.012)
      const foot=-.549*cross
      pipe([legX,.020,foot-.052],[legX,.020,foot+.052],.019,cap)
      pipe([legX,.020,foot-.03],[legX,.020,foot+.03],.02,hinge)
      pipe([side*.216,.982,.549*cross],[side*.286,.982,.549*cross],.027,cap)
      pipe([x,1,.549*cross-.036],[x,1,.549*cross+.036],.018,hinge)
      pipe([x,1,.688*cross-.021],[x,1,.688*cross+.021],.018,cap)
    }
    pipe([side*.207,.5,0],[side*.269,.5,0],.029,hinge)
    pipe([side*.266,.5,0],[side*.275,.5,0],.013)
    pipe([-.238,.069,.494*side],[.238,.069,.494*side],.009)
    // Jointed locking struts on the outside of the X frames.
    for(const d of [-1,1]){
      pipe([x,.756,.294*d],[x,.729,0],.0075,hinge)
      pipe([side*.22,.756,.294*d],[side*.279,.756,.294*d],.012,cap)
    }
    pipe([side*.257,.729,0],[side*.284,.729,0],.017,cap)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.067
    pipe([x,1,-.689],[x,1,.689],.006)
    for(const side of [-1,1])pipe([x,1,side*.66],[x,1,side*.684],.008,hinge)
  }
  const g=new T.CylinderGeometry(1,1,1,12)
  const mat=new T.MeshStandardMaterial({metalness:.32,roughness:.27})
  const rack=new T.InstancedMesh(g,mat,tubes.length)
  tubes.forEach(([matrix,color],i)=>{rack.setMatrixAt(i,matrix);rack.setColorAt(i,color)})
  rack.name='不锈钢折叠晾衣架'
  rack.castShadow=rack.receiveShadow=true
  group.add(rack)
  return group
}
