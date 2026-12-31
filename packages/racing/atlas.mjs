import {routeArrows} from '../player/routeArrows.mjs'
import {racePanel} from '../../campuses/university-town/src/race.js'
import {raceMarker} from '../../campuses/university-town/src/raceMarker.js'
import {atlasTracks} from './tracks.mjs'

export function createRace({campusId,walker,scene,camp,redraw,tip,begin,finish}){
  const courses=atlasTracks.filter(t=>t.campusId===campusId)
  const invitation=location.hash.startsWith('#ring-race?')
    ?new URLSearchParams(location.hash.slice('#ring-race?'.length)):null
  let invited=!!invitation,club,arrows
  const campus={
    guide(goal){this.goal=goal;this.path=[]},
    driving:{setRacing(on){
      walker.vehicles.driving.setRacing(on)
      if(on)arrows=routeArrows(scene,walker.nav)
      else{arrows?.dispose();arrows=null}
    }}
  }
  // Construct after the first walking entry, when the real navigation and
  // vehicle systems exist. A standalone invitation enters this same path.
  function open(){
    club??=racePanel({
      courses,campus,scene,rides:walker.rides,player:()=>walker.position,
      marker:raceMarker,stop:walker.release,message:tip,
      capture(){
        walker.renderer.render(scene,walker.camera)
        return walker.renderer.domElement
      },
      courseMap:{
        roads:camp.userData.lanes.map(([path])=>path),
        footprints:camp.userData.foot.filter(f=>!/校道|车辆|绿化/.test(f.name)).map(f=>f.p),
        water:camp.userData.waters??[]
      },
      launch(car,goal){
        begin()
        const {x,z,yaw}=goal
        const y=walker.nav.level(x,z)
        walker.arrival('gate',{x,y,z,yaw,pitch:0})
        const bike=car==='bike'
        if(bike||walker.vehicles.selectCar(car,walker.position))walker.transport(bike?'bike':'car')
        campus.guide(goal)
        redraw()
        return ()=>{
          // Restore the pre-race surface before remounting a parked off-road car.
          walker.vehicles.driving.setRacing(false)
          finish()
        }
      }
    })
    if(invited){
      invited=false
      club.open(invitation.get('room')||undefined,invitation.get('track')||undefined)
    }else club.open()
  }
  return {
    open,get invited(){return invited},
    get active(){return !!club?.active},
    get busy(){return !!club?.blocked},
    get frozen(){return !!club?.blocked},
    key(e){
      if(e.code!=='Escape')return false
      club.cancel()
      return true
    },
    frame(dt,p){
      if(!club?.active)return false
      if(!club.blocked||!campus.path.length)campus.path=campus.goal.nextPath(p)
      arrows.draw(p,campus.path)
      club.tick()
      return true
    }
  }
}
