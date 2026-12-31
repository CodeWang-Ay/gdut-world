import {onGymBridge,gymBridge,landing} from './gymPark.js'
import {valleyWalk} from './valleyEntrance.js'
import {MathUtils} from 'three'
import {inside,junctions,project,onRingRoad} from './campusPlan.js'
import {stepCuts,stepHead} from './southPlazaGrid.js'
import {adminApproachX} from './thirdGallery.js'
import {parkOutline,parkPaths,parkStop} from './parkPlan.js'
import {bridgeFrame,gardenBridges,gardenTrails,groveBank,grovePath,onGrovePath,westTurn,lakeWalk,palmWalk,shoreLink} from './libraryGardenPlan.js'

// The drives end on the north and east sides. Keep the garden's two
// crossings and the peninsula loop separate from the vehicle graph.
export const libraryRamp=[[988.4,687],[1000,687]]
const [upper,foot]=libraryRamp
const westCorner=[1000,714],westPlaza=[1053,714]
const southPlaza=gardenTrails[1][0],eastPlaza=[1174,726]
const alongLake=[lakeWalk.at(-1),[1164,774],[1174,748],eastPlaza]
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)

// The open lane between piers 11 and 12 lines up with a handrail on
// the first flight. Cross to that lane only after reaching the top.
export function adminPlazaWalk(south,admin){
  const stairX=(stepCuts[0]+stepCuts[1])/2,turn=stepHead-8
  return [[south.x,south.z],[stairX,south.z],[stairX,turn],
    [adminApproachX,turn],[adminApproachX,admin.z],[admin.x,admin.z]]
}

// Both the pitches and the garden have paths on opposite sides of a
// barrier. Rejoin only a visible segment before taking the next turn.
export function walkingPaths(maxJoin=48){
  const nodes=new Map(),edges=[]
  function node(p){
    const key=p.join(',')
    if(!nodes.has(key))nodes.set(key,{p,links:[]})
    return nodes.get(key)
  }
  function join(path,bridgeIndex=-1){
    for(let i=1;i<path.length;i++){
      const a=node(path[i-1]),b=node(path[i])
      if(a===b||a.links.some(([n])=>n===b))continue
      const length=distance(a.p,b.p)
      // Prefer the continuous western path to the pitches when the short
      // bridge saves only a few metres. The narrow decks slow walkers.
      const cost=i-1===bridgeIndex?length*1.6:length
      const [x,z]=a.p,[u,v]=b.p
      edges.push({a,b,x,z,u,v,length,cost})
      a.links.push([b,cost]);b.links.push([a,cost])
    }
  }
  // Precompute directions once for each set of destinations.
  function directions(...targets){
    const cost=new Map(),next=new Map(),pending=new Set(nodes.values())
    for(const p of targets)cost.set(node(p),0)
    while(pending.size){
      let best
      for(const n of pending)if((cost.get(n)??Infinity)<(cost.get(best)??Infinity))best=n
      if(!best)break
      pending.delete(best)
      for(const [n,d] of best.links){
        const sum=cost.get(best)+d
        if(sum<(cost.get(n)??Infinity)){cost.set(n,sum);next.set(n,best)}
      }
    }
    return (p,walk)=>{
      const start=[p.x,p.z]
      const options=edges.map(edge=>{
        const {x,z,t,d}=project(p.x,p.z,edge)
        const a=cost.get(edge.a)+t*edge.cost,b=cost.get(edge.b)+(1-t)*edge.cost
        return {join:[x,z],d,first:a<b?edge.a:edge.b,score:d*4+Math.min(a,b)}
      }).sort((a,b)=>a.score-b.score)
      function clear([x,z]){
        if(!walk)return true
        const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.3)
        for(let i=1;i<=n;i++)if(!walk(p.x+(x-p.x)*i/n,p.z+(z-p.z)*i/n))return false
        return true
      }
      for(const {join,d,first} of options){
        if(d>maxJoin||!clear(join))continue
        const path=[]
        if(d>.7&&distance(join,first.p)>.6)path.push(join)
        for(let n=first;n;n=next.get(n))path.push(n.p)
        if(path.length>1&&distance(start,path[0])<.7)path.shift()
        return path
      }
    }
  }
  return {join,directions}
}

// Navigation stops at the perimeter for drivers. On foot, connect the
// same entry to the lakeside path and rejoin the loop after a detour.
export function parkLinks(){
  const graph=walkingPaths(60)
  for(const path of parkPaths)graph.join(path)
  const lake=graph.directions(parkStop)
  const entries=['parkBend','parkHill','parkSlope','w2','westFence','westJunction','n2']
  const routes=entries.map(key=>{
    const point=junctions[key],[x,z]=point
    return {key,point,trail:[point,...lake({x,z})],leave:graph.directions(point)}
  })
  function closest({x,z}){
    const d=entry=>distance([x,z],entry.point)
    return routes.reduce((a,b)=>d(a)<d(b)?a:b)
  }
  return (p,goal,walk,ride)=>{
    const inPark=!ride&&inside(p.x,p.z,parkOutline)&&(goal.key==='park'||!onRingRoad(p.x,p.z))
    if(goal.key==='park'){
      const {key,trail}=closest(p)
      if(!ride&&onGymBridge(p.x,p.z,p.ground)){
        const [x,z]=landing
        return {key,trail,local:[[x,z,gymBridge.top],...lake({x,z})]}
      }
      return {key,trail,local:inPark&&lake(p,walk)}
    }
    if(inPark){
      const entry=closest(goal)
      if(distance([p.x,p.z],entry.point)>3)return {exit:entry.leave(p,walk)}
    }
  }
}

function gardenPaths(bases){
  const terrace=[1043,714],landing=[1043,junctions.libWest[1]]
  // The building rotated, so the old side-door spurs now sit over parts of
  // the unchanged garden and its lake walk. Keep those spurs for the four
  // library stairs, but not as shortcuts for garden/street traffic.
  function build(withBaseSpurs){
    const {join,directions}=walkingPaths()
    // Carry the centre line past each rail before turning. At the acute
    // corners of the southern bridge a turn on the last plank hits the post.
    // Both waterfront paths meet on the level apron beyond the stair feet.
    gardenTrails.forEach((path,i)=>{
      const {dx,dz}=bridgeFrame[i]
      const route=path.map(p=>{
        const end=gardenBridges[i].indexOf(p)
        if(end<0)return p
        const d=end?1.42:-1.42
        return [p[0]+dx*d,p[1]+dz*d]
      })
      join(route,path.indexOf(gardenBridges[i][0]))
    })
    join(groveBank)
    join(grovePath)
    join(shoreLink)
    join(lakeWalk)
    join(alongLake)
    join([junctions.libWest,palmWalk[0],foot,palmWalk[1],westCorner,...palmWalk.slice(2)])
    join([westCorner,terrace,westPlaza])
    join([terrace,[1043,680],landing])
    join([westPlaza,[1053,743],westTurn])
    join([eastPlaza,junctions.rail])
    if(withBaseSpurs){
      join([westPlaza,bases.west])
      join([southPlaza,bases.south])
      join([eastPlaza,bases.east])
    }
    return directions
  }
  const road=build(false)
  const stairs=build(true)

  return {hill:road(foot),track:road(palmWalk.at(-1)),road:road(junctions.libWest,landing,junctions.rail),
    stairs:stairs(bases.west,bases.south,bases.east)}
}

// Road trips stop at the kerb. Walking continues on the same map, using
// the actual landings and door openings, including when starting upstairs.
export function buildingLinks(dorm,library,routeOnHill){
  const {bases}=library,garden=gardenPaths(bases)
  const eastWalk=[junctions.art,...valleyWalk(1)],westWalk=[junctions.art,...valleyWalk(-1)]
  const valley=p=>p.x<1127?westWalk:eastWalk
  const approaches={
    north:{key:'art',trail:[...eastWalk,bases.north]},
    west:{key:'libWest',trail:[junctions.libWest,westCorner,westPlaza,bases.west]},
    east:{key:'rail',trail:[junctions.rail,bases.east]},
    south:{key:'rail',trail:[junctions.rail,...alongLake.slice().reverse(),bases.south]}
  }
  function inside(entry){
    const [x,z]=entry.trail.at(-1)
    return entry.inside??=library.path({x,z,ground:0},'atrium')
  }
  const westPath=[foot,palmWalk[1],westCorner,westPlaza,bases.west]
  const atLibrary=p=>library.onGround(p)||p.ground>0&&p.x>1059&&p.x<1160&&p.z>672&&p.z<782||
    !p.ground&&p.x>1059&&p.x<1069&&p.z>700&&p.z<730
  const inGarden=p=>p.x>=997.5&&p.x<1242&&p.z>653&&p.z<861&&
    (p.x<1062||p.x>1168||p.z>769||onGrovePath(p.x,p.z)||!p.ground&&(p.x<=1077&&p.z>=749||p.x>=1163&&p.z>=759))
  function shortcut(p,key,walk){
    if(key==='lib'){
      if(p.x<810||p.x>=997.5)return
      const path=routeOnHill(p,'libraryGate',walk)
      if(path)return [...path,...westPath.slice(1),...inside(approaches.west)]
    }else{
      // From the lake, use the east stair instead of circling the small pitch.
      if(key==='southTrack'&&inGarden(p)&&p.z>=palmWalk[2][1]){
        const local=routeOnHill(p,key,walk)
        if(local)return local
        const [x,z]=palmWalk.at(-1)
        const approach=garden.track(p,walk)
        const trail=routeOnHill({x,z},key,walk)
        if(approach&&trail)return [...approach,...trail]
      }
      let out
      if(inGarden(p))out=p.x<=foot[0]+.55&&Math.abs(p.z-foot[1])<.65?[]:garden.hill(p,walk)
      else if(atLibrary(p)){
        const west=library.path(p,'west')
        if(west){
          // The west path joins the forward route at the plaza; omit the
          // landing endpoint so a player standing on it never steps back.
          out=[...west.slice(0,-1),...westPath.slice(0,-1).reverse()]
        }else{
          // Standing on the west apron outside the landing's exact bounds:
          // join the west path directly instead of losing the route.
          out=[...westPath.slice(0,-1).reverse()]
        }
      }
      if(!out)return
      const trail=routeOnHill({x:upper[0],z:upper[1]},key,walk)
      if(trail)return [...out,upper,...trail]
    }
  }
  function from(p){
    if(p.x>785&&p.x<1240&&p.z<462||Math.abs(p.x-1127)<14&&p.z<=684)return 'north'
    if(p.x<1065&&p.z<774)return 'west'
    if(p.x>1165)return 'east'
    return 'south'
  }
  function toLibrary(p,walk){
    const local=library.path(p,'atrium')
    if(local)return {local}
    if(inGarden(p)){
      const trail=garden.stairs(p,walk)
      if(trail){
        const entry=Object.values(approaches).find(e=>e.trail.at(-1)===trail.at(-1))
        const tail=inside(entry)
        return {local:[...trail,...tail],trail,inside:tail}
      }
    }
    const entry=approaches[from(p)]
    const trail=entry===approaches.north?[...valley(p),bases.north]:entry.trail
    return {key:entry.key,trail,inside:inside(entry)}
  }
  function leave(p,goal,walk){
    if(dorm.inside(p.x,p.z,p.ground))return dorm.route(p)
    if(goal.key==='lib')return
    const side=from(goal)
    if(side==='west'&&!p.ground&&p.x>1053&&p.x<1063.4&&p.z>707&&p.z<731)
      return [westPlaza,westCorner,junctions.libWest]
    if(side==='east'&&!p.ground&&p.x>bases.east[0]-1.4&&p.x<junctions.rail[0]-1&&Math.abs(p.z-bases.east[1])<3)
      return [junctions.rail]
    if(inGarden(p))return garden.road(p,walk)
    if(atLibrary(p)){
      const exit=library.path(p,side)
      if(!exit)return
      const trail=side==='north'?[junctions.valley]:approaches[side].trail.slice(0,-1).reverse()
      return [...exit,...trail]
    }
  }
  function libraryApproach({x,z,ground},walk){
    if(ground!==0)return
    // Ground-level plaza and garden views should not lead upstairs to the atrium.
    const destination=[x,z]
    if(x>=1157&&Math.abs(z-726.2)<1)
      return {key:'rail',x,z,ground,trail:[junctions.rail,destination]}
    if(!inGarden({x,z,ground}))return
    const trail=garden.road({x,z},walk)?.reverse()
    if(!trail?.length)return
    const key=trail[0]===junctions.rail?'rail':'libWest'
    if(trail[0]!==junctions[key])trail.unshift(junctions[key])
    if(distance(trail.at(-1),destination)>.01)trail.push(destination)
    return {key,x,z,ground,trail}
  }
  return {valley,toLibrary,leave,shortcut,libraryApproach}
}

// Resume a trail from the nearest segment without repeating completed turns.
export function continuation(p,trail,followFloor=false){
  let best=Infinity,remaining
  for(let i=1;i<trail.length;i++){
    const [x,z,y=0]=trail[i-1],[u,v,h=0]=trail[i]
    const a=u-x,b=v-z
    if(!a&&!b)continue
    const t=MathUtils.clamp(((p.x-x)*a+(p.z-z)*b)/(a*a+b*b),0,1)
    // A stair landing and the pavement below can share the same map coordinates.
    const floor=y+(h-y)*t
    // Unmarked garden paths include gently arched bridges. Explicit height
    // samples on stacked stairways need a tighter tolerance.
    if(followFloor&&Math.abs((p.ground??0)-floor)>(trail[i].length===3 ? .45 : 1))continue
    const d=Math.hypot(p.x-x-a*t,p.z-z-b*t)
    if(d<=best+.045){
      best=d;remaining=trail.slice(i)
      if(i<trail.length-1&&Math.hypot(u-p.x,v-p.z)<.62)remaining.shift()
      if(d>1.7&&t<.98)remaining.unshift(followFloor?[x+a*t,z+b*t,floor]:[x+a*t,z+b*t])
    }
  }
  return best<(followFloor?3:12)?remaining:null
}
