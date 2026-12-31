import {where} from './indoor-plan.mjs'
import {longdongSpots as spots} from '../../../packages/profile/landmarks.js'
import {createEvents as createAtlasEvents} from '../../../packages/events/atlas.mjs'

export {spots}
export function createEvents(options) {
  return createAtlasEvents({...options, campusId:'longdong', spots, where})
}
