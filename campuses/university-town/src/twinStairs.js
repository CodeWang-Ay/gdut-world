// Five storeys. Enter from the north gallery, climb on the west flight
// and turn at the south half-landing. All coordinates are in campus metres.
const halfWidth=2.15,halfDepth=5.25,turn=2.6,pier=.42
const run=turn*2,landing=halfDepth-turn,mid=(halfDepth+turn)/2
const rise=2,storey=2*rise,top=16,treads=13
const lane=1.04,railEdge=halfWidth-.066,divider=.096

export function twinClimb({x,z}){
  return [[x,z-6.75],[x,z-mid],[x-lane,z-mid],[x-lane,z+mid],
    [x+lane,z+mid],[x+lane,z-mid],[x,z-mid],[x,z-6.75]]
}

export function twinStairHeight(tower,x,z,prev=0,r=.235){
  const u=x-tower.x,v=z-tower.z,w=Math.abs(u)
  if(v< -halfDepth||v>halfDepth+r||w>halfWidth+r)return
  if(w>=railEdge-.04-r||v>=halfDepth-.1-r)return null
  if(w>=halfWidth-pier-r&&Math.abs(v)>=halfDepth-pier-r)return null
  if(w<=divider+.04+r&&Math.abs(v)<=turn+.04+r)return null
  // The rail across the unused flight closes the stair at grade and on 5F.
  if(v>=-turn-.04-r&&(u>0?prev<.24:prev>top-.24))return null

  // The two flights converge at the same height on each landing. At the
  // north end the floor selected for the east flight is the one above it.
  const ramp=Math.max(0,Math.min(1,(v+turn)/run))*rise
  const offset=u<0?ramp:storey-ramp
  const floor=Math.round((prev-offset)/storey)
  const y=storey*floor+offset
  if(y<0||y>top||Math.abs(prev-y)>.235)return null
  return y
}

const cream=0xeee0c5,jade=0x7d895d,rail=0x405955,tile=0xbdbbb0
const pitch=Math.atan2(rise,run),slope=Math.hypot(run,rise)

export function buildTwinStair(k,{x,z,id,a=x-6,b=x+6}){
  const {box,out,sign}=k
  function guard(a,b,c,d,y){
    for(const h of [.28,.57,.82,1.04])
      box(rail,x+(a+c)/2,y+h,z+(b+d)/2,Math.abs(c-a)+.055,.06,Math.abs(d-b)+.055)
    for(const t of [0,.5,1])box(rail,x+a+(c-a)*t,y+.52,z+b+(d-b)*t,.065,1.04,.065)
  }
  function platform(y,side){
    const v=side*mid
    out(jade,x,y-.18,z+v,2*halfWidth,.34,landing)
    box(tile,x,y-.01,z+v,2*halfWidth-.06,.02,landing)
    for(const end of [-railEdge,railEdge])guard(end,turn*side,end,(halfDepth-.08)*side,y)
    if(side>0)guard(-railEdge,halfDepth-.08,railEdge,halfDepth-.08,y)
  }
  for(const side of [-1,1]){
    const u=side*(halfWidth-pier/2)
    for(const end of [-1,1]){
      const v=end*(halfDepth-pier/2)
      out(cream,x+u,11.42,z+v,pier,22.84,pier)
      box(0xada591,x+u,.31,z+v,pier,.62,pier)
    }
    // Close the unoccupied space underneath the first pair of flights.
    guard(side*railEdge,-turn,side*railEdge,halfDepth-.08,0)
  }
  guard(-railEdge,halfDepth-.08,railEdge,halfDepth-.08,0)
  guard(0,-turn,railEdge,-turn,0)
  guard(-railEdge,-turn,0,-turn,top)
  for(let y=0;y<=top;y+=storey){
    platform(y,-1)
    const title=(id===1?'教一':'教二')+'  '+(y/storey+1)+'F  楼梯'
    const north=z-halfDepth+.18
    box(0x335453,x,y+2.9,north,2.12,.52,.12)
    sign(x,y+2.9,north-.065,2.09,.5,Math.PI,title,'','#335453','#fffae0')
    for(const side of [-1,1])box(rail,x+side*.74,y+3.405,north,.041,.51,.042)
    box(0xfff8df,x,y+3.61,z-mid,1.86,.074,.16)
    if(y===top)break
    platform(y+rise,1)
    for(const dir of [1,-1]){
      const base=y+(dir===1?0:rise),u=x-dir*lane
      // Positive X rotation lowers the south end of a box.
      box(jade,u,base+.85,z,1.99,.25,slope,0,-dir*pitch)
      for(let j=0;j<treads;j++){
        const v=dir*((j+.5)*run/treads-turn),h=base+(j+1)*rise/treads
        box(tile,u,h-.1,z+v,1.98,.2,run/treads+.002)
        if(j===0||j===treads-1)box(0xe2c576,u,h+.006,z+v-dir*.156,1.83,.012,.063)
      }
      for(const edge of [divider,railEdge]){
        const a=x-dir*edge
        box(jade,a,base+1,z,.097,.365,slope,0,-dir*pitch)
        for(const h of [.38,.7,1.04])box(rail,a,base+1+h,z,.064,.067,slope,0,-dir*pitch)
        for(const t of [-1,-.5,0,.5,1])box(rail,a,base+1.53+dir*t,z+t*turn,.068,1.06,.068)
      }
    }
  }
  // Open lantern above the top landing. The coping surrounds a recessed,
  // jointed roof, visible between the two long classroom roofs.
  out(cream,x,19.8,z-mid,4.3,.4,landing)
  const cx=(a+b)/2,w=b-a-.82,d=15.76
  const accent=id===1?0x889752:0xb39e5e
  // The stairs project above the classroom roofs. Keep the four sides
  // open between the structural posts, with a deep tinted edge beam.
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      out(cream,cx+s*(w/2-.52),21.35,z+t*(d/2-.53),.53,2.71,.53)
      out(accent,cx+s*(w/2-.52),20.31,z+t*(d/2-.53),.61,.64,.62)
    }
    out(cream,cx+s*(w/2-.52),21.35,z,.47,2.71,.48)
    box(rail,cx+s*(w/2-.53),20.52,z,.064,.06,d-1.1)
    box(rail,cx+s*(w/2-.53),20.92,z,.064,.07,d-1.1)
    box(rail,cx,20.92,z+s*(d/2-.54),w-.94,.07,.065)
  }
  out(accent,cx,22.8,z,w,.7,d)
  out(cream,cx,23.19,z,w+.12,.11,d+.12)
  box(0x6d695e,cx,23.26,z,w-.32,.04,d-.31)
  for(const s of [-1,1]){
    box(cream,cx+s*(w/2-.062),23.36,z,.2,.32,d)
    box(cream,cx,23.36,z+s*(d/2-.06),w-.17,.32,.2)
    box(0x948d79,cx+s*(w/2-.4),23.29,z,.05,.032,d-.7)
  }
  for(let i=-4;i<=4;i++)box(0x514f48,cx,23.29,z+i*1.55,w-.36,.015,.056)
  for(const s of [-1,1])box(0x54534b,cx+w*.22*s,23.29,z,.055,.015,d-.4)
}
