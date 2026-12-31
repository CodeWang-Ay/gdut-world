import {westStarts,westDestination} from './westDestinations.js'
import {westDiningStarts,westDiningDestination} from './westDiningStarts.js'
import {collegeDestination} from './collegeDestinations.js'
import {eastDestination} from './eastDestinations.js'
import {directoryTerms} from './labAtlas.js'

const digits='零一二三四五六七八九'
function normalize(text){
  const name=text.normalize('NFKC').toLowerCase().replace(/[\s·→()]/g,'')
  // Use the atlas aliases (工学一、材料学院) and accept dorm numbers in either script.
  return directoryTerms(name.replace(/([东西])(十[一二三四五六七八九]?|[一二三四五六七八九])/g,(_,area,n)=>
    area+(n[0]==='十'?10+digits.indexOf(n[1]??'零'):digits.indexOf(n))))
}
const stops={dorm:'东八一楼走廊',lib:'图书馆中庭',market:'超市入口',canteen:'一饭门前'}

// A camera position and a walkable destination can be on different floors.
// Keep the original spot for jumping and URL lookups, including its identity.
export function placeDirectory(spots,dormSpots,librarySpots,collegeStarts,libraryApproach){
  const stations=new Map(spots.map(s=>[s.key,s]))
  function entry(spot,route,via='',prefix=''){
    const label=prefix&&!spot.label.startsWith(prefix)?prefix+' · '+spot.label:spot.label
    const display=spot.viewId==='automation-entrance'?label+'（二楼）':label
    const aliases=spot.aliases??(spot.viewId==='computer-garden'?['计算机学院内天井']:
      spot.viewId?.endsWith('-entrance')?[label+'大门']:[])
    const search=[display,spot.name,spot.viewId,spot===route&&via,...aliases].filter(Boolean).map(normalize)
    return {spot,label:display,route,via,search}
  }
  function connected(spot,path){
    return entry(spot,{...path,name:spot.label},path.via)
  }
  const primary=spots.map(spot=>entry(spot,spot,stops[spot.key]??''))
  const west=westStarts.map(spot=>connected(spot,westDestination(spot)))
  const dining=westDiningStarts.map(spot=>connected(spot,westDiningDestination(spot)))
  const colleges=collegeStarts.map(spot=>connected(spot,collegeDestination(spot)))
  const east=dormSpots.map(spot=>{
    const path=eastDestination(spot)
    if(path)return connected(spot,path)
    const key=spot.routeKey??'dorm'
    return entry(spot,stations.get(key),stops[key],key==='dorm'?'东八':key==='canteen'?'一饭':'')
  })
  const library=librarySpots.map(spot=>{
    const path=libraryApproach?.(spot)
    return path?entry(spot,{...path,name:spot.label},'','图书馆')
      :entry(spot,stations.get('lib'),stops.lib,'图书馆')
  })
  // Keep the original numbered shortcuts. Include indoor stops in global searches
  // without listing the same shop or gate twice.
  const campus=[...primary,...west,...colleges,...dining]
  const labels=new Set(campus.map(item=>item.label))
  for(const row of [...east,...library]){
    if(labels.has(row.label))continue
    campus.push(row)
    labels.add(row.label)
  }
  east.push(...primary.filter(({spot})=>spot.gateRegion==='east'))
  return {campus,east,library}
}

export function matchingPlaces(entries,text){
  const query=normalize(text)
  if(!query)return entries
  // Enter should take the player to an exact match before a matching alias
  // (for example, the library atrium rather than the front steps).
  const exact=[],partial=[]
  for(const item of entries){
    if(item.search[0]===query)exact.push(item)
    else if(item.search.some(term=>term.includes(query)))partial.push(item)
  }
  return [...exact,...partial]
}
