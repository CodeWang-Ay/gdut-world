import {world} from './indoor-plan.mjs'
import {pi,TAU,inside,boundary,cos,sin,howFar,hypot,close,edge} from './mesh.mjs'
import {entry} from './grounds.mjs'
const greens=['#497f47','#5f934e','#94ad48','#81ac4e','#467e58','#6e9e49','#68a25a','#386e51','#417d49','#609753','#5b905b','#537c39','#3c845f','#719d40']
const warm=['#d5846b','#d59678','#e6be53','#cb8669','#e9b5ae','#d16047','#efb150']
export function forest(api,avenue){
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

  function plant(x,z,r,kind,autumn=false){
    if(z>140||z< -151&&z> -205||z>29&&z<77&&Math.abs(x+30)<18)return
    if(z>66&&Math.abs(x-(-18+(z-145)*.128))<10.4)return
    if(z< -90&&z> -156&&Math.abs(x+88)<5.3)return
    const byEntrance=z>16&&z<32&&Math.abs(x+34)<22
    if(!fits(x,z,r)||!inside([x,z],boundary)||!free(x,z,kind===1?.45:Math.max(.45,r*.53)))return
    if(howFar([x,z],loop)<1.8)return
    placed(x,z,r);api.trees.push([x,z,r])
    let y=0,col=pick(autumn||rnd()<.029?warm:greens),h=r*(.87+rnd()*.44)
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
  group('绿化 · 正门林荫道')
  {
    for(let s of [-1,1])for(let i=0;i<9;i++){
      const [x,z]=world(entry,s*(8.6+.26*rnd()),-10.6-8.16*i)
      if(!free(x,z,.28))continue
      mango(x,z,4.18+rnd()*.82,entry.a+pi/2,-s)
      api.disc(x,z,.84,.08,'#98765c',12)
      api.trees.push([x,z,4.8]);placed(x,z,4)
    }
    for(let s of [-1,1]){
      const [x,z]=world(entry,16.3*s,1.63)
      mango(x,z,5.27,entry.a+pi/2,-s);api.trees.push([x,z,5.37]);placed(x,z,5)
    }
  }
  group('绿化 · 行道树')
  for(let [p,d,t] of avenue)for(let i=0;i<p.length-1;i++)edge(p,i,(x,z,l,a)=>{
    for(let j=-l/2+4;j<l/2-1;j+=t)for(let s of [-1,1]){
      const X=x+cos(a)*j-sin(a)*d*s,Z=z+sin(a)*j+cos(a)*d*s
      plant(X,Z,3.08+rnd()*1.45,1)
    }
  })
  for(let v of [-195,-160])for(let u=-99;u<158;u+=8.7){
    if(u>-46&&u<1||Math.abs(u+88)<7||Math.abs(u-139)<5)continue
    const r=3.48+rnd()*1.55
    placed(u,v,r);api.trees.push([u,v,r])
    rod(u,3.43,v,.31,7.1,'#7a634c',7,.19)
    crown(u,7.81,v,r,r*.94,pick(greens),7)
    crown(u+1.7,7.26,v-1.2,r*.66,r*.65,pick(greens),6)
  }
  for(let type of [0,2]){
    group(type?'绿化 · 灌木':'绿化 · 园林')
    for(let i=0;i<(type?5700:9800);i++){
      const x=rnd()*577-397,z=rnd()*583-428
      plant(x,z,type?.66+rnd()*1.06:2.38+rnd()*2.87,type)
    }
  }
  // The entrance sits beneath tall, spreading trees. Place them last and
  // use local seeds so this close-up geometry does not shift other plantings.
  group('绿化 · 正门大树')
  api.frame(entry.x,entry.z,entry.a,()=>{
    function shadeTree(x,z,height,spread){
      const [X,Z]=api.local(x,z),random=seedAt(X,Z)
      const leaves=['#324e39','#3c5739','#506946','#637e4c','#778e52','#91a759']
      const wood=['#55483b','#605344','#524638','#675849']
      const pickWood=()=>wood[Math.floor(random()*wood.length)]
      // Thin edges between billowing groups of leaves admit scattered daylight.
      function cluster(p,r,layer,twig=false){
        r*=twig?.78:.62
        const [u,v]=api.local(p[0],p[2]),h=r*(.61+.22*random())
        // On slender twigs, keep a smaller solid core and spread the leaf
        // sprays to let light through between them at street level.
        api.crowns.push([u,p[1],v,r,h,leaves[layer+1],true,twig])
        if(twig)r*=.32
        const phase=TAU*random(),rim=[]
        for(let i=0;i<6;i++)rim.push(polar(p,phase+i*TAU/6,r*(.49+.38*random()),h*(random()-.5)*.4))
        const top=polar(p,phase,r*.24,h*(twig?.31:.8)),low=polar(p,phase+pi,r*.13,-h*(twig?.28:.66))
        for(let i=0;i<6;i++){
          const a=rim[i],b=rim[(i+1)%6]
          tri(low,a,b,leaves[layer+(i%2)])
          tri(top,b,a,leaves[layer+2+(i%2)])
        }
      }
      api.trees.push([X,Z,spread])
      const foot=[x,.07,z],a=TAU*random()
      const knee=polar(foot,a,.21,2.45),fork=polar(knee,a+.45,.38,height*.19)
      const trunk=polar(fork,a+1.5,.55,height*.24)
      beam(foot,knee,.52,pickWood(),10,.35)
      beam(knee,fork,.362,pickWood(),9,.31)
      beam(fork,trunk,.306,pickWood(),9,.19)
      const inward=x<0?0:pi
      for(let j=0;j<8;j++){
        const dir=inward+j*2.4+(random()-.5)*.33
        const reach=spread*(j<5?.74+.23*random():.26+.29*random())
        const start=lerp(fork,trunk,j/8)
        const end=polar(foot,dir,reach,height*(.61+.044*j+.1*random()))
        // Keep the lower limbs behind the lintel, well clear of the roof sign.
        end[2]=Math.min(end[2],j<5?-3.65:-1.2)
        const elbow=polar(lerp(start,end,.43),dir+pi/2,.54,.74)
        const knuckle=polar(lerp(elbow,end,.57),dir-pi/2,.33,-.29)
        const c=pickWood()
        beam(start,elbow,.199,c,7,.137)
        beam(elbow,knuckle,.145,c,6,.094)
        beam(knuckle,end,.097,c,6,.055)
        for(let k=0;k<4;k++){
          const angle=dir+(k-1.5)*1.14
          const base=k===0?lerp(elbow,knuckle,.55):k===3?knuckle:end
          const tip=polar(base,angle,1.19+random()*1.3,.77+random()*1.56)
          tip[2]=Math.min(tip[2],tip[1]<10?-2.8:-.7)
          const crook=polar(lerp(base,tip,.52),angle+.74,.32,.13)
          beam(base,crook,.061,c,5,.036)
          beam(crook,tip,.038,c,5,.014)
          const layer=j<4?0:j<6?1:2
          cluster(tip,1.19+.71*random(),layer)
          for(const side of [-1,1]){
            const bud=polar(tip,angle+1.25*side,1.08+.59*random(),random()-.43)
            bud[2]=Math.min(bud[2],bud[1]<10?-2.37:.19)
            beam(crook,bud,.032,c,4,.009)
            cluster(bud,.81+.41*random(),layer,true)
          }
        }
      }
      // Long, near-horizontal forks cross the sky behind the lettering.
      if(z> -7)for(const dir of [inward-.24,inward+.31]){
        const start=lerp(fork,trunk,.55+random()*.37)
        const elbow=polar(start,dir,.36*spread,1.9+random())
        const end=polar(elbow,dir+.31,spread*.64,2.18+random())
        end[2]=Math.min(-2.66,end[2])
        beam(start,elbow,.205,pickWood(),8,.119)
        beam(elbow,end,.12,pickWood(),7,.038)
        for(let i=0;i<9;i++){
          const a=dir+(i%2?1:-1)*(.54+.64*random())
          const root=lerp(elbow,end,i/9)
          const tip=polar(root,a,1.65+random(),.53+random())
          tip[2]=Math.min(tip[2],-2.27)
          beam(root,tip,.046,pickWood(),6,.011)
          for(let j=-1;j<=1;j++){
            const t=polar(tip,a+j*1.06,.56+random()*.64,random()*.73-.45)
            beam(lerp(root,tip,.78),t,.018,pickWood(),4,.005)
            cluster(t,.72+.49*random(),1,true)
          }
        }
      }
    }
    shadeTree(-10.16,-4.26,15.42,7.48)
    shadeTree(-5.93,-11.74,17.27,8.74)
    shadeTree(5.84,-5.45,16.92,8.29)
    shadeTree(12.36,-3.89,14.55,6.54)
    shadeTree(7.03,-12.21,16.03,7.51)
  })
}
