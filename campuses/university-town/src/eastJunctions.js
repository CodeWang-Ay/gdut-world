import {eastNodes} from './eastRoads.js'
import {clinicApron} from './eastDirectory.js'

// The clinic's last row of parking lines ends at x = 1042.20. Keep
// the entire backing aisle flat and turn the kerb just beyond this bay.
const lastBay=clinicApron[0]+3.5*2.9+.05

// Match the two ends of the detailed canteen street in eastStreet.js.
// The bespoke kerb spans 83.1 m, shifted 75 cm west of the frontage axis.
const frontage=eastNodes.canteen[0]-.75
const west=frontage-83.1/2,east=frontage+83.1/2

// Distances from each road centre to the end of the curved section.
// The short diagonal between bend and eastFork serves both junctions.
// Stop the gate-side curve before the mitred threshold and the booth.
const cuts={
  clinicCross:{clinicParking:eastNodes.clinicCross[0]-lastBay-.25,n15:8.5,clinicLink:8.75,n7:8.4},
  n7:{market:10.25,clinicCross:10.7,canteen:west-eastNodes.n7[0],eightWest:10.7},
  bend:{canteen:eastNodes.bend[0]-east,eastFork:8.2,dorm:10.5},
  eastFork:{bend:10.1,serviceBend:10.25,eastEntry:7.5,n14:9},
  // The 9 m spur ends at the open leaves of the East 7–8 gate.
  // Keep a straight threshold so the tiled apron stays outside both turns.
  eastBay:{dorm:0},
  dorm:{eastBay:6.1,bend:8.8,n14:8.8,walk:8.8}
}
export const eastCut=(key,other)=>cuts[key]?.[other]
