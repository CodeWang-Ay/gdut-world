// East 8, in metres. Both rows have a full-depth return at either end.
// These openings determine both the railing lengths and the walkable floor.
export const DEPTH=27.4
export const EAST_END=35.25
export const CROSS=-.6
export const RETURN=31.72
// All three stairs run parallel to the doors and share a 3.6 m run and a 1.95 m half landing. At the east
// end the full landing is the existing bridge beside the outer terrace.
export const SIDE_RUN=3.6,SIDE_SPAN=SIDE_RUN+1.95
export const EAST={center:(RETURN+EAST_END)/2,flight:RETURN,turn:RETURN-SIDE_RUN,end:RETURN-SIDE_SPAN}
// The middle full landing joins both rows. The half landing faces the east well.
const end=10,flight=end-SIDE_SPAN
export const MIDDLE={center:(CROSS+flight)/2,flight,turn:flight+SIDE_RUN,end,mid:DEPTH/2}
export const GALLERIES=[[-EAST_END+SIDE_SPAN,CROSS],[MIDDLE.end,EAST.end]]
export const isCore=(x,z)=>x>=CROSS&&x<=MIDDLE.end&&z>10.65&&z<16.75
export const isEastTerrace=(x,z,ground)=>ground>0&&x>=EAST_END&&z>=0&&z<=DEPTH
export const inCourt=(x,z)=>z>10.65&&z<16.75&&x> -29.7&&x<EAST_END
export function galleryPosts(l,r){
  const n=Math.round((r-l)/4.7)
  return Array.from({length:n+1},(_,j)=>l+.18+j*(r-l-.36)/n)
}
export const courtPosts=GALLERIES.flatMap(([l,r])=>galleryPosts(l,r).flatMap((x,i)=>
  [[x,10.958,i%2===0?1:0],[x,16.442,i%2===0?-1:0]]))
