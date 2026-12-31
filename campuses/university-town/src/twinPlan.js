import {galleryEast} from './teachingShift.js'

// Metres in the campus frame. The west entrances meet the two lecture decks.
// Ground-floor breaks keep 求是路、明德路 and the garden walk unobstructed.
export const twinEntryHalf=2.1
export const twinWest=galleryEast,twinEast=twinWest+166
export const twinRoads=[twinWest+29,twinWest+155]
// South-facing view: the eastern garden is on the left.
export const twinWalks=[twinWest+87,twinWest+130]
export const twinCourts=[{x:twinWest+61,z:550,rx:20,rz:15},{x:twinWest+108.5,z:550,rx:17,rz:15}]
const towers=[twinWest+6,twinWest+47,...twinWalks]
export const twinBuildings=[
  {id:2,name:'教二',a:twinWest,b:twinWest+136,z:497,entry:498,axes:[twinRoads[0]],centers:towers},
  {id:1,name:'教一',a:twinWest,b:twinEast,z:603,entry:602,axes:twinRoads,centers:[...towers,twinEast-2.55]}
]
export const twinRooms=[]
for(const building of twinBuildings){
  const {id,name,a,b,z,centers,axes}=building
  building.towers=centers.map(x=>({x,z,id,a:Math.max(a,x-6),b:Math.min(b,x+6)}))
  building.wings=[-1,1].map(side=>({side,z:z+side*16.5,levels:[]}))
  for(let level=0;level<5;level++){
    const bays=level===0?[[a+3,axes[0]-6.2,1],[axes[0]+6.2,twinWalks[0]-3.5,3],
      [twinWalks[0]+3.5,id===2?b-3:axes[1]-6.2,id===2?2:3]]
      :[[a+3,b-3,id===2?8:9]]
    let number=(level+1)*100
    for(const wing of building.wings){
      const row=[]
      for(const [start,end,n] of bays){
        const width=(end-start)/n
        for(let i=0;i<n;i++){
          const left=start+i*width,variant=level===0&&width>18?0:1
          number++
          const room={id,number,level,width,variant,code:id+'-'+number,label:name+' '+number,
            x:left+width/2,y:level*4,z:wing.z,doors:[left+1.65,left+width-1.65],last:i===n-1,
            kind:variant?'普通教室':'阶梯教室'}
          row.push(room)
          twinRooms.push(room)
        }
      }
      wing.levels.push(row)
    }
  }
}

export function twinAt(x,z,r=0){
  if(x<twinWest-r||x>twinEast+r||z<472.5-r||z>627.5+r)return
  return twinBuildings.find(b=>x<=b.b+r&&Math.abs(z-b.z)<=24.5+r)
}
export function twinRoomAt(x,z,y){
  const wing=twinAt(x,z)?.wings.find(w=>Math.abs(z-w.z)<5.5)
  return wing?.levels[Math.round(y/4)]?.find(room=>Math.abs(x-room.x)<room.width/2)
}
