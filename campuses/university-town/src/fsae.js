import {node,parts,shadow} from './vehicleParts.js'
import {carMirrors} from './a5Mirrors.js'
import {fsaeBody,noseZ} from './fsaeBody.js'
import {frontEdge} from './fsaeWings.js'
import {fsaeCockpit} from './fsaeCockpit.js'
import {fsaeWheels} from './fsaeWheels.js'
import {fsaeWake} from './fsaeWake.js'

// Game dimensions in metres, with the origin midway between the axles.
export const frontReach=-Math.min(noseZ,...Object.values(frontEdge))
export const carLength=frontReach+1.54,carWidth=1.54,wheelbase=1.64

function lights(body,wing){
  const front=parts(wing,'FSAE · 前翼灯带'),rear=parts(body,'FSAE · 后制动灯')
  const nose=parts(body,'FSAE · 鼻锥灯带')
  for(const s of [-1,1]){
    front.box(0x4c5362,s*.463,.096,.098,.179,.013,.014,.005)
    nose.box(0x4c5362,s*.054,.395,noseZ+.013,.078,.017,.019,.006,[0,-.31*s,0])
  }
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)
    rear.box(0xcc101c,i*.019,.264+.018*j,1.089,.015,.014,.009,.002)
  const leds=front.finish().material,stop=rear.finish().material
  const backup=nose.finish()
  backup.material.dispose()
  backup.material=leds
  function setFrontWing(mode){
    wing.visible=mode!=='off'
    wing.position.y=mode==='raised'?.06:0
    backup.visible=!wing.visible
  }
  setFrontWing('standard')
  leds.emissive.setHex(0xe7f6ff);stop.emissive.setHex(0xff0810)
  function setHeadlights(on){leds.emissiveIntensity=on?2.3:0}
  setHeadlights(false)
  return {setHeadlights,setFrontWing,animate(state){
    setHeadlights(state.headlights)
    stop.emissiveIntensity=state.braking?2.1:state.headlights?.79:.18
  }}
}
export function makeFSAE(parent,studio=false,onArtworkReady){
  const root=node(parent,'广工 FSAE'),body=node(root,'车身')
  root.userData.isPlayerVehicle=true
  const shade=shadow(root,2.45,4.4,-.08)
  shade.position.y=.011;shade.material.color.setScalar(.06)
  const wing=node(body,'FSAE · 前翼总成')
  const paint=fsaeBody(body,wing,studio,onArtworkReady),wheels=fsaeWheels(body,studio)
  const cab=fsaeCockpit(root,studio),lamps=lights(body,wing)
  const wake=studio?null:fsaeWake(body)
  const reflection=node(root,'后视镜画面')
  reflection.visible=false
  const mirrors=studio?null:carMirrors(root,reflection,{
    centre:null,door:[.406,.62,-.479,.116,.049,.009,-.31],eye:[0,.91,1.48]
  })
  return {root,mirrors,rearAxle:{halfTrack:.63,z:wheelbase/2},
    repaint(hex){
      const champion=paint.repaint(hex)
      wheels.setChampion(champion)
      cab.setChampion(champion)
    },
    setHeadlights:lamps.setHeadlights,
    setFrontWing(mode){
      lamps.setFrontWing(mode)
      paint.setWingVisible(wing.visible)
    },
    cockpit(inside){
      reflection.visible=inside&&!studio
      cab.cockpit(inside)
    },
    animate(state){
      wheels.animate(state);lamps.animate(state);cab.animate(state);wake?.(state)
    }}
}
