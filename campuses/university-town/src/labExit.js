import {bridgeExit} from './engineeringBridge.js'
import {spineExit} from './academicSpine.js'
import {labExit} from './labBridge.js'
import {stairCentre,shaftHalf,liftCentre} from './computerPlan.js'
import {thirdFlightExit,thirdFlights} from './thirdFlights.js'
import {labLobby} from './labPlan.js'

// The benches leave a central aisle and three cross passages. Test the
// short approaches in the current room only, without loading its neighbours.
function toDoor(room,x,z,height,go){
  const {side,depth,y}=room
  if(Math.abs(room.x-x)<.77)return
  function clear(u,v,a,c,r=.235){
    const n=Math.ceil(Math.hypot(a-u,c-v)/.16)
    for(let i=1;i<=n;i++)
      if(height(u+(a-u)*i/n,v+(c-v)*i/n,y,r)!==y)return false
    return true
  }
  const lanes=[.92,depth/2,depth-.96].map(d=>room.z+side*d)
  lanes.sort((a,b)=>Math.abs(a-z)-Math.abs(b-z))
  for(const v of lanes){
    if(clear(x,z,x,v)&&clear(x,v,room.x,v)){
      // The live guide advances within 55 cm of a turn. Give it a little
      // extra lead when cutting this corner would clip a chair or cabinet.
      const beyond=v+Math.sign(v-z)*.38
      if(!clear(x,z,room.x,v,.3)&&clear(x,v,x,beyond))go(x,beyond)
      else go(x,v)
      go(room.x,v)
      return
    }
  }
  go(room.x,z)
}

// Leave through the same gallery and stairs as a walking visitor. Return
// the complete guide, including the existing outdoor descent to the road.
export function leaveLab(b,core,p,height){
  const path=[],base=b.floors[0],axis=b.z,front=b.core-4,landing=front-1.5
  let {x,z,ground:h}=p
  const go=(u,v,y=h)=>{
    if(u!==x||v!==z||y!==h)path.push([u,v,y])
    x=u;z=v;h=y
  }
  const join=exit=>path.concat(exit({x,z,ground:h})??[])
  // Turn through the centre of the open leaves before crossing the hall.
  if(h===base&&(b.office||b.science)&&x>b.east){
    go(x,axis)
    go(b.east-.7,axis)
  }
  if(h===base&&b.office&&x<b.west+1.7&&Math.abs(z-axis)>1.54)go(b.west+2,z)
  // Clear the round east pier before turning along either upper gallery.
  if(!b.office&&!b.science&&!b.eng&&x>b.east-2.6&&Math.abs(z-axis)<b.wall)go(b.east-3,z)
  const side=Math.sign(z-axis)||1
  const aisle=axis+side*(b.highBay?3:b.office?6.6:6.44)
  // Move clear of the jamb before turning into the westbound aisle.
  if(b.first&&x>b.east-.6)go(b.east-1.5,axis)
  const level=b.levels.find(l=>Math.abs(l.y-h)<.055)
  if(b.eng&&x<b.west+.5&&labLobby(b,-1,level?.floor)){
    // A visitor can stand alongside the return on the gallery side.
    // Keep the turn square until clear of its corner.
    go(x,axis)
    go(b.west-1.5,axis)
    return join(bridgeExit)
  }
  if(b.key==='工三'){
    const stairs=thirdFlightExit(p)
    if(stairs){
      for(const point of stairs)go(...point)
      return join(bridgeExit)
    }
    // Keep the first turn on the lab side of the stair opening.
    if(h===base&&x<thirdFlights.cover+.85)go(thirdFlights.cover+.85,z)
  }
  if(Math.abs(z-axis)>b.wall-.44){
    const room=level?.rooms.find(r=>r.side===side&&Math.abs(r.x-x)<r.width/2)
    if(room){
      toDoor(room,x,z,height,go)
      go(room.x,aisle)
    }
  }
  if(b.first){
    // The west half already has its own atrium, stair and bridge guide.
    go(x,axis+side*6.15)
    go(Math.min(x,b.west-2),z)
    return join(bridgeExit)
  }
  const dz=z-axis
  if(core&&x>=front-.46&&x<front+4&&Math.abs(dz-liftCentre)<1.8){
    go(x,axis+liftCentre)
    go(landing,z)
  }
  if(core&&h<=base+.0001&&x>=front-.5&&x<front+.5&&Math.abs(dz-stairCentre)<shaftHalf){
    go(landing,z)
  }
  if(core&&h>base+.0001){
    // Never lead someone on a flight back through the atrium or shaft.
    const lip=x>=landing&&x<front+7.9&&Math.abs(dz-stairCentre)<shaftHalf
    if(level&&!lip){
      if(x>b.core-7.6&&(x<front-.5||Math.abs(dz)<1.04&&x<front+11.6)){
        go(landing,z)
      }else{
        go(x,aisle)
        go(landing,aisle)
      }
    }
    for(const point of core.descend({x,z,ground:h}))go(...point)
  }
  // No wells on 2F. Once clear of the core head straight to the door.
  if(core&&Math.abs(z-axis)>1.04&&(b.eng?x<front+8:x>front-.6)){
    const turn=b.eng?b.east-2:b.west+2
    const lane=axis+Math.sign(z-axis)*Math.abs(aisle-axis)
    go(x,lane)
    go(turn,lane)
  }
  go(x,axis)
  go(b.eng?b.east+1.5:b.office?1641:1493,axis)
  return join(b.office?labExit:spineExit)
}
