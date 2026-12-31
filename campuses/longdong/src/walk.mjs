import {createWalker} from '../../../packages/player/walk.mjs'
import {createVehicles} from './vehicles.mjs'
import {makeNavigation,stops,inward,portraitStart,roadPoint,routeZ,towardPlaza,headingTo,inwardPath} from './navigation.mjs'
import {teaching,branch,world,local,where} from './indoor-plan.mjs'
import {signage} from './signage.mjs'
import {floorMap} from './floor-map.mjs'
import {boundary} from './mesh.mjs'
import {lakes} from './grounds.mjs'
import {leafSprays} from './leaves.mjs'
import {walkTiles} from './tiles.mjs'
import {surroundings} from './environment.mjs'
import {buildRowing} from './rowing.mjs'
const {PI,abs,hypot,min,max}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
function radar(camp){
  const tile=document.createElement('canvas')
  tile.width=tile.height=2560
  const c=tile.getContext('2d')
  c.translate(1280,1280);c.scale(2.5,2.5)
  c.fillStyle='#cbd5cf';c.fillRect(-512,-512,1024,1024)
  function poly(p,color,stroke=false,w=0){
    c.beginPath();p.forEach(([x,z])=>c.lineTo(x,z))
    if(stroke){c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  poly(boundary,'#bed4a7')
  poly([[448,-115],[454,33],[479,133]],'#ffffff',true,15)
  poly([[422,12],[454,18]],'#ffffff',true,17)
  for(let lake of lakes)poly(lake,'#6bb9c1')
  for(let [p,d] of camp.userData.lanes)poly(p,'#fffdf3',true,d*1.85)
  for(let v of camp.userData.foot){
    if(v.name.startsWith('校道 ·')||v.name==='正门 · 迎龙路入口'||v.name.includes('林丘')||v.name.includes('广场')||v.name.includes('水塘')||v.name.includes('栈道')||v.name.includes('车辆'))continue
    poly(v.p,v.name.includes('场')?'#84b794':'#829c99')
  }
  poly([roadPoint(393),roadPoint(399)],'#839a9e',true,1.6)
  for(let [r,col] of [[40,'#fff'],[29,'#b8b4a1'],[25,'#ecdbc0'],[14,'#d5c197']]){
    c.beginPath();c.arc(162,-46,r,0,2*PI);c.fillStyle=col;c.fill()
  }
  for(let p of [[-42,-284],[-210,210]]){
    c.fillStyle='#67a986';c.fillRect(p[0]-24,p[1]-34,48,68)
  }
  c.setLineDash([3,4])
  poly([[447.5,routeZ(447.5)],...Array.from({length:139},(_,i)=>[438-2*i,routeZ(438-2*i)])],'#d39646',true,1.68)
  c.setLineDash([])
  return {tile,scale:2.5}
}
function destination(p,inside){
  if(inside)return null
  const [x,z]=local(teaching,p.x,p.z)
  if(z>5.9&&z<93&&abs(x)<(z>40?5:4.1))return teaching
  const [u,v]=local(branch,p.x,p.z)
  if(v>1.46&&v<=48&&abs(u)<3.02||v>48&&v<=66&&abs(u-3.36)<1.85)return branch
  const axis=p.x>388?roadPoint(p.x)[1]:routeZ(p.x)
  if(p.x>163&&abs(p.z-axis)<(p.x>210?4.51:2.75))return 'avenue'
  return null
}

const tour={
  smooth:true,
  options(p,inside,view){
    const guide=destination(p,inside)
    const text=guide==='avenue'?'走到圆广':guide===branch?'走进图书馆':'走进教学楼'
    const main=guide?{guide,text}:null
    if(guide==='avenue'||(!inside&&!guide))return [main]
    if(hypot(p.x-162,p.z+46)<12)return [main,{guide:branch,text:'走进图书馆'}]
    if(inside?.f===branch){
      const up=view==='overhead'
      return [main,{place:up?'roof':'overhead',text:up?'仰望天窗':'回廊俯瞰'}]
    }
    return [main,guide===branch?{place:'plaza',text:'回到圆广'}:{place:'library',text:'去图书馆门前'}]
  },
  distance(p,guide){
    if(guide==='avenue')return hypot(p.x-162,p.z+46)
    return local(guide,p.x,p.z)[1]-(guide===teaching?2.95:-17.12)
  },
  step(p,guide,boost){
    if(guide!=='avenue'){
      const next=inwardPath(guide,p,boost)
      return next.dist<.146?{done:true}:{...next,rate:3}
    }
    const dx=p.x-162
    if(dx<.3)return {done:true,yaw:headingTo(teaching,p)}
    const [vx,vz]=towardPlaza(p,min(boost?7.8:4.75,dx*4))
    const yaw=inward+clamp((36-dx)/32,0,1)*(headingTo(teaching,p)-inward)
    return {vx,vz,yaw,pitch:.032+clamp((48-dx)/48,0,1)*.105,rate:4.6}
  }
}
const photoView=view=>view==='overhead'||view==='roof'

export function walking(options){
  const {sites}=options
  const names={gate:'迎龙路正门',avenue:'芒果树大道',...Object.fromEntries(sites.slice().reverse().filter(s=>s.id!=='gate').map(s=>[s.id,s.title]))}
  function location(p){
    const fromAxis=abs(p.z-roadPoint(p.x)[1])
    if(p.x>407&&fromAxis<15)return '迎龙路正门'
    if(p.x>205&&fromAxis<13)return abs(p.x-318)<12?'外区入口':'芒果树大道'
    if(hypot(p.x-162,p.z+46)<27)return '圆形广场'
    let d=Infinity,name='龙洞校区'
    for(let [id,s] of Object.entries(stops)){
      if(!names[id])continue
      let ds=hypot(p.x-s[0],p.z-s[1])
      if(ds<d){d=ds;name=names[id]}
    }
    return d>72?'龙洞校区':name
  }
  return createWalker(options,{
    makeNavigation,createVehicles,stops,radar,signage,floorMap,surroundings,walkTiles,leafSprays,where,tour,location,
    rowing:buildRowing(options.scene,options.night),
    gatePortrait:portraitStart,clearViewOnMove:true,photoView,
    lens:view=>photoView(view)?[92,97]:[61,101],
    // The portrait start is right at the end of the walkable strip.
    cameraOutside:(p,x)=>x>448&&p.x>440,
    frameView(camera,view){
      if(view==='overhead'){
        const [x,z]=world(branch,0,-29.37)
        camera.position.x=x;camera.position.z=z
      }
    }
  })
}
