import {inside,ponds,specials,hits} from './campusPlan.js'
import {onApron,onTerrace} from './lakeCourts.js'
import {lakeLink} from './thirdGallery.js'
import {jettyBlocksBoat} from './rowingDock.js'
import {libraryDockBlocksBoat} from './libraryDock.js'
import {bridgeBlocksBoat} from './inletBridges.js'
import {flowerFrame} from './flowerBridge.js'
import {fountainSite,bridgeFountainSite,reach} from './lakeFountain.js'

// The 3.8 × 1.44 m hull has rounded ends. Seven overlapping discs cover
// the keel and the full beam between samples, including during pivots.
const beam=.72,end=1.9-beam,radius=Math.hypot(beam,end/6)
const lake=ponds[0],fountains=[fountainSite,bridgeFountainSite]
const halls=specials.filter(s=>s[4]==='综合楼'||s[4]==='行政楼')
const offsets=Array.from({length:8},(_,i)=>{
  const a=i*Math.PI/4,r=radius+.34
  return [Math.cos(a)*r,Math.sin(a)*r]
})

// Match the stone curb at the garden and the broader rim painted along
// the south bank.
const banks=[]
for(let i=0;i<lake.length;i++){
  const [x,z]=lake[i],[u,v]=lake[(i+1)%lake.length]
  const dx=u-x,dz=v-z
  const stone=Math.max(z,v)<940||(x<1110&&z>1025)
  const pad=radius+(stone ? .4 : 2.15)
  banks.push({x,z,dx,dz,k:1/(dx*dx+dz*dz||1),r2:pad*pad,
    left:Math.min(x,u)-pad,right:Math.max(x,u)+pad,
    north:Math.min(z,v)-pad,south:Math.max(z,v)+pad})
}

function blocked(x,z){
  if(jettyBlocksBoat(x,z,radius)||libraryDockBlocksBoat(x,z,radius)||bridgeBlocksBoat(x,z,radius))return true
  // The low road bridge still closes the spillway beyond the bend.
  if(x>1156&&z>1098){
    const {along,side}=flowerFrame(x,z)
    if(Math.abs(along)<36+radius&&side>-7-radius)return true
  }
  if(x>1157&&z>977){
    for(const hall of halls)if(hits(x,z,hall,radius+.16))return true
    // The projecting terrace and curved apron stand on short piles.
    if(z>1046||z>1013&&z<1025){
      for(const [a,b] of offsets)if(onTerrace(x+a,z+b)||onApron(x+a,z+b))return true
    }
    // The upper galleries clear a rower. Only their six piers touch water.
    const dx=Math.abs(x-lakeLink.x)-lakeLink.half
    if(Math.abs(dx)<1.1){
      for(const v of lakeLink.piers)if(dx*dx+(v-z)**2<(radius+.27)**2)return true
    }
  }
  for(const e of banks){
    if(x<e.left||x>e.right||z<e.north||z>e.south)continue
    const a=x-e.x,b=z-e.z,t=Math.min(1,Math.max(0,(a*e.dx+b*e.dz)*e.k))
    if((a-e.dx*t)**2+(b-e.dz*t)**2<e.r2)return true
  }
  return false
}

export function fitsLake(x,z,yaw){
  if(!Number.isFinite(yaw)||!inside(x,z,lake))return false
  const sx=Math.sin(yaw),sz=Math.cos(yaw)
  for(const site of fountains){
    const dx=site.x-x,dz=site.z-z
    const t=Math.max(-end,Math.min(end,dx*sx+dz*sz))
    if((dx-t*sx)**2+(dz-t*sz)**2<(reach+beam)**2)return false
  }
  for(let i=-3;i<=3;i++){
    const d=i*end/3
    if(blocked(x+d*sx,z+d*sz))return false
  }
  return true
}
