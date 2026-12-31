// The ground-level circuit runs clockwise. Offsets to the right point
// towards campus. The viaduct and the roads through campus are independent.
export const medianHalf=2.7,laneWidth=3.5,ringWidth=2*(medianHalf+3*laneWidth)

// Keep the same cross-section over a change of heading. The two ends
// of a verge meet on the angle bisector, including the closing bend.
export function ringPointAt(s,t,offset=0){
  const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
  const along=t+offset*((s.entry??0)*(1-t/s.length)+(s.exit??0)*t/s.length)
  return [s.x+dx*along-dz*offset,s.z+dz*along+dx*offset]
}

export const footCrossings=new Set(['parkHill','parkSlope'])

export function fitRingSections(loop,links){
  const junctions=new Set(loop.map(s=>s.a).filter(k=>links[k].length>2))
  for(const [i,s] of loop.entries()){
    const prev=loop.at(i-1)
    const turn=Math.atan2(s.v-s.z,s.u-s.x)-Math.atan2(prev.v-prev.z,prev.u-prev.x)
    const junction=junctions.has(s.a)
    s.entry=junction?0:Math.tan(turn/2)
    prev.exit=-s.entry
    // End the median behind the zebra crossing, away from turning traffic.
    const gap=footCrossings.has(s.a)?3.5:!junction?0:
      s.a==='ringEast'||s.a==='outerWest'?18:
      s.a==='parkBend'||s.a==='ringNanting'?16:s.a==='westEnd'?12:s.a==='ringSouthGate'?13:11
    s.start=gap
    // The diagonal approaches reach the inner kerb before they meet
    // the centreline. Keep the stop line and zebra clear of their mouths.
    prev.end=s.a==='ringAcademic'?27:s.a==='ringSouthGate'?16:gap
  }
}
