import {atlasWalking} from '../../../packages/player/atlas.mjs'
import {makeNavigation,stops,choices,guideStep,routes,gatePortrait} from './navigation.mjs'
import {where,branch,world,local} from './indoor-plan.mjs'
import {entry} from './grounds.mjs'
import {signage} from './signage.mjs'
import {floorMap} from './floor-map.mjs'
import {boundary} from './mesh.mjs'
import {leafSprays} from './leaves.mjs'
import {walkTiles} from './tiles.mjs'
import {surroundings} from './environment.mjs'

function locationName(p){
  if(p.z< -152&&p.z> -199&&p.y>1)return '人行天桥'
  if(p.z>68&&p.z<133&&Math.abs(p.x+18-(p.z-145)*.128)<8)return '林荫校道'
  if(Math.hypot(p.x+30,p.z-52)<12)return '中央花坛'
}

export function walking(options){
  return atlasWalking(options,{
    makeNavigation,stops,choices,guideStep,routes,boundary,signage,leafSprays,walkTiles,surroundings,
    gatePortrait,where,floorMap,locationName,
    region:p=>p.z< -198?'北苑生活区':'南苑教学区',
    routeTitle:(p,route)=>p.z< -196&&route===routes[4]?'前往北苑食堂':route.title,
    routeView(route){
      if(route===routes[0]||route===routes[6])return 'teach'
      if(route===routes[2])return 'library'
    },
    // The camera can stand on the roadway beyond the gate's pedestrian crossing.
    cameraOutside(p,x,z){
      if(Math.hypot(p.x-gatePortrait[0],p.z-gatePortrait[1])>5)return false
      const [u,v]=local(entry,x,z)
      return Math.abs(u)<6&&v>=16
    },
    photoView:view=>view==='libsky'||view==='libtop',
    lens(view){
      if(view==='libsky')return [92,97]
      const wide=['teach','library','libtop','libstudy'].includes(view)||view.startsWith('class')
      return [wide?79:61,101]
    },
    frameView(camera,view,p,eye){
      // Look over the parapet with the player's feet safely on the gallery.
      if(view==='libtop'){
        const [x,z]=world(branch,4.92,8.17)
        camera.position.set(x,eye+.19,z)
      }
    },
    skip:/校道|正门|天桥|车辆/,drawRoutes:[0,1,2,3,4],
    drawBase:poly=>poly([[-106,-178],[161,-178]],'#879799',true,33),
    drawIcons(c,poly){
      c.beginPath();c.arc(-30,52,8,0,2*Math.PI);c.fillStyle='#6c9859';c.fill()
      poly([[-34.4,-154],[-8.8,-154]],'#fff',true,4)
      poly([[-39.5,-197],[-3.7,-197]],'#fff',true,4)
      poly([[-21.6,-154],[-21.6,-197]],'#fff',true,5)
    }
  })
}
