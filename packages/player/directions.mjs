import {routeArrows} from './routeArrows.mjs'

const {hypot}=Math
const moves=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]

// Search each campus's own collision map. Budget the work across frames so
// selecting a faraway gate doesn't block steering or touch controls.
export function* findRoute(nav,start,[tx,tz],kind){
  // For long walks, cover the campus first, then try a finer grid for narrow gates.
  if(!kind&&hypot(start.x-tx,start.z-tz)>200){
    const path=yield* searchGrid(nav,start,[tx,tz],kind,3)
    if(path)return path
  }
  return yield* searchGrid(nav,start,[tx,tz],kind,kind==='car'?2:1.5)
}

function* searchGrid(nav,start,[tx,tz],kind,step){
  const samples=Math.ceil(step/.3)
  const radius=kind==='car'?.94:.36
  const open=[],cost=new Map(),visited=new Set()
  let closest
  function offer(i,j,y,g,parent){
    const x=start.x+i*step,z=start.z+j*step
    const d=hypot(x-tx,z-tz),score=g+d*1.35
    const node={i,j,x,z,y,d,g,score,parent}
    let l=0,r=open.length
    while(l<r){
      const m=(l+r)>>1
      if(open[m].score>score)l=m+1
      else r=m
    }
    open.splice(l,0,node)
    cost.set(i*65536+j,g)
  }
  offer(0,0,start.y,0,null)
  while(open.length&&visited.size<24000){
    const a=open.pop(),key=a.i*65536+a.j
    if(visited.has(key))continue
    visited.add(key)
    if(visited.size%240===0)yield
    if(!closest||a.d<closest.d)closest=a
    if(a.d<step*1.5)break
    for(const [di,dj] of moves){
      const i=a.i+di,j=a.j+dj,g=a.g+step*hypot(di,dj)
      if(visited.has(i*65536+j)||cost.get(i*65536+j)<=g)continue
      let y=a.y
      for(let k=1;k<=samples&&y!==null;k++){
        const x=a.x+di*step*k/samples,z=a.z+dj*step*k/samples
        y=kind?nav.driveLevel(x,z,y,radius):nav.level(x,z,y)
      }
      if(y!==null)offer(i,j,y,g,a)
    }
  }
  if(!closest?.parent||closest.d>(kind?65:10))return null
  const path=[]
  for(let a=closest;a.parent;a=a.parent)path.push([a.x,a.z])
  return {path:path.reverse(),nearby:closest.d>6}
}

export function directions(scene,nav,redraw,tip){
  const button=document.querySelector('#route')
  let target,search,arrows,guide,vehicle
  function stop(){
    arrows?.dispose()
    arrows=guide=search=target=null
    button.setAttribute('aria-pressed','false')
    button.dataset.tip='路线导航 · R'
    redraw()
  }
  function start(stopPoint,label){
    stop()
    target={stopPoint,label}
    button.setAttribute('aria-pressed','true')
    button.dataset.tip='结束导航 · R'
    tip('规划路线 · '+label)
  }
  function update(p,kind){
    if(!target)return
    if(vehicle!==kind||(!guide&&!search)){
      arrows?.dispose()
      arrows=guide=null
      vehicle=kind
      search=findRoute(nav,{...p},target.stopPoint,kind)
    }
    if(search){
      const next=search.next()
      if(!next.done)return
      search=null
      if(!next.value){
        tip('未找到可通行路线，请移动到附近校道后重试')
        return stop()
      }
      guide={route:next.value,i:0}
      arrows=routeArrows(scene,nav,true)
      tip('前往'+target.label+(next.value.nearby?'附近的校道':'')+' · 按 R 结束导航')
    }
    const path=guide.route.path
    let d=Infinity
    for(let i=guide.i;i<Math.min(path.length,guide.i+25);i++){
      const distance=hypot(path[i][0]-p.x,path[i][1]-p.z)
      if(distance<d){d=distance;guide.i=i}
    }
    if(d>14){
      guide=null
      return
    }
    if(guide.i>=path.length-2&&d<3){
      tip('已到达'+target.label+(guide.route.nearby?'附近':''))
      return stop()
    }
    arrows.draw(p,path.slice(guide.i,guide.i+85))
  }
  return {start,stop,update,get active(){return !!target},get guide(){return guide},
    get pending(){return !!target&&!guide}}
}
