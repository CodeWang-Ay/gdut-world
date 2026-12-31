import {node,parts,finish,shadow,clearCoat} from './vehicleParts.js'
import {carMirrors} from './a5Mirrors.js'
import {exhaust} from './exhaust.js'
import {ae86Body,rear,enamel} from './ae86Body.js'
import {ae86Glass} from './ae86Glass.js'
import {ae86Rear} from './ae86Rear.js'
import {ae86Front} from './ae86Front.js'
import {ae86Wheels,halfTrack} from './ae86Wheels.js'
import {ae86Cabin} from './ae86Cabin.js'
export {carLength,wheelbase} from './ae86Body.js'

export function makeAE86(parent,studio=false){
  const root=node(parent,'丰田 AE86')
  root.userData.isPlayerVehicle=true
  const body=node(root,'车身')
  const paint=parts(body,'AE86 · 车身钣金',.24)
  const trim=parts(body,'AE86 · 防擦条、格栅与包围',.12)
  const gloss=parts(body,'AE86 · 黑色机盖与轮眉',.31)
  const shade=shadow(root,3.03,6.12)
  shade.position.y=.012
  if(studio)shade.material.color.setScalar(.08)
  ae86Body(body,paint,trim,gloss)
  const glass=ae86Glass(body,paint,trim,gloss)
  const front=ae86Front(body,paint,trim,gloss,studio)
  const tail=ae86Rear(body,paint,trim,gloss)
  const fire=exhaust(body,tail.outlets)
  finish(trim)
  enamel(gloss)
  const skin=finish(paint)
  clearCoat(skin,.33)
  skin.material.envMapIntensity=.66
  const move=ae86Wheels(body,studio)
  const cab=ae86Cabin(root,studio)
  const reflection=node(root,'后视镜画面')
  reflection.visible=false
  const mirrors=studio?null:carMirrors(root,reflection,{
    centre:[0,1.195,-.043,.212,.055,.005],
    door:[.877,.978,-.444,.172,.085,.011,-.126],eye:[0,1.09,1.39]
  })
  skin.material.color.setScalar(.78)
  return {root,mirrors,rearAxle:{halfTrack,z:rear},
    setLights:front.setLights,setHeadlights:front.request,
    tickLights:front.tickLights,cancelLightDemo:front.cancelDemo,
    get popupsOn(){return front.raised},
    get headlightsLit(){return front.lit},
    repaint(color){
      skin.material.color.setHex(color)
      skin.material.color.multiplyScalar(.78)
    },
    cockpit(inside,seat='driver'){
      glass(inside)
      cab.cockpit(inside,seat)
      reflection.visible=inside&&!studio
    },
    animate(state){
      move(state);cab.animate(state);front.animate(state);tail.animate(state);fire(state)
    }}
}
