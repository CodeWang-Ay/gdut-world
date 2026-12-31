import * as T from 'three'
import {boxKit} from './materials.js'
import {landmarkLights} from './landmarkLights.js'
import {westCanteensPlan} from './westDiningPlan.js'
import {westDiningHall} from './westDiningHall.js'
import {westDiningFront} from './westDiningFront.js'

export {westCanteensPlan}

const stone='#e6dcc6',trim='#f2e9d6',roof='#cfc8b7',roofDark='#b7af9c',
  alum='#d7d4ca',louver='#4c5a5e',steel='#8b8578'

function zBand(kit,glass,ox,oz,face,dir,from,to,y,h){
  const {box}=kit,len=to-from,mid=(from+to)/2
  box(glass,ox+mid,y+h/2,oz+face+dir*.05,len,h,.16)
  box(trim,ox+mid,y+h+.07,oz+face+dir*.1,len,.14,.3)
  box(trim,ox+mid,y-.07,oz+face+dir*.1,len,.14,.3)
  box(alum,ox+mid,y+h*.52,oz+face+dir*.15,len,.06,.17)
  const n=Math.max(1,Math.round(len/2.9))
  for(let i=0;i<=n;i++)box(alum,ox+from+len*i/n,y+h/2,oz+face+dir*.16,.1,h,.2)
}

function xBand(kit,glass,ox,oz,face,dir,from,to,y,h){
  const {box}=kit,len=to-from,mid=(from+to)/2
  box(glass,ox+face+dir*.05,y+h/2,oz+mid,.16,h,len)
  box(trim,ox+face+dir*.1,y+h+.07,oz+mid,.3,.14,len)
  box(trim,ox+face+dir*.1,y-.07,oz+mid,.3,.14,len)
  box(alum,ox+face+dir*.15,y+h*.52,oz+mid,.17,.06,len)
  const n=Math.max(1,Math.round(len/2.9))
  for(let i=0;i<=n;i++)box(alum,ox+face+dir*.16,y+h/2,oz+from+len*i/n,.2,h,.1)
}

function skylight(kit,glass,ox,oz,topY,lx,lz,sw,sd){
  const {box}=kit
  box(roofDark,ox+lx,topY+.14,oz+lz,sw+.6,.28,sd+.6)
  box(glass,ox+lx,topY+.3,oz+lz,sw,.08,sd)
  for(const s of [-1,1]){
    box(trim,ox+lx,topY+.38,oz+lz+s*sd/2,sw+.6,.07,.14)
    box(trim,ox+lx+s*sw/2,topY+.38,oz+lz,.14,.07,sd+.6)
  }
  const n=Math.max(1,Math.round(sw/2.6)),m=Math.max(1,Math.round(sd/2.6))
  for(let i=1;i<n;i++)box(alum,ox+lx-sw/2+sw*i/n,topY+.38,oz+lz,.06,.05,sd)
  for(let j=1;j<m;j++)box(alum,ox+lx,topY+.38,oz+lz-sd/2+sd*j/m,sw,.05,.06)
}

function rooftopUnit(kit,glass,ox,oz,topY,lx,lz,w,d){
  const {box,line}=kit
  for(const a of [-1,1])for(const b of [-1,1])box(steel,ox+lx+a*(w/2-.22),topY+.1,oz+lz+b*(d/2-.2),.16,.22,.16)
  box('#c8c9c1',ox+lx,topY+.62,oz+lz,w,1.06,d)
  box('#a9aba4',ox+lx,topY+1.19,oz+lz,w+.06,.1,d+.06)
  box(louver,ox+lx,topY+.7,oz+lz+d/2+.035,w*.84,.62,.05)
  box(louver,ox+lx,topY+.7,oz+lz-d/2-.035,w*.84,.62,.05)
  line(louver,[ox+lx,topY+1.26,oz+lz],[ox+lx,topY+1.34,oz+lz],Math.min(w,d)*.3)
}

function duct(kit,glass,ox,oz,topY,lx,z0,z1,width){
  const {box}=kit,len=z1-z0,mid=(z0+z1)/2
  box(alum,ox+lx,topY+.38,oz+mid,width,.42,len)
  box('#9fa29d',ox+lx,topY+.62,oz+mid,width+.12,.07,len)
  for(let t=z0;t<=z1+.01;t+=Math.max(2.4,len/5))box(trim,ox+lx,topY+.39,oz+t,width+.16,.5,.08)
  for(let t=z0+1.2;t<z1;t+=4)box(steel,ox+lx,topY+.12,oz+t,width*.8,.2,.16)
}

function penthouse(kit,glass,ox,oz,topY,lx,lz,w,d,h){
  const {box}=kit
  box(stone,ox+lx,topY+h/2,oz+lz,w,h,d)
  box(trim,ox+lx,topY+h+.08,oz+lz,w+.5,.16,d+.5)
  box(alum,ox+lx,topY+.9,oz+lz-d/2-.05,1.25,2.25,.1)
  box(louver,ox+lx,topY+.9,oz+lz-d/2-.1,1.02,2.02,.06)
  box(trim,ox+lx,topY+h+.25,oz+lz,1.1,.42,.9)
  box(louver,ox+lx,topY+h+.25,oz+lz+.47,1,.26,.05)
}

function waterTank(kit,glass,ox,oz,topY,lx,lz,r){
  const {box,line}=kit
  for(const a of [-1,1])for(const b of [-1,1])box('#767973',ox+lx+a*r*.7,topY+.5,oz+lz+b*r*.7,.16,1.0,.16)
  box('#b9bcb8',ox+lx,topY+1.0,oz+lz,r*1.7,.12,r*1.7)
  line('#d2d5d2',[ox+lx,topY+1.05,oz+lz],[ox+lx,topY+3.5,oz+lz],r)
  line('#a8aba7',[ox+lx,topY+2.24,oz+lz],[ox+lx,topY+2.4,oz+lz],r+.03)
  line('#c0c3c0',[ox+lx,topY+3.5,oz+lz],[ox+lx,topY+3.82,oz+lz],r*.62)
}

function louvrePanel(kit,ox,oz,face,dir,from,to,y,h,axis='x'){
  const {box}=kit,len=to-from,mid=(from+to)/2,n=Math.max(2,Math.round(h/.32))
  if(axis==='x'){
    box(louver,ox+face+dir*.1,y+h/2,oz+mid,.1,h,len)
    for(let i=0;i<=n;i++)box(alum,ox+face+dir*.16,y+i*h/n,oz+mid,.07,.045,len)
  }else{
    box(louver,ox+mid,y+h/2,oz+face+dir*.1,len,h,.1)
    for(let i=0;i<=n;i++)box(alum,ox+mid,y+i*h/n,oz+face+dir*.16,len,.045,.07)
  }
}

function roundedShape(w,d,r,inset=0){
  const hw=w/2-inset,hd=d/2-inset,rr=Math.max(.01,r-inset)
  const shape=new T.Shape()
  shape.moveTo(-hw,hd)
  shape.lineTo(hw,hd)
  shape.lineTo(hw,-hd+rr)
  shape.absarc(hw-rr,-hd+rr,rr,0,-Math.PI/2,true)
  shape.lineTo(-hw+rr,-hd)
  shape.absarc(-hw+rr,-hd+rr,rr,-Math.PI/2,-Math.PI,true)
  shape.lineTo(-hw,hd)
  return shape
}

function roundedHole(w,d,r,inset){
  const hw=w/2-inset,hd=d/2-inset,rr=Math.max(.01,r-inset)
  const path=new T.Path()
  path.moveTo(-hw,hd)
  path.lineTo(-hw,-hd+rr)
  path.absarc(-hw+rr,-hd+rr,rr,-Math.PI,-Math.PI/2,false)
  path.lineTo(hw-rr,-hd)
  path.absarc(hw-rr,-hd+rr,rr,-Math.PI/2,0,false)
  path.lineTo(hw,hd)
  path.lineTo(-hw,hd)
  return path
}

function annex(kit,glass,x,z,w,d,h){
  const {box}=kit
  box(stone,x,h/2,z,w,h,d)
  zBand(kit,glass,x,z,d/2,1,-w/2,w/2,.55,2.7)
  for(const dir of [-1,1])xBand(kit,glass,x,z,dir*w/2,dir,-d/2,d/2,.55,2.7)
  flatRoof(kit,x,z,w,d,h)
}

function flatRoof({box},x,z,w,d,h){
  box(roof,x,h+.04,z,w+.16,.12,d+.16)
  const p=1.0,t=.4
  box(trim,x,h+p/2,z-d/2+t/2,w,p,t)
  box(trim,x,h+p/2,z+d/2-t/2,w,p,t)
  box(trim,x-w/2+t/2,h+p/2,z,t,p,d-2*t)
  box(trim,x+w/2-t/2,h+p/2,z,t,p,d-2*t)
  box(trim,x,h+p+.06,z-d/2+t/2,w+.18,.12,t+.18)
  box(trim,x,h+p+.06,z+d/2-t/2,w+.18,.12,t+.18)
  box(trim,x-w/2+t/2,h+p+.06,z,t+.18,.12,d-2*t)
  box(trim,x+w/2-t/2,h+p+.06,z,t+.18,.12,d-2*t)
}

function buildThird(scene,kit,glass){
  const plan=westCanteensPlan.third
  const {x,z,w,d,h:H,corner:R}=plan
  const {box,line}=kit
  const roofShape=roundedShape(w,d,R)
  const ringShape=roundedShape(w,d,R)
  ringShape.holes.push(roundedHole(w,d,R,.42))
  const ring=new T.Mesh(new T.ExtrudeGeometry(ringShape,{depth:1,bevelEnabled:false,curveSegments:36}),new T.MeshLambertMaterial({color:trim}))
  ring.rotation.x=-Math.PI/2;ring.position.set(x,H+.04,z);ring.castShadow=ring.receiveShadow=true;scene.add(ring)
  const roofMesh=new T.Mesh(new T.ShapeGeometry(roofShape,36),new T.MeshLambertMaterial({color:roof}))
  roofMesh.rotation.x=-Math.PI/2;roofMesh.position.set(x,H+.06,z);roofMesh.castShadow=roofMesh.receiveShadow=true;scene.add(roofMesh)

  const topY=H+.1
  for(const [lx,lz,sw,sd] of plan.skylights)skylight(kit,glass,x,z,topY,lx,lz,sw,sd)
  for(const [lx,lz,uw,ud] of plan.units)rooftopUnit(kit,glass,x,z,topY,lx,lz,uw,ud)
  for(const [lx,z0,z1,dw] of plan.ducts)duct(kit,glass,x,z,topY,lx,z0,z1,dw)
  const [px,pz,pw,pd,ph]=plan.penthouse
  penthouse(kit,glass,x,z,topY,px,pz,pw,pd,ph)
  const [tx,tz,tr]=plan.tank
  waterTank(kit,glass,x,z,topY,tx,tz,tr)
  louvrePanel(kit,x,z,-w/2,-1,-10,4,4.6,4.5,'x')
  box(steel,x-6.5,H+3.4,z-8,1.4,.25,1.4)
  line(steel,[x-7.2,H,z-8],[x-7.2,H+3.6,z-8],.125)
  line(steel,[x-5.9,H,z-8],[x-5.9,H+3.6,z-8],.125)
}

function buildFourth(scene,kit,glass){
  const plan=westCanteensPlan.fourth
  const {x,z,main}=plan,{box,line}=kit
  const pale='#e4e0d2',metal='#576466'
  const west=x-main.w/2,east=x+main.w/2+2.15,north=z+plan.north-2.5,south=z+plan.south
  const mainTop=main.h+.06
  // Continue the second-floor ceiling over the two open galleries. Only the
  // outside edge drops below the original interior soffit.
  box(roof,(west+east)/2,main.h+.025,(north+south)/2,east-west-.32,.07,south-north-.32)
  box(pale,(west+east)/2,mainTop-.26,north+1.33,east-west-.32,.38,2.34)
  box(pale,east-1.155,mainTop-.26,z+main.z-.08,1.99,.38,main.d-.16)
  function rail(l,r,n,s,y){
    for(const [a,b,u,v] of [[l,n,r,n],[r,n,r,s],[r,s,l,s],[l,s,l,n]]){
      for(const h of [.28,.54,.8,1.06])box(metal,(a+u)/2,y+h,(b+v)/2,Math.abs(a-u)+.06,h===1.06?.065:.044,Math.abs(b-v)+.05)
      const count=Math.ceil(Math.hypot(a-u,b-v)/2.22)
      for(let i=0;i<count;i++)box(metal,a+(u-a)*i/count,y+.53,b+(v-b)*i/count,.065,1.06,.065)
    }
  }
  for(const side of [-1,1]){
    box(pale,(west+east)/2,mainTop-.225,side<0?north+.08:south-.08,east-west,.45,.16)
    box(pale,side<0?west+.08:east-.08,mainTop-.225,(north+south)/2,.16,.45,south-north-.32)
  }
  rail(west+.12,east-.12,north+.12,south-.12,mainTop)
  const annexZ=z+plan.annex.z
  annex(kit,glass,x,annexZ,plan.annex.w,plan.annex.d,plan.annex.h)

  for(const [lx,lz,sw,sd] of plan.skylights)skylight(kit,glass,x,z,mainTop,lx,lz,sw,sd)
  for(const [lx,lz,uw,ud] of plan.units)rooftopUnit(kit,glass,x,z,mainTop,lx,lz,uw,ud)
  for(const [lx,z0,z1,dw] of plan.ducts)duct(kit,glass,x,z,mainTop,lx,z0,z1,dw)
  const [px,pz,pw,pd,ph]=plan.penthouse
  box(pale,x+px,mainTop+ph/2,z+pz,pw,ph,pd)
  box(trim,x+px,mainTop+ph+.065,z+pz,pw+.18,.13,pd+.18)
  rail(x+px-pw/2,x+px+pw/2,z+pz-pd/2,z+pz+pd/2,mainTop+ph+.13)
  box(alum,x+px-pw/2-.03,mainTop+1.05,z+pz+1.55,.07,2.1,1.16)
  louvrePanel(kit,x,z,px-pw/2,-1,pz-2.5,pz-.5,mainTop+.65,1.2)

  // Rolled stainless steel, with a raised shoulder and narrow access cap.
  const inox=new T.MeshPhongMaterial({vertexColors:true,shininess:65,specular:0xe1e5e6})
  for(const tank of [plan.tank,plan.smallTank]){
    const [tx,tz,r]=tank,large=tank===plan.tank
    const cx=x+tx,cz=z+tz,base=mainTop+(large?.74:1.02),h=large?1.93:1.49
    const profile=large?[[0,0],[r-.08,0],[r,.08],[r,h],[r-.08,h+.14],[r*.54,h+.61],[r*.46,h+.65],[0,h+.65]]
      :[[0,0],[r,0],[r,h],[r-.08,h+.06],[0,h+.06]]
    const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),96)
    const colors=[]
    for(let i=0;i<=96;i++){
      const a=i*Math.PI/48
      const light=.78+.15*Math.cos(5*a)+.09*Math.cos(13*a)+.07*Math.cos(32*a)
      for(const [,y] of profile){
        const b=(y>h?1:light)*(large?1:.86)
        colors.push(b,b*.99,b*(large?.93:1))
      }
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    const shell=new T.Mesh(geo,inox)
    shell.name='第四饭堂 · '+(large?'大':'小')+'水箱'
    shell.position.set(cx,base,cz)
    shell.castShadow=shell.receiveShadow=true
    scene.add(shell)
    for(const s of [-1,1]){
      box(steel,cx,mainTop+(base-mainTop)/2,cz+s*r*.55,r*1.7,base-mainTop,.16)
      box(louver,cx+s*r*.56,base-.08,cz,.14,.16,r*1.65)
    }
    // The inner cylinder also gives the lathed shell a solid flight boundary.
    line(alum,[cx,base+.03,cz],[cx,base+h,cz],r-.04)
    for(const t of [.08,h/2,h])
      line(t===h/2?metal:steel,[cx,base+t-.025,cz],[cx,base+t+.025,cz],r+.025)
    const lid=base+h+(large?.65:.06)
    line(metal,[cx,lid,cz],[cx,lid+.105,cz],r*.35)
    line(alum,[cx,lid+.105,cz],[cx,lid+.15,cz],r*.38)
    line(metal,[cx,lid+.15,cz],[cx,lid+.36,cz],.047)
  }
  const annexTop=plan.annex.h+.16
  for(const [lx,lz,uw,ud] of plan.annexUnits)rooftopUnit(kit,glass,x,z,annexTop,lx,lz,uw,ud)
  louvrePanel(kit,x,z,-plan.main.w/2,-1,-16,-6,4.6,3.2,'x')
}

export function westCanteens(scene){
  const kit=boxKit(scene,20)
  const glass=new T.MeshPhongMaterial({color:'#3c5a67',shininess:80,specular:'#a8c1ca',userData:{campusWindows:'extension'}})
  buildThird(scene,kit,glass)
  buildFourth(scene,kit,glass)
  const lights=landmarkLights(scene,'西区饭堂 · 夜灯')
  for(const plan of Object.values(westCanteensPlan)){
    const building=new T.Group()
    building.name=plan.title+' · 主楼'
    building.position.set(plan.x,0,plan.z)
    scene.add(building)
    const details=westDiningHall(building,plan)
    westDiningFront(building,plan,details,lights)
  }
  lights.finish()
  kit.done()
}
