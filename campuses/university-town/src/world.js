import {playerFov} from '../../../packages/player/showcase.js'
import {mobile} from '../../../packages/travel/mobile.js'
import {spineAxis} from './academicPlan.js'
import {lakeLink} from './thirdGallery.js'
import {teachingShift} from './teachingShift.js'
import {driveAxis} from './techPlan.js'
import {inComputerHall} from './computerWalk.js'
import {courtStart,courtEnd,computerAxis,courtEdge} from './computerPlan.js'
import {westAt} from './westDormPlan.js'
import {westDiningAt} from './westDiningPlan.js'
import {splitAt} from './splitDormPlan.js'
import {roomAt} from './valleyPlan.js'
import {atCrossing} from './crossingPlan.js'
import {onSixthBalcony,onCornerDeck} from './complexSixth.js'
import {northAt} from './northDormPlan.js'
import {flightBackdrop} from './flightBackdrop.js'
import {buildWeather} from './campusWeather.js'
import * as T from 'three'
import {noiseTexture} from './materials.js'
import {districtAt} from './campusUI.js'
import {buildDrone} from './drone.js'
import {flightForeground} from './flightForeground.js'
import {skydiveScene} from './skydiveScene.js'
import {flightNear} from './droneCamera.js'
import {campusView} from './freeFlight.js'
import {buildFlightCollision} from './flightCollision.js'
import {buildCampus} from './campus.js'
import {promoFilm} from './promoFilm.js'
import {regionHighlight} from './regionHighlight.js'

export function buildWorld(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=!mobile
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const noise=noiseTexture(),scene=new T.Scene()
  const camera=new T.PerspectiveCamera(62,1,.045,540)
  const hemi=new T.HemisphereLight('#e2f2ff','#ddc8b7',2.02)
  const campusSun=new T.DirectionalLight('#fff1d6',1.93)
  campusSun.castShadow=true
  campusSun.shadow.bias=-.00012
  campusSun.shadow.normalBias=.041
  scene.add(hemi,campusSun,campusSun.target)
  scene.background=new T.Color('#aad8f5')
  scene.fog=new T.FogExp2('#d7e8f4',.0041)
  const campus=buildCampus(scene,noise,camera)
  const east=campus.east
  const weather=buildWeather(scene,campus.sky,noise,campus.rides.beam)
  const horizon=flightBackdrop(scene)
  campusSun.shadow.mapSize.set(2048,2048)
  let airing,shadowZone,highlight,film,drone,foreground,drop
  function indoors(p){
    if(p.aerial)return false
    const under=(x,z,w,d)=>Math.abs(p.x-x)<w&&Math.abs(p.z-z)<d
    return !!roomAt(p.x,p.z,p.ground)||!!westAt(p.x,p.z)||!!northAt(p.x,p.z)||!!splitAt(p.x,p.z)||campus.dorm.inside(p.x,p.z)||campus.atDining(p.x,p.z)
      ||!!westDiningAt(p.x,p.z)||campus.market.inside(p.x,p.z)||campus.labInteriors.owns(p)||campus.administration.inside(p)||under(1115,726.2,40.5,30.6)||under(858,290,38,35)
      ||(inComputerHall(p.x,p.z,p.ground)&&!(p.x>courtStart&&p.x<courtEnd&&Math.abs(p.z-computerAxis)<courtEdge))
      ||(under(1207,997,38,18)&&!onSixthBalcony(p)&&!onCornerDeck(p))
  }
  function draw(p){
    renderer.localClippingEnabled=p.zone==='deckPlan'
    const zone=(!p.aerial||p.freeFlight)&&atCrossing(p.x,p.z)?'worldCrossing':
      p.culture||!p.aerial&&p.x>620&&p.x<1000&&p.z>407&&p.z<634?'culture':
      p.zone||(!p.aerial&&p.x>1278&&p.x<1360&&p.z>880&&p.z<1007?'engineering':!p.aerial&&districtAt(p.x,p.z,p.ground))||'south'
    // One cached shadow frustum for the moving camera. Chapter changes
    // should never rotate the sunlight or move a shadow across a facade.
    const computer=!p.aerial&&inComputerHall(p.x,p.z,p.ground)
    const lightZone=p.flight?'flight':p.northTrack?'northTrack':computer?'computer':
      !p.aerial&&p.x>1183&&p.x<1260&&p.z>402&&p.z<468?'techCourt':zone
    const shadowKey=(lightZone==='dorm'&&p.aerial?'eastAerial':lightZone)+(weather.lowSun?'-sunset':'')
    if(shadowZone!==shadowKey){
      shadowZone=shadowKey
      const [x,z,size]={
        computer:[(courtStart+courtEnd)/2,computerAxis,52],
        tech:[1250,415,171],techCourt:[1222,431,57],pinkGrove:[1060,433,44],worldCrossing:[1000,451,76],valleyBridge:[1107,451,54],pitchSteps:[1000,740,45],zhixing:[1095,1075,48],teachingArea:[1260,535,305],park:[654,47,185],parkWoods:[628,248,190],
        gymCourts:[512,507,96],academicSpine:[spineAxis,847,221],labBridge:[1618,846,174],lakeBridges:[lakeLink.x,1033,78],
        splitDorms:[980,294,98],faculty:[903,132,178],
        erfan:[864,290,69],erfanRoof:[850,290,83],erfanNorth:[882,263,39],
        lakeWing:[1245,1066,96],adminGallery:[1251,1072,60],complexGallery:[1251,999,60],southAccess:[driveAxis,1180,104],gatePlan:[1252,1015,149],deckPlan:[1291,1034,94],waterCourts:[1207,1034,144],courtView:[1294,1060,109],flowerBridge:[1195,1122,111],southBend:[1037,1040,265],west:[268,222,303],complexCourt:[1263,1025,85],complexLake:[1187,993,70],complex:[1207,997,103],westRoads:[582,564,504],gym:[562,504,135],grove:[486,629,133],tennis:[509,511,148],poolView:[604,550,115],courtWall:[676,612,134],gallery:[731,606,95],gymBridge:[626,390,100],gymWide:[624,530,182],teachingRoads:[1295,754,542],teaching:[1470,741,330],academic:[1495,834,280],engineering:[1336,880,192],
        eastLink:[1126,264,130],canteenPlan:[1072,130,94],eastMap:[1030,184,299],market:[1025,132,67],flight:[970,680,963],courts:[796,682,238],dorm:[1105,173,p.aerial?139:72],south:[1260,1078,126],sports:[925,823,204],culture:[848,531,184],valley:[1146,543,197],
        aLayout:[908,742,116],sportsMap:[925,823,204],garden:[1100,757,188],library:[1137,730,186],crossing:[1061,382,189],avenue:[driveAxis,725,259],
        lectureHall:[1292,572,76],lecture:[1290,631,193],lecturePlan:[1290,611,207],twin:[1370+teachingShift,550,134],cricket:[319,601,128],northTrack:[731,530,147],
      }[lightZone]
      campusSun.target.position.set(x,0,z)
      if(weather.lowSun)campusSun.position.copy(campusSun.target.position).addScaledVector(weather.lowSun,size*1.52)
      else if(p.flight)campusSun.position.set(x-540,1050,z+444)
      else if(p.northTrack)campusSun.position.set(x-205,64,z-34)
      // High sun reaches the trees through the narrow opening between wings.
      else if(computer)campusSun.position.set(x-19,74,z+6)
      else if(zone==='worldCrossing')campusSun.position.set(x+80,97,z-77)
      else if(zone==='courtWall')campusSun.position.set(x-117,107,z-66)
      else if(zone==='south')campusSun.position.set(1160,145,1158)
      else if(zone==='culture')campusSun.position.set(x+41,151,z+116)
      else campusSun.position.set(x-size*.59,size*1.05,z+size*.46)
      Object.assign(campusSun.shadow.camera,{left:-size,right:size,bottom:-size,top:size,far:size*2.6+120})
      campusSun.shadow.camera.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate=true
    }
    if(airing!==east.west.airing){
      renderer.shadowMap.needsUpdate=true
      airing=east.west.airing
    }
    const fov=p.aerial&&Number.isFinite(p.fov)?p.fov:playerFov(campus.rides.kind,camera.aspect,p.showcase)
    const near=p.model?p.y*.03:(p.flight||p.freeFlight)?flightNear(p):p.local?1.5:p.aerial?80:.045
    const observer=campusView(p)
    const inside=!p.flight&&indoors(observer)
    const far=p.aerial?12000:inside&&!campus.library.under(p.x,p.z,p.ground)?204:540
    if(fov!==camera.fov||near!==camera.near||far!==camera.far){
      camera.near=near;camera.far=far;camera.fov=fov;camera.updateProjectionMatrix()
    }
    if(p.model){
      const a=camera.aspect
      camera.setViewOffset(a,1,-p.model.spread*a,-p.model.drop,a,1)
    }else if(camera.view?.enabled)camera.clearViewOffset()
    camera.position.set(p.x,p.y??(p.ground+1.62),p.z)
    camera.rotation.set(weather.fireworkPitch(p.pitch,p),p.yaw,p.roll??0,'YXZ')
    horizon.visible=!!(p.flight||p.skydive)
    const separate=(p.drone||p.skydive)&&near>.2
    const parent=separate?(foreground??=flightForeground(renderer,camera,hemi,campusSun)).layer:scene
    if(p.skydive)drop??=skydiveScene(scene,noise)
    drop?.(p.skydive,parent)
    if(p.drone){
      drone??=buildDrone(scene)
      if(drone.root.parent!==parent)parent.add(drone.root)
      drone.update(p.drone)
    }else if(drone)drone.root.visible=false
    campus.prepare(observer)
    camera.updateMatrixWorld(true)
    weather.prepare(inside?observer:p,camera,inside)
    campus.rides.renderMirrors(renderer,scene,p)
    if(p.aerial&&p.region&&!p.flight){
      highlight??=regionHighlight(renderer)
      highlight.draw(scene,camera,p.region)
    }else{
      if(highlight){highlight.dispose();highlight=null}
      renderer.render(scene,camera)
      if(separate)foreground.draw()
    }
    if(p.caption||p.showNames){
      if(!film){
        campus.warmFlight(renderer,camera)
        film=promoFilm()
      }
      film.draw(renderer,camera,p)
    }else if(film){
      film.dispose()
      film=null
    }
  }
  function resize(video){
    // Keep the apparent label size constant across 1080p, 1440p and 4K.
    const w=video?.width??window.innerWidth,h=video?.height??window.innerHeight
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    const ratio=video?(w>h?h/720:w/540):Math.min(mobile?1.2:1.7,devicePixelRatio,2000/Math.max(w,h))*Number(canvas.dataset?.quality||1)
    renderer.setDrawingBufferSize(video?w/ratio:w,video?h/ratio:h,ratio)
  }
  resize()
  let collision
  function traceFlight(pose,dx,dy,dz){
    collision??=buildFlightCollision(scene)
    return collision.trace(pose,dx,dy,dz)
  }
  function moveFlight(pose,dx,dy,dz){
    collision??=buildFlightCollision(scene)
    collision(pose,dx,dy,dz)
  }
  return {scene,moveFlight,traceFlight,draw,resize,east,campus,weather,renderer,camera}
}
