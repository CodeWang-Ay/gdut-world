import {crossingLift} from './crossingPlan.js'
import {raidModels} from '../../../packages/raid/models.js'

export function raidScene(scene,run){
  return raidModels(scene,run,crossingLift)
}
