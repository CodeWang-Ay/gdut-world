import {createWalker} from './walk.mjs'
import {createVehicles} from '../vehicles/atlas.mjs'

const {hypot}=Math
function radar(camp,{boundary,waters=[],routes,drawRoutes=[0],scale=2.5,drawBase,drawIcons,skip=/校道|车辆|绿化/}){
  const tile=document.createElement('canvas')
  tile.width=tile.height=2560
  const c=tile.getContext('2d'),extent=1280/scale
  c.translate(1280,1280);c.scale(scale,scale)
  c.fillStyle='#cbd5cf';c.fillRect(-extent,-extent,extent*2,extent*2)
  function poly(p,color,stroke=false,w=0){
    c.beginPath();p.forEach(([x,z])=>c.lineTo(x,z))
    if(stroke){c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  poly(boundary,'#bed4a7')
  for(const lake of waters)poly(lake,'#72bdcb')
  drawBase?.(poly)
  for(const [p,d] of camp.userData.lanes)if(d<21)poly(p,'#fffdf3',true,d*1.85)
  for(const v of camp.userData.foot){
    if(skip.test(v.name))continue
    poly(v.p,v.name.includes('场')?'#84b794':'#829c99')
  }
  drawIcons?.(c,poly)
  c.setLineDash([3,4])
  for(const index of drawRoutes)poly(routes[index].path,'#c58331',true,1.47)
  c.setLineDash([])
  return {tile,scale}
}

// These four campuses guide visitors along polylines. Keep the nearest
// segment, including the current level, when pausing and resuming a tour.
function routeTour({choices,guideStep,routes,routeTitle,routeView}){
  return {
    resume:true,
    options(p,inside,view,resume){
      const list=choices(p)
      const matches=resume?[resume,...list.filter(m=>m.route!==resume.route)]:list
      return matches.slice(0,2).map(guide=>({
        guide,text:routeTitle?.(p,guide.route)??guide.route.title
      }))
    },
    distance:(p,guide)=>guideStep(p,guide,false).dist,
    step(p,guide,boost){
      const {dist,angle,pitch,vx,vz}=guideStep(p,guide,boost)
      if(dist>=.115)return {vx,vz,yaw:angle,pitch}
      const {route}=guide
      const view=routeView?routeView(route):route===routes[1]?'gate':'route'
      return {done:true,yaw:route.yaw,pitch:route.pitch,view}
    }
  }
}

export function atlasWalking(options,campus){
  const {stops,name,locationName,region}=campus
  const names=Object.fromEntries(options.sites.map(s=>[s.id,s.title]))
  const locations=Object.entries(stops).filter(([id])=>names[id])
  function location(p){
    const label=locationName?.(p)
    if(label)return label
    let nearest=58,title=region?.(p)??name
    for(const [id,s] of locations){
      const d=hypot(p.x-s[0],p.z-s[1],p.y-(s[4]||0))
      if(d<=nearest){nearest=d;title=names[id]}
    }
    return title
  }
  return createWalker(options,{
    lens:view=>view==='gate'?[60,123]:[73,106],
    ...campus,createVehicles,location,tour:routeTour(campus),radar:camp=>radar(camp,campus)
  })
}
