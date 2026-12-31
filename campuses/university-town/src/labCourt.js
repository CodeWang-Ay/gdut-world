import {academicGaps,academicRows,academicSection} from './academicPlan.js'

const four=academicRows[0][1],[cx,,width]=four
const {north,south,mid}=academicGaps[0]
const span=south-north,offset=span/6,halfWell=span/16
export const labCourt={north,south,mid,east:cx+width/2}
const columns=[-48,-30,-12,12,30,48].map(dx=>cx+dx)
// Three clear transverse aisles, with the two rows of openings halfway
// between them. Keep the upper gallery's supports beside those openings.
export const courtWells=columns.flatMap(x=>[-1,1].map(side=>{
  const v=mid+side*offset
  return [[x-5,v-halfWell],[x+5,v-halfWell],[x+5,v+halfWell],[x-5,v+halfWell]]
}))
const piers=[-1,1].flatMap(side=>[
  ...[north+.6,south-.6].map(z=>[cx+side*3.1,z,0]),
  ...[mid-offset,mid+offset].map(z=>[cx+side*6.7,z,.92])
])
export const atCourtPier=(x,z,r)=>piers.some(([u,v])=>Math.abs(x-u)<.215+r&&Math.abs(z-v)<.23+r)

// The two outer aisles and centre aisle lead to the clear west landing.
export function courtExit(path,x,z,y){
  const aisle=Math.abs(z-mid)<offset?mid:mid+Math.sign(z-mid)*2*offset
  path.push([x,aisle,y],[cx-width/2,aisle,y],[cx-width/2,mid,y])
}

export function buildLabCourt(k,y,rail,tile){
  const {out,box,column,solid,shadow}=k
  const pale=0xeee7d9,stone=0xbfb6a7,trim=0x788789
  tile(0xcac7bf,cx,.024,mid,width,span)
  // Keep the doors and their ground-level approaches clear of the piers.
  for(const x of [cx-57,cx-39,cx-23,cx-4,cx+4,cx+23,cx+39,cx+57]){
    out(stone,x,y-.89,mid,.76,.5,span)
    for(const step of [-2,-1,1,2]){
      const v=mid+step*offset
      column(pale,x,(y-.66)/2,v,.82,y-.66,.82)
      column(stone,x,.31,v,.94,.62,.94)
      solid(x,v,.94,.94)
      shadow(x,.048,v,3.4,3.4)
    }
    box(0xfff4d7,x,y-1.16,mid,.26,.06,2.6)
  }
  // Open-sided cross gallery above the deck, with a thin concrete canopy.
  const upper=academicSection(four).floorY(1)+.06
  out(pale,cx,upper-.26,mid,6.6,.52,span+.8)
  out(stone,cx,upper+3.72,mid,6.92,.34,span+.8)
  box(0xcac3b5,cx,upper+3.9,mid,6.78,.04,span+.65)
  for(const [x,z,drop] of piers){
    const height=upper-y-drop
    out(pale,x,y+height/2,z,.43,height,.46)
  }
  const bays=Math.ceil((span-1.2)/7.5)
  for(const side of [-1,1]){
    const u=cx+side*3.1
    rail(u,north,u,south,upper)
    for(let i=0;i<=bays;i++){
      const v=north+.6+i*(span-1.2)/bays
      out(pale,u,upper+1.78,v,.32,3.56,.34)
    }
    const pierZ=mid+side*offset
    out(stone,cx,upper-.72,pierZ,14,.4,.48)
    box(trim,u,upper-.45,mid,.45,.16,span)
  }
}
