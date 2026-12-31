import {complexRoof,complexWidth} from './complexPlan.js'

// The west gallery reaches from the science wing to 工四 without a jog.
// Preserve the 4.5 m between the original hall and classroom end frames.
export const hallWest=1207+complexRoof.east+complexWidth
export const teachingShift=hallWest-1298.5
export const galleryEast=1303+teachingShift
export const galleryAxis=(hallWest+galleryEast)/2
