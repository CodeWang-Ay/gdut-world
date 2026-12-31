import {indoorSites,indoorStarts,inReach} from './raidInteriors.js'
import {newRound,distance} from '../../../packages/raid/rules.js'
export {distance,limit,capacity,advanceRaid,interactRaid,rollItem,bank,bonus,usePass,value} from '../../../packages/raid/rules.js'
// Clockwise distances along 挑战路 → 环教北路 → 创新大道 → 知行大道.
export const lap=888
export function road(m){
  const s=((m%lap)+lap)%lap
  if(s<196)return {x:1000,z:647-s,yaw:0}
  if(s<444)return {x:1000+s-196,z:451,yaw:-Math.PI/2}
  if(s<640)return {x:1248,z:451+s-444,yaw:Math.PI}
  return {x:1248-s+640,z:647,yaw:Math.PI/2}
}
export function newRaid(random=Math.random,start='random'){
  const starts=[68,277,501,719],s=starts[Math.floor(random()*starts.length)]
  const boxes=starts.map((m,i)=>{
    const point=road(m)
    point.x+=Math.cos(point.yaw)*2
    point.z-=Math.sin(point.yaw)*2
    return {...point,hot:false,place:['挑战路','环教北路','创新大道','知行大道'][i],open:false}
  })
  for(const site of indoorSites)boxes.push({...site,open:false})
  const entry=start==='random'?Object.keys(indoorStarts)[Math.floor(random()*Object.keys(indoorStarts).length)]:start
  const spawn=indoorStarts[entry]?{...indoorStarts[entry],firstPerson:true}:{...road(s-3),area:'campus',ground:0,pitch:-.13}
  const exits=[143,353,576,794].map((m,i)=>({...road(m),exit:['十字路口接驳车','教六下课专线','创新大道校巴','图书馆摆渡车'][i]}))
  const guards=starts.map((m,i)=>{
    const home=m+114
    return {...road(home),home,director:i%2===0,chasing:false}
  })
  return newRound({spawn,boxes,guards,exits,random,nearby,patrol})
}
export function nearby(run,p){
  const street=Math.abs(p.ground??0)<.8
  return run.boxes.find(b=>!b.open&&(b.kind?distance(b,p)<2.15&&inReach(b,p):street&&distance(b,p)<3.8))
    ??(street?run.exits.find(e=>distance(e,p)<5):undefined)
}
function patrol(run,g,p,dt,canStep,bike){
  const d=distance(g,p),sameFloor=Math.abs(p.ground??0)<1
  const radius=(g.director?17:13)+(bike?7:0)+(run.alarm>0?13:0)
  const sees=()=>{for(let i=1;i<d;i++)if(!canStep(g.x+(p.x-g.x)*i/d,g.z+(p.z-g.z)*i/d))return false
    return true}
  if(!run.pass&&!g.chasing&&sameFloor&&d<radius&&sees())g.chasing=true
  if(g.chasing&&(!sameFloor||d>39||distance(g,road(g.home))>65)){
    g.chasing=false
  }
  if(g.chasing&&d<1.5&&sees())return g.director?'教导主任：同学，你哪个班的？':'保安：同学，留步登记一下！'
  const goal=g.chasing?p:road(g.home+18*Math.sin(run.elapsed*.13+g.home))
  const dx=goal.x-g.x,dz=goal.z-g.z
  const step=Math.min(1,dt*(g.chasing?(g.director?5.6:4.9):2.5)/Math.max(.001,Math.hypot(dx,dz)))
  if(Math.hypot(dx,dz)>.04)g.yaw=Math.atan2(-dx,-dz)
  if(canStep(g.x+dx*step,g.z))g.x+=dx*step
  if(canStep(g.x,g.z+dz*step))g.z+=dz*step
}
