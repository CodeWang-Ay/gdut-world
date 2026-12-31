import {buildRecessedDoors} from './recessedDoors.js'
import {hallKit} from './campusHallKit.js'
import {buildLabSlabs,gallerySlab} from './labSlabs.js'
import {thirdFlights} from './thirdFlights.js'
import {labLobby} from './labPlan.js'

const sides=[-1,1],stone=0xe6e2d8,frame=0x485c64,white=0xf7f7ee

// The corridor side of every room is permanent. The open doorway, side
// lights and partitions use the same bay boundaries as the walking model.
function labFront({box},room,high,gaps){
  const {x,y,z,side,depth,width:w,accent}=room
  const h=high?3.45:room.ceil+.23
  const span=w/2-1.14
  for(const s of sides){
    const u=x+s*(w/2-.054),v=x+s*(1.14+span/2)
    // steppedWing already closes the full depth of each terrace edge.
    // A second partition flush with that face causes z-fighting.
    const edge=x+s*w/2
    const atOpening=gaps.some(([left,right])=>Math.abs(edge-(s>0?left:right))<.001)
    if(!atOpening)box(stone,u,y+h/2,z+side*depth/2,.108,h,depth)
    box(white,v,y+1.21,z,span,2.42,.23)
    box(0x879396,v,y+.093,z,span,.186,.263)
    box(frame,x+s*1.12,y+1.22,z,.089,2.44,.28)
    const win=x+s*(w/2-(span-1.66)/2-.36)
    box(frame,win,y+1.64,z-side*.123,span-1.66,1.24,.04)
    box(0x76959e,win,y+1.62,z-side*.147,span-1.79,1.09,.022)
    box(frame,win,y+1.62,z-side*.166,.056,1.13,.022)
  }
  box(stone,x,y+(h+2.42)/2,z,w,h-2.42,.23)
  box(frame,x,y+2.42,z,2.34,.095,.285)
  box(accent,x,y+2.745,z-side*.13,2.69,.52,.081)
  box(0xffd588,x,y+2.467,z-side*.136,2.69,.045,.085)
  box(accent,x+side*1.74,y+1.193,z-side*.151,1.084,2.378,.068)
  box(0x36515a,x+side*1.74,y+1.68,z-side*.193,.68,.83,.022)
  box(0xd2dadd,x+side*1.34,y+1.056,z-side*.214,.044,.46,.081)
  box(0xc8c6ba,x,y+.009,z,2.14,.018,.29)
  box(stone,x,y+h/2,z+side*(depth-.044),w-.21,h,.09)
}

function gallery(k,b,l,next){
  const {box}=k,{west,east,wall,z}=b,{y,ceil,rooms}=l
  const mainWings=!b.office&&!b.science
  // The end walls sit flush with the exposed slab edge. Stop at the
  // soffit, then pick up again just below the next floor's tile.
  const foot=mainWings&&l.floor>2?y-gallerySlab.top:y
  const head=mainWings&&next?next.y-gallerySlab.bottom:y+ceil+.27
  const h=head-foot,mid=(head+foot)/2,len=east-west
  for(const s of sides){
    const lobby=labLobby(b,s,l.floor)
    if(lobby){
      // Continue the side walls, leaving the full width and ceiling clear.
      // The direction sign is on the return, never across the passage.
      const x=(s>0?east:west)-s*.08,w=wall-lobby.half
      for(const t of sides){
        const v=z+t*(wall+lobby.half)/2
        box(stone,x,mid,v,.16,h,w)
        box(0x879396,x-s*.095,y+.093,v,.03,.186,w)
        if(t===s)box(b.accent,x-s*.1,y+2.1,v,.046,.5,2.34)
      }
    }else if(s===-1&&b.key==='工三'&&l.floor===2){
      // The level passage runs to the right of the stair down to 1F.
      const {side}=thirdFlights
      for(const [a,c] of [[-wall,-1.74],[side+.81,wall]]){
        box(frame,west+.08,mid,z+(a+c)/2,.16,h,c-a)
        box(stone,west+.1725,y+.39,z+(a+c)/2,.025,.78,c-a)
      }
      box(frame,west+.08,(head+y+2.56)/2,z,.16,head-y-2.56,3.48)
      box(stone,west+.08,(head+y+2.56)/2,z+side,.16,head-y-2.56,1.62)
      box(b.accent,west-.0305,y+2.91,z+side,.061,.43,1.62)
    }else if(!(s===-1&&b.first)&&!(s===1&&l.floor===2&&!b.eng&&!b.office&&!b.science)){
      const x=(s===1?east:west)-s*.08
      const door=l.floor===2||s===-1&&b.eng&&l.floor===3
      const sill=y+.84,glassBase=mainWings?sill:y
      for(const t of sides){
        const v=z+t*(wall+1.6)/2
        box(0x546b73,x,(glassBase+head)/2,v,.16,head-glassBase,wall-1.6)
        box(stone,x,(foot+sill)/2,v,.21,sill-foot,wall-1.6)
        for(let j=0;j<4;j++)box(0xa3b3b7,x,mid,z+t*(1.63+j*(wall-1.67)/4),.22,h,.065)
      }
      const lintel=door?y+2.65:foot
      box(stone,x,(head+lintel)/2,z,.19,head-lintel,3.2)
      box(b.accent,x-s*.113,y+2.98,z,.079,.5,3.23)
    }
    // Only the actual terrace openings need guards between the windows.
    const v=z+s*wall
    function guard(a,stop){
      const w=stop-a
      if(w<=.02)return
      for(const dy of [.35,.65,.95,1.11])box(0xaeb8b5,a+w/2,y+dy,v,w,.049,.054)
      const n=Math.ceil(w/2.2)
      for(let j=0;j<=n;j++)box(frame,a+j*w/n,y+.555,v,.066,1.11,.066)
    }
    if(!mainWings){
      let a=west
      for(const r of rooms)if(r.side===s){
        guard(a,r.x-r.width/2)
        a=r.x+r.width/2
      }
      guard(a,east)
    }else for(const [a,c] of l.gaps)guard(a,c)
    if(!b.highBay){
      const led=z+s*(wall-1.12)
      // End the light channel inside the 16 cm wall, clear of its face.
      box(0xa5aaa4,(east+west)/2,y+ceil-.016,led,mainWings?len-.16:len,.12,.23)
      for(let j=0;j<Math.floor(len/4);j++)box(0xfffbe1,west+2.1+j*4,y+ceil-.091,led,2.72,.035,.176)
    }
  }
  for(const room of rooms)labFront(k,room,b.highBay,l.gaps)
}

// The structural testing hall is a single storey with a clear high bay,
// open above the work areas and crossed by transverse steel trusses.
function trusses({box,line},b){
  const y=b.roof-1.5
  for(let x=b.start;x<b.end;x+=7){
    for(const dy of [0,-1.3])box(frame,x,y+dy,b.z,.2,.2,b.d-1)
    for(let j=-7;j<7;j++)line(0x9aa5a2,[x,y-(j%2?1.3:0),b.z+j*2],[x,y-(j%2?0:1.3),b.z+(j+1)*2],.063)
  }
}

export function buildLabShell(parent,b,tile){
  const k=hallKit(parent,b.key+' · 两翼实验室',0,0)
  buildLabSlabs(k,b,tile)
  for(const [i,level] of b.levels.entries())gallery(k,b,level,b.levels[i+1])
  if(b.highBay)trusses(k,b)
  if(b.office||b.science)buildRecessedDoors(k,b)
  k.finish()
}

export function labSigns(parent,b,l){
  const k=hallKit(parent,b.key+' · '+l.floor+'F 门牌',0,0)
  for(const r of l.rooms){
    // Parallel to the gallery, a small projecting number can be read
    // while walking along either side of the court.
    const x=r.x-r.side*1.67,v=r.z-r.side*.52
    k.box(frame,x,r.y+2.4,v,.083,.36,.81)
    for(const s of sides)k.sign(x+s*.046,r.y+2.4,v,.775,.334,s*Math.PI/2,r.code,'',r.accent,'#ffffff',.46)
    k.sign(r.x,r.y+2.745,r.z-r.side*.178,2.65,.49,r.side<0?0:Math.PI,r.code+'　'+r.name,'',r.accent,'#fffbee')
  }
  for(const s of sides){
    if(b.first&&s===-1||s===1&&l.floor===2&&!b.eng&&!b.office&&!b.science)continue
    const door=l.floor===2||s===-1&&b.eng&&l.floor===3
    const label=s===1&&l.floor===2&&(b.office||b.science)?'东侧平台':door?(b.office?'东侧天桥':(s===1)===b.eng?'中央天桥':b.eng?'工学馆连廊':'东侧天桥'):b.subject
    const lobby=labLobby(b,s,l.floor)
    if(lobby){
      k.sign((s>0?b.east:b.west)-s*.21,l.y+2.1,b.z+s*(b.wall+lobby.half)/2,2.3,.47,-s*Math.PI/2,
        b.key+' '+l.floor+'F　'+label,'',b.accent)
      continue
    }
    const passage=s===-1&&b.key==='工三'&&l.floor===2
    k.sign((s===1?b.east:b.west)-s*.24,l.y+2.98,b.z+(passage?thirdFlights.side:0),passage?1.6:3.2,.49,-s*Math.PI/2,b.key+' '+l.floor+'F　'+label,'',b.accent)
  }
  k.finish()
  return k.group
}
