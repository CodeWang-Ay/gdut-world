// Metres in the atrium frame. Level zero is the entrance above the arcade.
export const rise=5.3
export const floorY=i=>6+i*rise
export const levels=[
  ['中庭','ATRIUM'],['电子阅览区','DIGITAL READING'],['开架书库','OPEN STACKS'],
  ['综合阅览区','READING ROOM'],['自习区','STUDY HALL'],['静读区','QUIET READING']
]
// Looking from the atrium towards either gallery, all five flights climb
// left to right. The entrance flight projects one stair width into the well.
export const wellZ=-29,stairWidth=2.52,stairEnd=5.9,firstOffset=10.6
export const halfLanding=1.2
const upperOffset=13.3,wellHalf=15,galleryX=11
export function flight(i,side){
  return {z:wellZ+side*(i===0?firstOffset:upperOffset),dir:-side}
}

// Each intermediate floor receives a stair at one end and sends the
// next one up from the other. The top floor only needs the arrival pad.
function galleryPlan(i){
  const landings=[],rails=[],voids=[[-stairEnd,stairEnd,wellZ-wellHalf,wellZ+wellHalf]]
  const sides=[-1,1],sideEdges=[[],[]]
  for(const side of sides){
    const rim=wellZ+side*wellHalf
    const ends=sides.map((end,k)=>{
      const index=end===-side?i-1:i
      if(index>=levels.length-1){
        sideEdges[k].push(rim)
        return end*galleryX
      }
      const {z}=flight(index,side)
      const edge=z-side*(stairWidth/2+.04)
      sideEdges[k].push(edge)
      const x=end*stairEnd
      landings.push({x:end*(galleryX+stairEnd)/2,z:(edge+rim)/2,w:galleryX-stairEnd,d:Math.abs(rim-edge)})
      rails.push([end*galleryX,edge,x,edge],[x,z+side*(stairWidth/2-.1),x,rim])
      return x
    })
    rails.push([ends[0],rim,ends[1],rim])
  }
  for(const [k,end] of sides.entries()){
    const edges=sideEdges[k]
    rails.push([end*galleryX,edges[0],end*galleryX,edges[1]])
    voids.push(end<0?[-galleryX-.1,-stairEnd,...edges]:[stairEnd,galleryX+.1,...edges])
  }
  return {landings,rails,voids}
}
export function ramp(i,u){
  const slope=Math.sign(u)*Math.max(0,Math.abs(u)-halfLanding)/(stairEnd-halfLanding)
  return floorY(i)+rise*(1+slope)/2
}
export function readingPlan(i){
  const items=[]
  function add(type,x,z,w,d){items.push({type,x,z,w,d})}
  for(const s of [-1,1]){
    for(const z of [-23,-35])add('screen',s*17,z,.25,8)
    for(const x of [20,26,32]){
      if(i===3||i===5||i===1&&s>0){
        for(const z of [-21,-26,-32,-37])add(i===1?'computer':i===3?'table':'lamp',s*(x===20?19.55:x),z,4.4,2.7)
      }else{
        for(const z of [-21,-29,-37]){
          add('stack',s*x,z,.68,5.8)
          if(i===2||x===26)add('stack',s*(x===20?23.65:x===32?34.5:29),z,.68,5.8)
        }
      }
    }
    for(const x of [6,16,26,32]){
      for(const z of [-6,-11,-48,-54,-60])add(i===4?'lamp':'table',s*x,z,4.4,2.7)
    }
    add('lounge',s*14,-29,3.6,3.6)
    add('bar',s*16,-57,5.6,1.65)
  }
  return items
}
export function upperPlan(i,columns){
  const items=readingPlan(i)
  const walls=columns.map(([x,z])=>[x-.5,x+.5,z-.5,z+.5])
  for(const {x,z,w,d} of items)walls.push([x-w/2,x+w/2,z-d/2,z+d/2])
  const {landings,rails,voids}=galleryPlan(i)
  walls.push(...voids)
  return {items,walls,landings,rails}
}
export function stairHeight(x,z,previous,r){
  if(Math.abs(x)>stairEnd+.45)return
  for(let i=0;i<levels.length-1;i++){
    const {dir,z:lane}=flight(i,z>wellZ?1:-1)
    if(Math.abs(z-lane)>stairWidth/2-.13-r)continue
    const y=ramp(i,Math.max(-stairEnd,Math.min(stairEnd,x*dir)))
    if(Math.abs(y-previous)<.28)return y
  }
}
