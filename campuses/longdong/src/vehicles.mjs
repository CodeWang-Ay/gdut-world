import {createVehicles as atlasVehicles} from '../../../packages/vehicles/atlas.mjs'
import {where} from './indoor-plan.mjs'
import {roadPoint,inward} from './navigation.mjs'

// The pedestrian route passes too close to the gate and checkpoint for
// wing mirrors. Centre vehicles in the clear half lane.
function gatePose(p){
  if(p.x>380&&Math.abs(p.z-roadPoint(p.x)[1])<12)
    return [...roadPoint(Math.min(p.x,438),2.4),inward]
}

export function createVehicles(options){
  return atlasVehicles({...options,gatePose,indoors:p=>where(p.x,p.y,p.z)})
}
