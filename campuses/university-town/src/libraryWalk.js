// Use the same obstacles as the walking controller on each floor. A route
// can start under the terrace, halfway up a flight or between the shelves.
export function libraryWalk({cx,cz,east,south,deck,depth,flights,obstacles,groundObstacles,atrium,rearEdge}){
  const bases={south:[1115,769],north:[1126.4,680],west:[1062,726.05],east:[1168,726.05]}
  const landings={south:[0,south-1.8],north:[11.4,-south+1.8],
    west:[-east+1.8,-.15],east:[east-1.8,-.15],atrium:[atrium.x-cx,atrium.z-cz]}
  const global=([u,v])=>[cx+u,cz+v]
  const distance=([x,z],[u,v])=>Math.hypot(u-x,v-z)
  const clear=(a,b,pad=.33,walls=obstacles,leaving=false)=>clip(a,b,pad,walls,leaving)
  // Follow the wide aisles on the way to a door. Along a desk or shelf
  // row there may only be room for one person, so keep a grid fallback.
  const nodes=[...Object.values(landings),[0,10.1],[8.4,-25],[8.4,10.1],[8.4,18.8],
    [-28.74,10.1],[-28.74,-1.44],[28.74,10.1],[28.74,-1.44],
    [-21,10.1],[21,10.1],[-8.4,10.1],[-8.4,18.8]]
  for(const x of [-36.4,36.4])for(const z of [-26.4,-1.44,26.4])nodes.push([x,z])
  const lanes=nodes.map(a=>nodes.map(b=>clear(a,b,.78)?distance(a,b):Infinity))
  const via=nodes.map(()=>nodes.map((_,i)=>i))
  for(let k=0;k<nodes.length;k++)for(let i=0;i<nodes.length;i++)for(let j=0;j<nodes.length;j++){
    const d=lanes[i][k]+lanes[k][j]
    if(d<lanes[i][j]){
      lanes[i][j]=d;via[i][j]=via[i][k]
    }
  }
  function aisleRoute(start,end){
    const target=nodes.indexOf(end)
    let shortest=Infinity,first
    for(let i=0;i<nodes.length;i++){
      const d=distance(start,nodes[i])+lanes[i][target]
      if(d>=shortest||!clear(start,nodes[i],.65))continue
      shortest=d;first=i
    }
    if(first===undefined)return null
    const answer=[nodes[first]]
    while(first!==target){
      first=via[first][target]
      answer.push(nodes[first])
    }
    return answer
  }

  const grid=galleryRoutes(east,south,obstacles,landings)
  const route=(start,side)=>aisleRoute(start,landings[side])||grid(start,side)

  const rearEntry=flights.find(f=>f.nz===-1&&f.bend<0)
  function descent(side,v=0){
    const path=[]
    if(side==='north'){
      for(let d=2;d<rearEntry.depth;d+=2)if(d>v+.3){
        path.push(global([landings.north[0]+rearEntry.shift(d),-south-d]))
      }
    }
    return [...path,bases[side]]
  }
  function upstairs(p,side){
    const x=p.x-cx,z=p.z-cz
    if(Math.abs(x)>east+depth+7||Math.abs(z)>south+depth+10)return null
    const result=[]
    let start=[x,z]
    // On a stair, first clear the handrails in the current lane. On the
    // apron, line up with that lane before mounting the first step.
    if(Math.abs(x)>east-.44||Math.abs(z)>south-.44){
      const f=flights.find(({nx,nz,u,w,extent,shift})=>{
        const v=nx*x+nz*z-extent
        return v>=-.44&&Math.abs((nx?z:x)-u-shift(v))<w/2
      })
      if(!f){
        if(!p.ground||z<rearEdge(x)||z>-south+.44)return null
        start=[x,-south+1]
        result.push(global(start))
      }else{
        const {nx,nz,u,w,extent,depth:length}=f
        const v=nx*x+nz*z-extent,along=(nx?z:x)-f.shift(v)
        if(!p.ground&&v<length-.1)return null
        const width=w/f.lanes
        let lane=u-w/2+(Math.floor((along-u+w/2)/width)+.5)*width
        const at=(a,b)=>nx?[nx*(extent+b),a]:[a+f.shift(b),nz*(extent+b)]
        const base=Object.keys(bases).find(k=>distance(landings[k],at(lane,-1.8))<.65)
        if(base===side)return descent(side,v)
        if(base)lane=nx?landings[base][1]:landings[base][0]
        if(v>length&&Math.abs(lane-along)>.5)result.push(global(at(lane,length+.5)))
        if(f.bend)for(let d=length;d>0;d-=2){
          if(d<v-.3)result.push(global(at(lane,d)))
        }
        start=at(lane,-1.8)
        result.push(global(start))
      }
    }else if(p.ground<deck-.1)return null
    if(bases[side]&&distance(start,landings[side])<1.98){
      const [u,v]=landings[side],outward=side==='north'||side==='south'?(z-v)*v:(x-u)*u
      if(outward>=0)return descent(side)
    }
    const tail=route(start,side)
    if(!tail)return null
    if(distance(start,tail[0])<.01&&result.length)tail.shift()
    result.push(...tail.map(global))
    if(bases[side])result.push(...descent(side))
    return result
  }
  // Under the raised floor the same x/z coordinates have entirely different
  // obstacles. Walk around each stair footprint to its foot before climbing.
  const sides=Object.keys(bases)
  const rearDepth=flights.find(f=>f.nz===-1).depth
  const feet=sides.map(side=>[bases[side][0]-cx,bases[side][1]-cz])
  const onGround=p=>!!groundObstacles&&!p.ground&&p.x>=bases.west[0]-.8&&p.x<=bases.east[0]+.8&&
    p.z>=bases.north[1]-.8&&p.z<=bases.south[1]+.8
  function arcade(){
    const walls=[...groundObstacles]
    for(const {nx,nz,u,w,extent,depth,bend} of flights){
      // The deck edge and foot are exact transitions. Leave room for
      // the player's radius, which clear() adds back on both ends.
      const near=(nx||nz)*(extent+.235),far=(nx||nz)*(extent+depth-.235)
      const a=[Math.min(near,far),Math.max(near,far)],b=[u-w/2+Math.min(bend,0),u+w/2+Math.max(bend,0)]
      walls.push(nx?[...a,...b]:[...b,...a])
    }
    // The south plaza sign sits just beyond the last tread.
    walls.push([1121-cx-1.62,1121-cx+1.62,768-cz-.135,768-cz+.135])
    // Visibility graph around the corners of columns and complete flights.
    // The individual rails are already enclosed in those footprints.
    const points=[...feet],pad=.78,turn=1.2
    for(const [l,r,t,b] of walls){
      if(r-l<.5||b-t<.5)continue
      for(const x of [l-turn,r+turn])for(const z of [t-turn,b+turn]){
        if(clear([x,z],[x,z],pad,walls))points.push([x,z])
      }
    }
    const edges=points.map(()=>[])
    points.forEach((p,i)=>{
      for(let j=0;j<i;j++)if(clear(p,points[j],pad,walls)){
        const cost=distance(p,points[j])
        edges[i].push([j,cost]);edges[j].push([i,cost])
      }
    })
    // Cache reverse shortest paths for each exit. For the atrium, start
    // from the three stair approaches to find the nearest reachable stair.
    const routes={}
    function routesTo(side){
      const cost=points.map(()=>Infinity),next=[],done=[]
      for(let i=0;i<feet.length;i++)if(side==='atrium'?sides[i]!=='east':sides[i]===side)cost[i]=0
      while(true){
        let u=-1,best=Infinity
        for(let i=0;i<points.length;i++)if(!done[i]&&cost[i]<best){u=i;best=cost[i]}
        if(u<0)break
        done[u]=true
        for(const [v,d] of edges[u])if(cost[v]>best+d){cost[v]=best+d;next[v]=u}
      }
      return {next,cost}
    }
    return (start,side)=>{
      const {next,cost}=routes[side]??=routesTo(side)
      let first,best=Infinity
      // A player can stand in the narrow gap between a support and the
      // back of a stair. In that case, use the exact walking radius.
      for(const margin of [pad,.235]){
        for(let i=0;i<points.length;i++){
          const d=distance(start,points[i])+cost[i]
          if(d<best&&clear(start,points[i],margin,walls,true)){best=d;first=i}
        }
        if(first!==undefined)break
      }
      if(first===undefined)return null
      const path=[]
      for(let i=first;i!==undefined;i=next[i])path.push(points[i])
      // Drop a turn as soon as it is safe to continue. Otherwise a turn
      // through more than 90 degrees can point back to the last waypoint.
      if(path.length>1&&distance(start,path[0])<.8&&clear(start,path[1],.32,walls,true))path.shift()
      return path.map(point=>[...global(point),0])
    }
  }
  let groundPath
  function path(p,side='atrium'){
    if(!landings[side])return null
    // East in the unrotated plan is the stair-free gallery. Reach its
    // plaza via the rear stair, then continue at ground level.
    if(!onGround(p)){
      if(side!=='east')return upstairs(p,side)
      const down=upstairs(p,'north')
      if(!down)return null
      groundPath??=arcade()
      const walk=groundPath([bases.north[0]-cx,bases.north[1]-cz],side)
      return walk?[...down,...walk]:null
    }
    const start=[p.x-cx,p.z-cz]
    // Once aligned with the first tread, continue into the same lane.
    if(side==='atrium'&&feet.some(([x,z],i)=>sides[i]!=='east'&&(
      Math.abs(x)>east?Math.abs(start[1]-z)<.7&&Math.sign(x)*start[0]>east+depth-.1:
        Math.abs(start[0]-x)<.7&&Math.sign(z)*start[1]>south+(z<0?rearDepth:depth)-.1))){
      return upstairs(p,side)
    }
    groundPath??=arcade()
    const path=groundPath(start,side)
    if(!path||side!=='atrium')return path
    const [x,z]=path.at(-1)
    return [...path,...upstairs({x,z,ground:0},side)]
  }
  return {path,bases,onGround}
}

// Clip the segment against padded furniture, door frames and columns.
function clip([x,z],[u,v],pad,walls,leaving=false){
  const dx=u-x,dz=v-z
  for(const [l,h,t,b] of walls){
    // A player already beside a column must be able to move away first.
    const r=leaving?Math.min(pad,Math.max(.235,l-x,x-h,t-z,z-b)-1e-6):pad
    if(x<l-r&&u<l-r||x>h+r&&u>h+r||z<t-r&&v<t-r||z>b+r&&v>b+r)continue
    const a=dx?(l-r-x)/dx:0,c=dx?(h+r-x)/dx:1
    const f=dz?(t-r-z)/dz:0,g=dz?(b+r-z)/dz:1
    if(Math.max(0,Math.min(a,c),Math.min(f,g))<=Math.min(1,Math.max(a,c),Math.max(f,g)))return false
  }
  return true
}

export function galleryRoutes(east,south,obstacles,landings,padding=.245){
  const distance=([x,z],[u,v])=>Math.hypot(u-x,v-z)
  const clear=(a,b,pad=.33,walls=obstacles,leaving=false)=>clip(a,b,pad,walls,leaving)
  // Most routes are entirely open. Bake a small flood map lazily only for
  // destinations where a player needs to walk around a shelf or a column.
  const scale=5,w=2*Math.ceil(east*scale)+1,h=2*Math.ceil(south*scale)+1
  const centre=(w*h-1)/2
  const cell=([x,z])=>centre+Math.round(z*scale)*w+Math.round(x*scale)
  const point=i=>[(i%w-(w-1)/2)/scale,(Math.floor(i/w)-(h-1)/2)/scale]
  const maps=new Map()
  let free
  function flood(side){
    if(!free){
      free=new Uint8Array(w*h)
      // Draw a padded rectangle for each obstacle; leave the outside
      // border occupied to keep neighbours on this floor.
      const left=Math.ceil((w-1)/2-(east-.26)*scale)
      const top=Math.ceil((h-1)/2-(south-.26)*scale)
      for(let row=top;row<h-top;row++)free.fill(1,row*w+left,(row+1)*w-left)
      for(const [x,u,z,v] of obstacles){
        const a=Math.max(0,Math.ceil((w-1)/2+(x-padding)*scale))
        const b=Math.min(w,Math.floor((w-1)/2+(u+padding)*scale)+1)
        const t=Math.max(0,Math.ceil((h-1)/2+(z-padding)*scale))
        const m=Math.min(h,Math.floor((h-1)/2+(v+padding)*scale)+1)
        for(let row=t;row<m;row++)free.fill(0,row*w+a,row*w+b)
      }
    }
    const next=new Uint32Array(w*h),queue=new Uint32Array(w*h)
    let n=1
    const target=cell(landings[side])
    queue[0]=next[target]=target
    for(let head=0;head<n;head++){
      const i=queue[head]
      for(const j of [i-1,i+1,i-w,i+w]){
        if(!free[j]||next[j])continue
        next[j]=i;queue[n++]=j
      }
    }
    maps.set(side,next)
    return next
  }
  return function route(start,side){
    const end=landings[side]
    if(clear(start,end,Math.max(.33,padding)))return [end]
    const next=maps.get(side)||flood(side)
    let i=cell(start)
    if(!next[i]||!clear(start,point(i),.235)){
      let best=Infinity
      const c=i
      for(let a=-scale;a<=scale;a++)for(let b=-scale;b<=scale;b++){
        const j=c+w*a+b,d=distance(start,point(j))
        if(next[j]&&d<best&&clear(start,point(j),.235)){i=j;best=d}
      }
      if(!isFinite(best))return null
    }
    const trail=[]
    while(next[i]!==i){trail.push(point(i));i=next[i]}
    trail.push(end)
    const result=[]
    for(let j=0;j<trail.length;j++){
      // Stop at the last waypoint that can still be seen along the aisle.
      let k=j
      while(k+1<trail.length&&clear(start,trail[k+1],Math.max(.31,padding),obstacles,true))k++
      start=trail[k];result.push(start);j=k
    }
    return result
  }

}
