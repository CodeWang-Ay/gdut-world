import {atlasWalking} from '../../../packages/player/atlas.mjs'
import {makeNavigation,stops,choices,guideStep,routes} from './navigation.mjs'
import {name} from './profile.mjs'
import {signage} from './signage.mjs'
import {boundary,waters} from './layout.mjs'
import {leafSprays} from './leaves.mjs'
import {walkTiles} from './tiles.mjs'
import {surroundings} from './environment.mjs'
import {buildRowing} from './rowing.mjs'

const {PI,hypot,max,min}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
function gateBlend(p){
  const d=hypot(p.x-stops.gate[0],p.z-stops.gate[1])
  const k=clamp((d-.65)/15,0,1)
  return k*k*(3-2*k)
}

// Keep the architectural photograph's shifted lens and low eye height when
// looking out from the north gate. Chase cameras use the normal walking lens.
function projection(camera,p,first){
  const aspect=innerWidth/innerHeight
  const normal=clamp(2*Math.atan(Math.tan(PI*.245)/aspect)*180/PI,73,106)
  const portrait=clamp(2*Math.atan(.525/aspect)*180/PI,31,102)
  const blend=first&&!p.driving?gateBlend(p):1
  const fov=portrait+(normal-portrait)*blend
  if(camera.aspect===aspect&&camera.fov===fov&&camera.view?.fullHeight===innerHeight)return
  camera.aspect=aspect;camera.fov=fov
  const shift=stops.gate[3]*(1-blend)
  const pixels=-innerHeight*.5*Math.tan(shift)/Math.tan(fov*PI/360)
  camera.setViewOffset(innerWidth,innerHeight,0,pixels,innerWidth,innerHeight)
}
export function walking(options){
  return atlasWalking(options,{
    name,makeNavigation,stops,choices,guideStep,routes,boundary,waters,signage,leafSprays,walkTiles,surroundings,
    rowing:buildRowing(options.scene,options.night),
    drawRoutes:[0,2],scale:1.6,skip:/校道|车辆|绿化|水域|铺地|^广场/,
    overview:{left:-762,right:762,top:720,bottom:-720,near:25,far:1800},
    fog:p=>.00120+.00066*gateBlend(p),
    eyeHeight:p=>1.01+.62*gateBlend(p),
    projection,
    frameView(camera,view,p){
      camera.rotation.x-=stops.gate[3]*(1-gateBlend(p))
    }
  })
}
