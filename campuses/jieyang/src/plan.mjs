// Plan digitised at 1800 × 971. North is up. Estimated scale based on the track.
export const scale=.733
export const at=(u,v)=>[(u-900)*scale,(v-450)*scale]
export const map=p=>p.map(pair=>at(...pair))
