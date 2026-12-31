import {arc,close,offset,edge,easePath,pi,inside,howFar} from './mesh.mjs'
import {map,at} from './plan.mjs'

// The gully, open lake and west ponds are separate from the arterial roads.
// Closed corner cutting treats the last point in the same way as the first.
function shore(pts){
  let p=map(pts)
  for(let k=0;k<2;k++)p=p.flatMap(([x,z],i)=>{
    const [a,b]=p[(i+1)%p.length]
    return [[.8*x+.2*a,.8*z+.2*b],[.2*x+.8*a,.2*z+.8*b]]
  })
  return p
}
export const waters=[
  [[660,705],[688,540],[670,493],[708,534],[751,551],[800,527],[834,525],[850,575],[882,568],[909,543],[939,535],
    [953,503],[951,466],[964,411],[963,390],[949,325],[957,325],[975,399],[962,477],[975,506],[962,562],[1047,565],[1060,541],
    [1051,496],[1104,510],[1148,572],[1149,616],[1123,625],[1059,603],[1041,626],[1078,666],[1025,666],[975,649],[933,676],
    [916,666],[883,696],[820,691],[772,704],[735,711],[733,741],[688,739]],
  [[1122,501],[1141,453],[1209,470],[1261,491],[1251,552],[1196,573],[1167,575]],
  [[330,555],[351,499],[398,505],[427,539],[437,612],[397,616],[348,585]],
  [[442,633],[455,563],[524,588],[603,563],[632,589],[616,637],[590,633],[568,663],[518,658]],
  [[291,581],[299,559],[320,556],[335,589]],
  [[146,508],[172,449],[204,471],[270,488],[251,558],[217,539],[211,514],[182,549]],
  [[1458,549],[1473,526],[1504,534],[1496,560]],[[1502,558],[1512,528],[1535,539],[1523,567]],
  [[1443,565],[1525,577],[1514,604],[1452,606]],
  [[1428,649],[1439,622],[1526,604],[1520,651]],
  [[1556,599],[1590,583],[1613,607],[1579,628]],
  [[1049,173],[1066,174],[1063,226],[1046,225]]
].map(shore)
export const waterLevel=.031
export const isles=[[[979,642],[991,621],[1049,648],[1031,662],[1004,648]],[[1164,553],[1182,539],[1216,551],[1210,564],[1172,559]],[[346,524],[351,508],[388,512],[379,524]]].map(shore)
export const boardwalks=[
  [[[1089,661],[1113,630],[1114,605],[1144,593],[1172,560],[1195,560],[1199,538]],2.69],
  [[[187,548],[213,517],[244,523],[259,554]],2.35]
].map(([pts,w])=>[easePath(map(pts),.24,2),w])
export function water(api){
  const {path,poly,keep,rnd,pick,tri,rod,beam,box,group}=api
  group('水域 · 锡坑洋与校园池塘')
  for(const [k,p] of waters.entries()){
    keep(p,1.25)
    poly(p,waterLevel,k?'#4ea8ad':'#4099ac')
    const line=close(p)
    path(line,3.7,.013,'#bed288')
    path(line,1.45,.023,'#d1bc89')
    path(line,.43,.038,'#96c4b3')
    if(k>10)continue
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i]
      if((k===0&&x<50&&x>-19&&z>150)||rnd()>.47)continue
      for(let l=0;l<17;l++){
        const u=x+rnd()*1.8-.9,v=z+rnd()*1.6-.8,h=.29+rnd()*.82
        // Reeds have solid faces. Keep them off the planks without changing the planting seed.
        const tip=[u+rnd()*.5-.27,h,v+rnd()*.42-.2],color=pick(['#a0ab57','#9a893f','#58843f','#6e934a'])
        if(!boardwalks.some(([line,w])=>howFar([u,v],line)<w/2+.35))
          tri([u-.084,.02,v-.08],[u+.073,.02,v+.08],tip,color)
        if(l%4===0)for(let j=0;j<3;j++){
          const X=u+5*rnd()-2.5,Z=v+5*rnd()-2.5
          if(inside([X,Z],p))api.disc(X,Z,.1+rnd()*.34,.058+rnd()*.015,pick(['#629456','#7ba758','#98b66c']),7)
        }
      }
    }
  }
  for(const p of isles){
    poly(p,.09,'#a6bd6d')
    path(close(p),1.3,.092,'#c9b083')
  }
  group('景观桥 · 观湖平台')
  lakeBridge(api)
  for(const [p,w] of boardwalks){
    const y=.19
    path(p,w+.31,y-.026,'#857961')
    path(p,w,y,'#b1845a')
    api.lanes.push([p,w/2])
    for(let i=0;i<p.length-1;i++)edge(p,i,(x,z,l,a)=>api.frame(x,z,a,()=>{
      for(let j=-l/2+.2;j<l/2;j+=.42)box(j,y+.003,0,.017,.01,w,'#70523f')
    }))
    for(const s of [-1,1]){
      const rail=offset(p,s*(w*.5-.11))
      for(let i=1;i<rail.length;i++){
        const [a,b]=rail[i-1],[x,z]=rail[i]
        for(let h of [.27,.53,.79,1.05])beam([a,y+h,b],[x,y+h,z],h>1?.053:.021,'#728488',6)
        const count=Math.ceil(Math.hypot(x-a,z-b)/2.15)
        for(let j=0;j<count;j++)rod(a+j*(x-a)/count,y+.53,b+j*(z-b)/count,.055,1.06,'#758889',6)
      }
      const [x,z]=rail.at(-1)
      rod(x,y+.53,z,.055,1.06,'#758889',6)
    }
  }
  group('湖畔 · 景观塔')
  api.frame(...at(1006,490),.06,()=>tower(api))
}

// The bridge bows south in plan and rises gently over the channel.
function lakeBridge({lanes,quad,rod,beam,box}){
  const n=32,half=2.15,centre=[],deck=[]
  for(let i=0;i<=n;i++){
    const t=i/n,f=4*t*(1-t)
    centre.push(at(927+67*t,489+16*f))
    deck.push(.16+.95*f)
  }
  lanes.push([centre,half])
  const point=([x,z],i,dy=0)=>[x,deck[i]+dy,z]
  const left=offset(centre,-half),right=offset(centre,half)
  for(let i=1;i<=n;i++){
    const j=i-1
    quad(point(left[j],j),point(right[j],j),point(right[i],i),point(left[i],i),'#e8e1d2')
    quad(point(left[j],j,-.5),point(left[i],i,-.5),point(right[i],i,-.5),point(right[j],j,-.5),'#a3afae')
    for(const edge of [left,right])
      quad(point(edge[j],j),point(edge[i],i),point(edge[i],i,-.5),point(edge[j],j,-.5),'#f4f1e8')
  }
  for(const i of [0,n])
    quad(point(left[i],i),point(right[i],i),point(right[i],i,-.5),point(left[i],i,-.5),'#c2c9c4')
  // Keep the landings clear where the bridge meets the paths.
  for(const s of [-1,1]){
    const rail=offset(centre,s*(half-.12))
    for(let i=1;i<n;i++){
      const j=i-1
      const [x,z]=rail[i]
      rod(x,deck[i]+.535,z,.041,1.07,'#96a5a4',6)
      if(i===1)continue
      beam(point(rail[j],j),point(rail[i],i),.11,'#d2d1c3',6)
      for(const h of [.22,.43,.64,.85,1.07])
        beam(point(rail[j],j,h),point(rail[i],i,h),h>1?.047:.014,'#abbbb9',6)
    }
  }
  for(const i of [12,21]){
    const [x,z]=centre[i],angle=Math.atan2(centre[i+1][1]-centre[i-1][1],centre[i+1][0]-centre[i-1][0])
    box(x,deck[i]/2-.5,z,.9,deck[i],3.8,'#c2c9c4',angle)
  }
}

function tower(api){
  const {frame,disc,poly,box,quad,beam,rod}=api
  api.block(0,0,24,24)
  // Three curved paving bands wrap the central lawn, separated by grass joints.
  disc(0,0,11.8,.105,'#829e53')
  for(let i=0;i<3;i++)frame(0,0,pi*(.17+2*i/3),()=>{
    const outer=arc(0,2.9,8.82,-.10,2.19,30)
    const inner=arc(0,0,5.8,2.66,.65,26)
    poly([...outer,...inner],.113,'#e8dfcc')
    poly([...arc(0,0,11.72,.01,1.095,16),...arc(0,2.9,9.24,.9,-.115,16)],.113,'#ede6d7')
    api.path(arc(0,0,7.55,.4,2.34,28),.25,.118,'#829e53')
  })
  disc(0,0,5.4,.115,'#758c49')
  box(0,.16,0,4.05,.13,4.05,'#a4a094')
  // From outside, each white face tapers to its left corner. The slot
  // on the right widens to reveal the stairs and the open upper quarter.
  const r=1.91,cap=28.76,white='#faf9f3',shade='#c1ced0',rail='#41555c'
  const tip=y=>1.39-2.94*y/cap
  for(let i=0;i<4;i++)frame(0,0,i*pi/2,()=>{
    for(let j=0;j<8;j++){
      const a=.22+(cap-.22)*j/8,b=.22+(cap-.22)*(j+1)/8
      for(const z of [r,r-.21])
        quad([-r,a,z],[tip(a),a,z],[tip(b),b,z],[-r,b,z],z===r?white:shade)
      quad([tip(a),a,r],[tip(a),a,r-.21],[tip(b),b,r-.21],[tip(b),b,r],'#e3e9e7')
      quad([-r,a,r],[-r,b,r],[-r,b,r-.21],[-r,a,r-.21],white)
      const w=tip(b)+r
      box(-r+w/2,b,r,w,.028,.012,'#bac3c1')
    }
  })
  const rim=[[-r,-r],[r,-r],[r,r],[-r,r]],opening=arc(0,0,1.43,0,pi*2,36).slice(0,-1)
  api.prism(rim,cap,29.245,white,[opening])
  poly(rim,cap,shade,[opening])

  // The east face has a small door and a plaque beside it.
  box(0,1.66,0,3.37,2.88,3.37,'#56666b')
  frame(0,0,-pi/2,()=>{
    box(-1.02,1.34,r+.012,1.01,2.24,.04,'#98a6aa')
    box(-1.02,1.32,r+.04,.87,2.14,.023,'#c8d0cd')
    box(-.72,1.21,r+.08,.048,.29,.07,rail)
    box(.12,1.27,r+.03,.65,.44,.07,'#476473')
    box(.94,1.23,r+.03,.28,.22,.07,rail)
  })

  // Four flights per turn. The stairwell is visible but closed to visitors.
  const top=21.4,runs=20,rise=(top-3.1)/runs
  for(let i=0;i<runs;i++)frame(0,0,-i*pi/2,()=>{
    const y=3.1+i*rise
    for(let j=0;j<6;j++)box(-.7+j*.28,y+(j+1)*rise/6-.09,1.24,.28,.18,.79,'#7e9198')
    box(1.24,y+rise-.12,1.24,.8,.24,.8,'#e6ece8')
    quad([-.84,y-.25,.84],[.84,y+rise-.25,.84],[.84,y+rise-.25,1.64],[-.84,y-.25,1.64],shade)
    for(const z of [.84,1.64]){
      quad([-.84,y,z],[.84,y+rise,z],[.84,y+rise-.25,z],[-.84,y-.25,z],'#e5eae6')
      beam([-.84,y+1,z],[.84,y+rise+1,z],.034,rail,5)
      for(let j=0;j<=6;j++)rod(-.84+j*.28,y+rise*j/6+.5,z,.022,1,rail,5)
    }
    const h=y+rise+1
    beam([.84,h,1.64],[1.64,h,1.64],.034,rail,5)
    beam([1.64,h,1.64],[1.64,h,.84],.034,rail,5)
    rod(1.64,h-.5,1.64,.027,1,rail,5)
  })
  const deck=[[-1.7,-1.7],[1.7,-1.7],[1.7,1.7],[-1.7,1.7]]
  const stair=[[-1.65,-1.65],[.84,-1.65],[.84,-.84],[-.84,-.84],[-.84,.84],[-1.65,.84]]
  api.prism(deck,top-.3,top,'#d4dbdb',[stair])
  poly(deck,top-.3,shade,[stair])
  for(let i=0;i<4;i++)frame(0,0,i*pi/2,()=>{
    box(0,top+.98,1.58,3.2,.07,.08,rail)
    box(0,top+.11,1.58,3.2,.22,.08,rail)
    for(let j=-8;j<=8;j++)box(j*.1975,top+.55,1.58,.047,.82,.047,rail)
  })
}
