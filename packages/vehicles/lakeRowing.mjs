import {buildRowingController} from '../../campuses/university-town/src/rowingController.js'
import {course} from './rowingCourse.mjs'

// Each route works in both directions. The selected destination controls
// guidance only. A player can always dock at any reachable landing.
export function buildLakeRowing(scene,night,{lake,docks,routes,...options}){
  const centers=docks.map(d=>({...d.berths[1],name:d.name}))
  const guides=docks.map(()=>new Map())
  for(const [a,b,points] of routes){
    const guide=course(centers[a],centers[b],points)
    guides[a].set(b,p=>guide(p,false))
    guides[b].set(a,p=>guide(p,true))
  }
  let from,to
  function onStation(name,home){
    from=docks.findIndex(d=>d.name===name)
    to=home===name?guides[from].keys().next().value:docks.findIndex(d=>d.name===home)
  }
  const rowing=buildRowingController(scene,night,{...options,onStation})
  function switchDestination(p){
    if(!rowing.active||rowing.returning||rowing.landingAt(p))return
    const choices=[...guides[from].keys()]
    to=choices[(choices.indexOf(to)+1)%choices.length]
  }
  function status(p){
    if(!rowing.active)return ''
    if(rowing.returning)return '正在返航，操作船桨可取消'
    const landing=rowing.landingAt(p)
    if(landing)return '已到'+landing+'，可下船或掉头'
    return guides[from].get(to)(p)
  }
  rowing.fleet.name=lake+' · 手划船'
  return Object.assign(rowing,{status,switchDestination,location:lake})
}
