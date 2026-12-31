import * as T from 'three'

// The science building and institutes have a setback at the east end,
// not a bridge. Use the space between the gallery and the outer frame.
export function buildRecessedDoors(k,b){
  const {box,line,sign,group}=k,{east,west,z,accent}=b,y=b.floors[0]
  const edge=b.x+b.w/2,depth=edge-east,mid=(edge+east)/2
  const silver=0xd7ddda,steel=0x405964,stone=0xe5ded0
  const glass=new T.MeshBasicMaterial({color:0x89c7ce,opacity:.3,transparent:true,depthWrite:false,side:T.DoubleSide})
  function leaves(x,side){
    const length=side==='东'?1.5:1.22,h=2.52
    const frame=x+length/2
    for(const s of [-1,1]){
      const v=z+s*1.54
      const pane=new T.Mesh(new T.PlaneGeometry(length,h),glass)
      pane.name=b.key+' · '+side+'厅玻璃门扇'
      pane.position.set(frame,y+h/2,v)
      group.add(pane)
      for(const u of [x,x+length])box(steel,u,y+h/2,v,.05,h,.048)
      for(const a of [.04,h-.04])box(silver,frame,y+a,v,length,.08,.054)
      box(0x58beb9,frame,y+1.24,v,length,.107,.054)
      for(const d of [-.09,.09])line(silver,[x+length-.14,y+.76,v+d],[x+length-.14,y+1.68,v+d],.021)
      for(const a of [.87,1.56])box(silver,x+length-.14,y+a,v,.034,.041,.21)
    }
  }
  if(b.office)leaves(west,'西')
  leaves(east,'东')
  for(const s of [-1,1]){
    box(silver,east+.055,y+1.33,z+s*1.61,.18,2.66,.14)
    box(silver,east+.071,y+1.2,z+s*3.19,.078,.08,3.1)
    for(let i=1;i<=3;i++)box(steel,east+.09,y+1.83,z+s*(1.66+i),.07,3.66,.055)
  }
  const span=b.office?4.18:7.6
  box(steel,east+.08,y+3.08,z,.23,.86,span)
  sign(east+.205,y+3.08,z,span-.12,.79,Math.PI/2,b.title+'　东门','',accent)
  box(stone,mid,y+3.83,z,depth,.23,9.6)
  for(const s of [-1,1])box(0xfff9db,mid,y+3.7,z+s*2.68,depth*.69,.047,.15)
  if(b.highBay)box(stone,mid,y-.21,z,depth,.4,9.6)
  function rail(x,v,u,w){
    const len=Math.hypot(u-x,w-v),steps=Math.ceil(len/1.45)
    for(let i=0;i<=steps;i++)box(steel,x+(u-x)*i/steps,y+.58,v+(w-v)*i/steps,.08,1.16,.08)
    for(const h of [.18,.49,.81,1.15])line(h>1?steel:silver,[x,y+h,v],[u,y+h,w],h>1?.059:.036)
  }
  for(const s of [-1,1])rail(east,z+s*4.56,edge-.2,z+s*4.56)
  // The two lab institutes already have a masonry parapet here.
  if(b.science||b.highBay)rail(edge-.2,z-4.56,edge-.2,z+4.56)
}
