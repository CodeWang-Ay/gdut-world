import {node,parts} from './vehicleParts.js'
import {finishTrim} from './cabinTrim.js'
import {mx5Dashboard} from './mx5Dashboard.js'
import {mx5Seats} from './mx5Seats.js'
import {mx5Steering} from './mx5Steering.js'
import {mx5Console} from './mx5Console.js'
import {mx5Driver} from './mx5Driver.js'

export function mx5Cabin(parent,studio=false){
  const cab=node(parent,'驾驶舱')
  const soft=parts(cab,'MX-5 · 仪表台与门板',.025)
  const metal=parts(cab,'MX-5 · 银色饰件',.48)
  const seats=mx5Seats(cab,soft,metal,studio)
  const dashboard=mx5Dashboard(cab,soft,metal,studio)
  const shift=mx5Console(cab)
  const wheel=mx5Steering(cab,soft)
  const student=studio?null:mx5Driver(cab,wheel)
  finishTrim(soft,.76,.33,`
    vec3 p=localTrim;
    vec3 cells=floor(p*1120.);
    float grain=fract(52.982*fract(dot(cells,vec3(.06711,.00584,.09552))));
    float shade=.21+.54*smoothstep(.24,.74,p.y);
    outgoingLight*=shade*(.9+.2*grain);
  `)
  finishTrim(metal,.25,.68,'outgoingLight*=.89;')
  function animate(state){
    wheel.rotation.z=(state.steer??0)*1.52
    student?.animate()
    dashboard(state);shift(state)
  }
  let interior,inside=false,seat
  function cockpit(active,position){
    inside=active
    seat=position
    // Static photo views omit a seat and retain their original framing.
    // A tour always specifies which backrest, if any, surrounds the lens.
    const hidden=seat??(interior==='tan'?'both':'none')
    seats.occlude(inside&&studio?hidden:'none')
    student?.cockpit(inside)
  }
  function setInterior(value){
    if(interior===value)return
    interior=value
    seats.setInterior(value)
    dashboard.setInterior(value)
    shift.setInterior(value)
    cockpit(inside,seat)
  }
  setInterior('tan')
  animate({})
  return {animate,cockpit,setInterior}
}
