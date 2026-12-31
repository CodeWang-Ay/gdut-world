import {ufoEvent} from '../../campuses/university-town/src/ufo.js'

// Anchor the beam on an outdoor walking stop, including its local ground
// height. The manual encounter and the random night pass share this route.
export const sightings={
  longdong:['plaza','圆形广场'],
  // Face the opening between the library and No. 5, clear of the facade.
  'dongfeng-road':['library','图书馆前',1.22],
  shahe:['sport','篮球场'],
  panyu:['field','田径场'],
  jieyang:['lawn','中轴草坪']
}
export function sightingSite(id,nav,stops){
  const [place,name,turn=0]=sightings[id]
  const {x,y,z,yaw}=nav.spawn(stops[place])
  return {place,name,x,ground:y,z,yaw:yaw+turn}
}

export function campusSightings({campusId,walker,scene,events,stopSound,redraw}){
  const site=sightingSite(campusId,walker.nav,walker.stops)
  const camera=walker.camera
  const session={id:'ufo',mode:{frozen:true,key:()=>true,actor:null}}
  const ufo=ufoEvent({scene,camera},{
    site,
    stop(){walker.release();stopSound()},
    wake(){
      events.setNight(false)
      walker.arrival('gate')
    }
  })
  const $=id=>document.getElementById(id)
  $('ufoStart').querySelector('strong').textContent=site.name.replace(/前$/,'')+' UFO'
  $('ufoStart').setAttribute('aria-label',site.name+' UFO · 前往目击')
  $('ufoHint').textContent='晴夜 · '+site.name
  $('walkShot').addEventListener('click',()=>ufo.photograph())
  function start(){
    events.stop()
    walker.arrival(site.place)
    walker.position.yaw=site.yaw
    walker.position.pitch=.9
    events.setNight(true)
    ufo.start()
    redraw()
  }
  function frame(dt,p,{frozen},views){
    const drone=views?.drone
    const eligible=events.night&&!events.playing&&(!views?.current||!!drone)
    const player=!views?.current&&!walker.rides.kind?p:null
    const active=ufo.tick(dt,{eligible,player,drone,paused:document.hidden||frozen})
    if(ufo.lifting){
      const {actor,view}=ufo.liftPose()
      session.mode.actor=actor
      if(camera.view?.enabled)camera.clearViewOffset()
      camera.position.set(view.x,view.y,view.z)
      camera.rotation.set(view.pitch,view.yaw,0,'YXZ')
      camera.updateMatrixWorld()
    }
    return active
  }
  return {start,frame,clear:ufo.clear,get active(){return ufo.active},
    get current(){return ufo.lifting?session:null}}
}
