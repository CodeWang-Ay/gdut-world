import {lobbyStart} from './computerPlan.js'

// The outer ribbons extend beyond the first and last occupied bays.
// Work inside a single solid facade span so no return can bridge a terrace.
export function closeWingEnd({box},{wing,rooms,s,j,a,b,base,ceiling}){
  if(wing.science)return
  const z=wing.z+s*wing.wall
  // 工一 already has full-height glazing from its west lobby to the garden.
  // 工三's 2F north lift lobby is wider than the central gallery.
  const thirdLobby=wing.key==='工三'&&s<0&&j===0
  let left=thirdLobby?Math.max(a,lobbyStart):a
  function close(right){
    const w=right-left
    if(w<.13)return // the 12 cm end reveal already covers this strip
    // Join inside the end reveals or room partitions, clear of their
    // exposed faces.
    const u=left+(left===a?.05:-.03),v=right+(right===b?-.05:.03)
    const foot=base-.08,head=ceiling-.25
    box(0xe7dfd1,(u+v)/2,(foot+head)/2,z+s*.03,v-u,head-foot,.2)
    if(w<1.1)return
    // The transverse gallery wall ends at the same line. Divide the
    // glazing there so no window or mullion disappears into the corner.
    let start=left
    for(const stop of [wing.west,wing.east,right]){
      if(stop<=start||stop>right)continue
      const span=stop-start-.56,cx=(start+stop)/2
      start=stop
      if(span<.54)continue
      const bottom=base+.83,top=ceiling-.72,mid=(bottom+top)/2,height=top-bottom
      const count=Math.ceil(span/1.45)
      box(0x41545c,cx,mid,z-s*.076,span,height,.05)
      box(0x657e89,cx,mid,z-s*.11,span-.12,height-.12,.026)
      box(0xb6c1bf,cx,mid+height*.19,z-s*.136,span,.061,.04)
      for(let i=1;i<count;i++)
        box(0x929f9e,cx+span*(i/count-.5),mid,z-s*.138,.058,height,.066)
      box(0xf5f3e9,cx,bottom-.05,z-s*.11,span+.16,.1,.18)
    }
  }
  if(wing.first){
    close(Math.min(lobbyStart,b))
    left=Math.max(left,wing.start)
  }
  for(const r of rooms){
    if(r.x+r.width/2<=left)continue
    if(r.x-r.width/2>=b)break
    close(r.x-r.width/2)
    left=r.x+r.width/2
  }
  // At the east end the gallery can project beyond the stepped wing.
  // Meet its end wall (the glass facade on 2F), not the last window bay.
  const east=!wing.eng&&j===0?wing.x+wing.w/2-.08:wing.east
  close(b>=wing.end?Math.max(b,east):b)
}
