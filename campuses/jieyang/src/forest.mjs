import {scale} from './plan.mjs'
import {pi,TAU,inside,cos,sin,howFar,hypot,close,edge} from './mesh.mjs'
import {boundary,entry,route,spots} from './layout.mjs'
import {bounds} from './sites.mjs'
const greens=['#497f47','#5f934e','#94ad48','#81ac4e','#467e58','#6e9e49','#68a25a','#386e51','#417d49','#609753','#5b905b','#537c39','#3c845f','#719d40']
const warm=['#d5846b','#d59678','#e6be53','#cb8669','#e9b5ae','#d16047','#efb150']
export function forest(api,planned,groves=[]){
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


  function palm(x,z,H){
    const random=seedAt(x,z),a=random()*TAU
    const base=[x,0,z],q=polar(base,a,.42,H-.52)
    const stem=lerp(base,q,.52)
    beam(base,stem,.24,'#79674f',10,.164)
    beam(stem,q,.172,'#836e53',10,.13)
    const top=polar(q,a,.04,.52)
    beam(q,top,.22,'#84834c',8,.146)
    for(let j=1;j<H/.28-2;j+=3) {
      const u=j*.28/(H-.52),r=.236-.099*u
      beam(lerp(base,q,u),lerp(base,q,u+.038/H),r,'#564d38',8)
    }
    for(let i=0;i<17;i++){
      const a=i*2.4,len=1.81+random()*.7
      const up=i/16
      const point=u=>polar(top,a,len*u*(1.13-.34*up),u*(.96+up*2.14)-u*u*2.31)
      const color=pick(i<6?['#43693a','#557133']:['#668d43','#638c3a','#80a143','#427644'])
      for(let k=0;k<6;k++){
        const u=k/6,l=point(u),r=point(u+1/6)
        if(!k)beam(l,r,.022,'#8b9856',4)
        for(const d of [-1,1]){
          const t=polar(point(u+.15),a+d*1.36,.34*(1-u*.65),-.16-.13*random())
          tri(l,t,r,color)
        }
      }
    }
  }
  function shadeTree(x,z,r){
    const H=2.5+r*.9+.61*rnd(),c=rnd()<.036?pick(warm):pick(greens)
    beam([x,0,z],[x+.18,H,z+.12],r*.066,'#715e45',5,.07)
    crown(x,H,z,r,r*.87,c,6)
    const a=rnd()*TAU
    crown(x+r*.48*cos(a),H+r*.35,z+r*.48*sin(a),r*.68,r*.69,rnd()<.54?pick(greens):c,5)
  }
  function reserve(x,z,r){
    placed(x,z,r);api.trees.push([x,z,r])
  }
  // Keep the long views between the north gate, lake and library unobstructed.
  const sightlines=spots.filter(s=>!['lake','skylight','atrium','gate','library'].includes(s.id)).map(({stop,target})=>{
    const [x,z]=stop,dx=target[0]-x,dz=target[2]-z
    return [[x,z],[x+dx*.88,z+dz*.88]]
  })
  // Leave the forecourt and the western sports entrance open as in the aerials.
  const inFront=(x,z)=>{
    const uPlan=x/scale+900,vPlan=z/scale+450
    if(uPlan>1171&&uPlan<1218&&vPlan>134&&vPlan<250)return true
    if(uPlan>1092&&uPlan<1166&&vPlan>209&&vPlan<268)return true
    if(uPlan>777&&uPlan<880&&vPlan>186&&vPlan<260)return true
    if(uPlan>131&&uPlan<261&&vPlan>521&&vPlan<586)return true
    const u=x-entry.x,v=z-entry.z
    const X=Math.abs(u*cos(entry.a)+v*sin(entry.a)),Z=v*cos(entry.a)-u*sin(entry.a)
    if(X<49&&Z>-9 || X<25&&Z<=-90&&Z>-280 || X<41&&Z< -379&&Z> -448)return true
    if(hypot(x-77.7,z-29.3)<25)return true
    return sightlines.some(p=>howFar([x,z],p)<4.4)
  }
  const visible=(x,z,r)=>inside([x,z],boundary)&&howFar([x,z],loop)>1.1&&howFar([x,z],route)>r+.61&&
    !spots.some(({stop})=>hypot(stop[0]-x,stop[1]-z)<2.65)
  group('绿化 · 庭院树与棕榈')
  for(const [x,z,h,type] of planned){
    if(!inside([x,z],boundary))continue
    reserve(x,z,type==='palm'?2.25:h)
    if(type==='palm')palm(x,z,h)
    else shadeTree(x,z,h)
  }
  function grow(x,z,r,row=false){
    if(inFront(x,z)||!fits(x,z,r)||!visible(x,z,.9)||!free(x,z,row?.45:r*.62))return
    reserve(x,z,r)
    if(row&&howFar([x,z],route)<7&&hypot(x-entry.x,z-entry.z)<75)mango(x,z,r,entry.a+pi/2,x<entry.x?1:-1)
    else shadeTree(x,z,r)
  }
  group('绿化 · 林荫校道')
  for(const [pts,w] of api.lanes){
    if(w<1.15||w>7.5)continue
    for(let i=0;i<pts.length-1;i++)edge(pts,i,(x,z,length,a)=>{
      for(let t=-length/2+4;t<length/2-1.3;t+=8.36)for(const side of [-1,1]){
        const s=side*(w+1.35)
        grow(x+t*cos(a)-s*sin(a),z+t*sin(a)+s*cos(a),1.96+1.02*rnd(),true)
      }
    })
  }
  group('绿化 · 乔木与花木')
  const w=bounds.x1-bounds.x0,d=bounds.z1-bounds.z0
  for(let i=0;i<w*d/145;i++){
    const x=bounds.x0+w*rnd(),z=bounds.z0+d*rnd()
    if(!groves.some(p=>inside([x,z],p))&&rnd()<.69)continue
    grow(x,z,2.44+rnd()*2.45)
  }
  group('绿化 · 低矮花丛')
  for(let i=0;i<w*d/224;i++){
    const x=bounds.x0+w*rnd(),z=bounds.z0+d*rnd(),r=.39+rnd()*.81
    if(inFront(x,z)||!fits(x,z,r)||!visible(x,z,r)||!free(x,z,r))continue
    placed(x,z,r)
    crown(x,.54*r,z,r,r*.62,pick(greens),6)
    if(rnd()<.12)for(let j=0;j<6;j++){
      const a=j*2.4
      crown(x+.54*r*cos(a),r*(.76+rnd()*.18),z+.54*r*sin(a),.174,.132,pick(['#da8192','#f1b35c','#ee8475']),4)
    }
  }
}
