import {modelAPI,pi,TAU,inside,boundary,cos,sin,howFar,hypot,close} from './mesh.mjs'
import {grounds,height,along} from './grounds.mjs'
import {buildDock} from './rowingDock.mjs'
import {buildings} from './architecture.mjs'
import {treePits} from './street.mjs'
import {teachingInterior,portal} from './teaching-inside.mjs'
import {libraryInterior} from './library-inside.mjs'
import {branch,teaching,local as toBuilding} from './indoor-plan.mjs'
import {sports} from './sports.mjs'
const greens=['#497f47','#5f934e','#94ad48','#81ac4e','#467e58','#6e9e49','#68a25a','#386e51','#417d49','#609753','#5b905b','#537c39','#3c845f','#719d40']
const warm=['#d5846b','#d59678','#e6be53','#cb8669','#e9b5ae','#d16047','#efb150']
export function campus(){
  let api=modelAPI()
  api.crowns=[]
  buildings(api)
  sports(api)
  let plants=grounds(api)
  buildDock(api)
  forest(api,plants)
  treePits(api)
  api.frame(teaching.x,teaching.z,teaching.a,()=>teachingInterior(api))
  api.frame(branch.x,branch.z,branch.a,()=>{
    portal(api,.967,1.51,14.47,3.51,false)
    libraryInterior(api)
  })
  const camp=api.finish()
  camp.userData.crowns=api.crowns
  return camp
}
function forest(api,{palms,avenue}){
  const {group,tri,quad,beam,rod,rnd,pick,free}=api
  // A position-based seed keeps leaf and bark details independent of other trees.
  function seedAt(x,z){
    let state=(Math.imul(Math.round(x*100),37337)^Math.imul(Math.round(z*100),1637))>>>0
    return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  }
  function polar([x,y,z],a,r,dy=0){return [x+cos(a)*r,y+dy,z+sin(a)*r]}
  function lerp(a,b,u){return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]}
  // Coarse spacing grid keeps trunks and crowns clear of paths and buildings.
  const cells=new Map()
  const key=(x,z)=>Math.floor(x/13)+Math.floor(z/13)*1024
  function fits(x,z,r){
    let k=key(x,z)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const a=cells.get(k+i+j*1024)
      if(a)for(let [u,v,s] of a)if((x-u)**2+(z-v)**2<.72*(r+s)**2)return false
    }
    return true
  }
  function placed(x,z,r){
    let k=key(x,z)
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push([x,z,r])
  }
  group('绿化 · 棕榈')
  function palm(x,z,h,y){
    placed(x,z,3.5)
    const R=seedAt(x,z),dx=R()*.63-.3,dz=R()*.62-.31
    const crownshaft=[x+dx,h+y,z+dz],foot=[x,0,z]
    const axis=t=>lerp(foot,crownshaft,t)
    const radius=t=>.2+.105*sin(t*pi)+.12*Math.exp(-16*t)
    // Swelling grey trunk with growth scars, narrowing into a green crownshaft.
    for(let i=0;i<14;i++){
      let t=i/14,u=(i+1)/14,r=radius(t),q=radius(u)
      let a=axis(t),b=axis(u),c=lerp(a,b,.90)
      for(let j=0;j<7;j++){
        const A=TAU*j/7,B=TAU*(j+1)/7
        const p=polar(c,A,q+.008),f=polar(c,B,q+.008)
        quad(polar(a,A,r),polar(a,B,r),f,p,i>11?'#708446':i===11?'#a2a57c':i%2?'#9b9583':'#969081')
        quad(p,f,polar(b,B,q),polar(b,A,q),i>11?'#75853c':'#777468')
      }
    }
    const origin=R()*TAU
    for(let i=0;i<16;i++){
      const a=origin+i*2.39996,level=i/15
      const l=(2.5+1.42*sin(pi*level)+R()*.52)*(h>7.5?1:.82)
      const H=3.35-4.98*level+R()*.68,span=.44+R()*.21
      const col=['#92ad4a','#749f40','#597f33','#3e773d','#2d6640','#275735'][Math.floor(level*5.9)]
      const v=t=>polar(crownshaft,a,l*t,H*t+1.28*sin(pi*t)-.85*t*t)
      for(let j=0;j<9;j++){
        const t=j/9,u=(j+1)/9
        for(let s of [-1,1]){
          const leaf=(f,k)=>polar(v(f),a+1.15*s,span*k*(.14+.86*sin(pi*f)**.68),-k*.46*sin(pi*f))
          // Each leaflet fans out of a continuous rib and tapers to a separate tip.
          quad(v(t),v(u),leaf(u,.32),leaf(t,.32),col)
          tri(leaf(t,.32),leaf(u,.32),leaf((t+u)*.5,1.1+R()*.33),col)
        }
      }
    }
  }
  for(let arr of palms)palm(...arr)
  for(let i=0;i<7;i++){
    const x=-184+7*i
    if(free(x,62,.5))palm(x,62,6.1+rnd()*2,.08)
  }
  for(let i=0;i<6;i++)palm(130+7.13*i,-264,8+rnd()*2,.05)
  const loop=close(boundary)
  function crown(x,y,z,r,h,color,n=6){
    if(n>=6||r<2.3)api.crowns.push([x,y,z,r,h,color,false])
    let A=rnd()*pi,B=[],C=[],D=[]
    for(let i=0;i<n;i++){
      let a=A+i*TAU/n,d=r*(.81+rnd()*.29)
      B.push([x+cos(a)*d*.75,y-h*(.57+rnd()*.24),z+sin(a)*d*.75])
      C.push([x+cos(a+.2)*d,y+h*(rnd()*.37-.17),z+sin(a+.2)*d])
      D.push([x+cos(a-.13)*d*.68,y+h*(.49+rnd()*.28),z+sin(a-.13)*d*.68])
    }
    let apex=[x+.11*r,y+h,z-.09*r]
    for(let i=0;i<n;i++){
      let j=(i+1)%n
      tri([x,y-h,z],B[i],B[j],color)
      quad(B[i],C[i],C[j],B[j],color)
      quad(C[i],D[i],D[j],C[j],color)
      tri(D[i],D[j],apex,color)
    }
  }
  // The main approach uses close-range geometry. Roadside crowns are made up of
  // branch-tip clusters, with individual sprays breaking up their lower edges.
  const bark=['#675744','#695743','#766451','#5c5042','#615546','#72604f']
  const lime=['#d6d3bd','#d9d4bc','#c6c2ae','#e0dbca','#c9c5af']
  const mangoLeaves=[
    ['#234c36','#315f3b','#41713d','#568a43','#6a9843','#93ad46'],
    ['#234835','#335b38','#457342','#547e36','#719440','#91a746'],
    ['#284e37','#305938','#416c3e','#4d803b','#619143','#88aa48'],
    ['#294534','#345838','#3a6b46','#468347','#67a14c','#93b84e']
  ]
  function mango(x,z,r,roadAngle,side){
    const random=seedAt(x,z),choose=p=>p[Math.floor(random()*p.length)]
    const colors=choose(mangoLeaves),inward=roadAngle-side*pi*.5
    const phase=TAU*random(),trunk=.225+random()*.068
    const bend=phase+.4,tall=2.88+random()*.86
    const b0=[x,0,z],b1=polar(b0,bend,.07,.74),b2=polar(b1,bend+.5,.13,.75)
    const crotch=polar(b2,bend-.2,.06+random()*.21,tall-1.49)
    const leader=polar(crotch,bend+2,.57,2.3)
    const trunkPath=[b0,lerp(b0,b1,.4),b1,lerp(b1,b2,.67),b2,lerp(b2,crotch,.6),crotch,leader]
    const sizes=[1.61,1.29,1.1,1,.96,.91,.98,.49]
    const rings=trunkPath.map((p,j)=>Array.from({length:12},(_,k)=>{
      const width=trunk*sizes[j]*(.96+random()*.09+(j<2&&k%2===0?.26:0))
      return polar(p,phase+k*TAU/12+.06*j,width,j===3?.074*(random()-.5):0)
    }))
    for(let k=0;k<12;k++){
      const m=(k+1)%12,C=choose(bark),base=choose(lime)
      for(let j=0;j<rings.length-1;j++){
        let a=rings[j][k],b=rings[j][m],c=rings[j+1][m],d=rings[j+1][k]
        quad(a,b,c,d,j<3?base:C)
        if(j>0&&j<6){
          let s=.2+.43*random()
          let scratch=(f,t)=>polar(lerp(lerp(a,b,f),lerp(d,c,f),t),phase+(k+.5)*TAU/12+.06*j,.007)
          tri(scratch(s,.15),scratch(s+.061,.51),scratch(s-.03,.84),j<3?'#aaa68f':'#53483b')
        }
      }
    }
    function foliage(center,u,h,layer){
      api.crowns.push([...center,u,h,colors[layer+1],true])
      const n=6,angle=random()*TAU
      const top=polar(center,angle,.18*u,h)
      const base=polar(center,angle,.09*u,-h*.94)
      const mid=[],edge=[]
      for(let k=0;k<n;k++){
        const a=angle+k*TAU/n,w=u*(.79+random()*.39)
        mid.push(polar(center,a,w,h*(.08+random()*.37)))
        edge.push(polar(center,a+.21,w*.81,-h*(.31+random()*.43)))
      }
      for(let k=0;k<n;k++){
        const m=(k+1)%n
        tri(base,edge[k],edge[m],colors[layer])
        quad(edge[k],mid[k],mid[m],edge[m],colors[layer+1+(k%2)])
        tri(mid[k],mid[m],top,colors[layer+2+(k%2)])
        // Long, drooping mango leaves near the eaves of each crown.
        if(k%2===0){
          let theta=angle+k*TAU/n
          for(let f=0;f<5;f++){
            const a=theta-1.51+.76*f
            const p=edge[k],q=polar(p,a,.32+random()*.29,-.19-random()*.46)
            const b=lerp(p,q,.42),w=.065+random()*.042,c=colors[Math.floor(random()*4)]
            quad(p,polar(b,a+pi*.5,w,.08),q,polar(b,a-pi*.5,w,.08),c)
          }
        }
      }
    }
    const height=8.83+1.72*random()
    const high=polar(b0,phase,.24,height+.81)
    const forkTop=polar(lerp(leader,high,.55),phase,.36)
    beam(leader,forkTop,.12,choose(bark),6,.068)
    beam(forkTop,high,.074,choose(bark),5,.026)
    for(let j=0;j<5;j++){
      const a=inward+TAU*j/5+(random()-.5)*.68
      const spread=r*(.54+.245*random())
      const limbStart=lerp(crotch,leader,j===0?.23:.05+random()*.72)
      const elbow=polar(limbStart,a+.34,spread*.46,.84+random()*1.44)
      const fork=polar(elbow,a-.1,spread*.37,1.12+random()*.78)
      const wood=choose(bark)
      beam(limbStart,elbow,.142,wood,7,.123)
      beam(elbow,fork,.126,wood,6,.076)
      for(let k=0;k<3;k++){
        const b=a+(k-1)*.53
        const c=polar(b0,b,k===1?spread*.82:spread*1.05,height-1.64+random()*1.05+(k===1?1.91:0))
        const base=k===2?lerp(elbow,fork,.31):fork
        const twig=polar(lerp(base,c,.62),b+.34,.28)
        beam(base,twig,.069,wood,5,.042)
        beam(twig,c,.043,wood,4,.019)
        foliage(c,r*(.304+random()*.133),1.37+random()*.82,k===1?2:1)
        const off=polar(twig,b+.71,.97+random()*.76,.55+random()*.88)
        beam(twig,off,.037,wood,4,.018)
        foliage(off,.88+random()*.56,.65+random()*.51,0)
      }
    }
    foliage(high,2.61,2.32,2)
  }
  const mainSlope=(13.82+33)/(427.86-195),mainAngle=Math.atan(mainSlope)
  const laneZ=x=>(x-195)*mainSlope-33
  const gazeboApproach=[[-58,-133],[-50,-122],[-48,-113]]
  function plant(x,z,r,kind,autumn=false){
    // Keep the uphill shortcut from the trail fork to the gazebo open.
    if(howFar([x,z],gazeboApproach)<1.6)return
    // Keep the open entrance forecourt and access to the dining hall clear.
    if(hypot(x-200,z+18)<8.2||x>-253&&x< -243&&z> -137&&z< -76)return
    if(x>=410&&z>-10||x>207&&x<222&&z>-38&&z< -20)return
    if(x>202&&Math.abs(z-laneZ(x))<9.7)return
    // Keep the stepped entrance and the library's lower portico visible from the plaza.
    const plaza=hypot(x-162,z+46)
    const byEntrance=plaza<66&&x<192&&z<1
    if(!fits(x,z,r)||!inside([x,z],boundary)||!free(x,z,kind===1?.45:Math.max(.45,r*.5)))return
    if(howFar([x,z],loop)<1.56)return
    if(byEntrance&&kind!==2)r*=.63
    placed(x,z,r);api.trees.push([x,z,r])
    // Trim the canopy at the library perimeter; keep existing trunk positions.
    const [u,v]=toBuilding(branch,x,z)
    if(Math.abs(u)<20&&v<-40)r=Math.min(r,Math.max(1.03,(-44-v)*.61))
    let y=height(x,z),col=pick(autumn||rnd()<.024?warm:greens),h=r*(.87+rnd()*.44)
    if(kind===2){crown(x,y+.65*r,z,r,.75*r,col,5);return}
    let H=y+(kind===1?(byEntrance?2.45:4.95)+r*.58:r*(1.16+rnd()*.63)+.7)
    rod(x,(H+y)*.5-.42,z,r*.092,H-y+.83,'#76624b',7,.135)
    if(kind===1&&!byEntrance)rod(x,y+.657,z,r*.092+.004,1.18,'#d6d3bb',7,r*.087)
    if(kind===1){
      // Forks under the canopy, including the low branches beside the paths.
      for(let i=0;i<3;i++){
        const a=i*TAU/3+x*5.7+z,rise=H-y
        const p0=[x,y+rise*.43,z],p1=polar(p0,a,r*.32,rise*.146)
        beam(p0,p1,r*.047,'#6d5c4b',5,.084)
        for(let k of [-1,1])beam(p1,polar(p1,a+k*.46,r*.36,rise*.266),.085,'#6a5547',4,.025)
      }
    }
    crown(x,H,z,r,h,col,7)
    let a=rnd()*TAU
    for(let i=0;i<(kind===1?2:1);i++){
      a+=2.75
      let s=.74*r
      let u=x+s*cos(a),v=z+s*sin(a)
      let top=H-h*(rnd()*.62-.23)
      crown(u,top,v,.68*r,h*.68,rnd()<.24?pick(greens):col,5)
      if(kind===1)beam([x,H-r*.84,z],[u,top,v],r*.049,'#725b45',5,.09)
    }
    if(r>3.25){
      const c=pick(['#5f914a','#6fa45b','#8db752','#5b9358','#80a657','#79a155'])
      for(let j=0;j<3;j++){
        a+=TAU/3
        crown(x+cos(a)*r*.66,H+h*(.27+.34*rnd()),z+sin(a)*r*.66,r*.58,h*.42,j===2?col:c,5)
      }
    }
  }
  group('绿化 · 芒果树大道')
  // Space the trees independently on either side of the pedestrian crossings.
  // Keep a gap in both rows for the branch road and the guardhouse.
  for(const s of [-1,1]){
    for(let i=-2;i<28;i++){
      const station=(i<13?403.3-i*6.94:306.5-(i-13)*6.85)
        +(s===-1&&i===14?1.1:s===1&&i===27?-.81:0)
      const x=station-s*sin(mainAngle)*6.4,z=laneZ(station)+s*cos(mainAngle)*6.4
      if(s<0&&Math.abs(x-318)<5.9)continue
      if(!inside([x,z],boundary)||!free(x,z,.36)||!fits(x,z,3.42))continue
      const r=4.51+seedAt(x,z)()*1.15
      placed(x,z,3.42)
      api.trees.push([x,z,r,'main'])
      mango(x,z,r,mainAngle,s)
    }
  }
  group('绿化 · 行道树')
  for(let [p,d,t] of avenue)along(p,t,3,(x,z,a)=>{
    for(let s of [-1,1]){
      let X=x-sin(a)*d*s,Z=z+cos(a)*d*s
      if(hypot(X-162,Z+46)<40.9||!free(X,Z,.55))continue
      // Keep a visible strip of road between the two rows of crowns in plan view.
      plant(X,Z,2.54+rnd()*.95,1)
    }
  })
  group('绿化 · 湖畔与山林')
  for(let i=0;i<21500;i++){
    let x=rnd()*884-442,z=rnd()*774-387
    let onHill=height(x,z)>.04||x<-378||z<-180&&x<-310
    if(!onHill&&rnd()>.51)continue
    if(hypot(x-162,z+46)<42.6||x>-169&&x<-127&&z>-26&&z<6)continue
    plant(x,z,onHill?3.41+rnd()*3.25:2.13+rnd()*2.72,0)
  }
  for(let i=0;i<10;i++)plant(83+i*5.45,-192-i*1.47,2.2,0,true)
  group('绿化 · 灌木')
  for(let i=0;i<8900;i++){
    let x=rnd()*884-442,z=rnd()*774-387
    if(hypot(x-162,z+46)<41.3)continue
    plant(x,z,.71+rnd()*1.41,2)
  }
}
