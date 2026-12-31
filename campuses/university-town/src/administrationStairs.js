import {westStair as shaft} from './administrationPlan.js'

// Local Z follows the east–west run. Local X crosses the two lanes.
const midX=(shaft.west+shaft.east)/2
const quarter=Math.PI/2
const turn=2.52,run=turn*2,opening=.95,rail=.17
const steps=14,tread=run/steps
const cream=0xf4eedf,tile=0xd8d4c8,jade=0x316c65
const metal=0x455959,oak=0xb77f4b,brass=0xd7b17a
const green='#14574f',white='#fffcf1'

export function buildAdministrationStairs(k,heights){
  const point=([x,y,z])=>[midX+z,y,shaft.door+x]
  const walk=stairStack({
    box:(c,x,y,z,w,h,d,a=0,tilt=0)=>k.box(c,midX+z,y,shaft.door+x,w,h,d,quarter-a,tilt),
    cyl:(c,x,y,z,w,h,d)=>k.cyl(c,midX+z,y,shaft.door+x,d,h,w),
    line:(c,a,b,r)=>k.line(c,point(a),point(b),r),
    sign:(x,y,z,w,h,a,...text)=>k.sign(midX+z,y,shaft.door+x,w,h,quarter-a,...text)
  },heights)
  return {height:(x,z,prev,r)=>walk(z-shaft.door,x-midX,prev,r)}
}

function stairStack(k,heights){
  const {box,line,cyl,sign}=k
  const center=0,width=shaft.south-shaft.north
  const edge=(shaft.east-shaft.west)/2,back=-edge
  const landing=s=>s*(edge+turn)/2
  const lane=shaft.lane,hand=lane-.11
  const bottom=heights[0],top=heights.at(-1),ceiling=top+3.65
  const flights=heights.slice(1).map((end,i)=>{
    const start=heights[i],rise=(end-start)/2
    return {start,rise,mid:start+rise,end}
  })

  function height(x,z,prev,r=.235){
    if(Math.abs(x)>width/2+r||Math.abs(z)>edge+r)return
    const inDoor=Math.abs(x)<opening-r-.035
    if(inDoor&&z>edge)return
    if(Math.abs(x)>width/2-.15-r||z<back+.14+r||(!inDoor&&z>edge-.18-r))return null
    const left=x<center
    const along=z
    if(Math.abs(along)<turn+r+.07){
      const d=Math.abs(x-center)
      if(d<rail+r||d>width/2-.33-r)return null
    }
    if(along>turn){
      if(along<turn+r+.08&&(left?prev>top-.22:prev<bottom+.22))return null
      return heights.find(y=>Math.abs(y-prev)<.22)??null
    }
    // A continuous incline follows the nosings. Resolve against the actual
    // heights, since the lake landing and the garden have different rises.
    const f=Math.max(0,(along+turn)/run)
    for(const {mid,rise} of flights){
      const y=mid+(left?-1:1)*rise*f
      if(Math.abs(y-prev)<.22)return y
    }
    return null
  }

  function platform(y,s){
    const z=landing(s),d=edge-turn,w=width-.22
    box(0xc0bcae,center,y-.145,z,w,.27,d)
    // Keep the landing finish and its joints together above the lobby paving.
    if(y===bottom)y+=.006
    box(tile,center,y-.01,z,w,.02,d)
    for(let i=-2;i<=2;i++)box(0xb5b1a5,center+i*(w/5),y+.001,z,.011,.002,d)
    for(let i=-1;i<=1;i++)box(0xb5b1a5,center,y+.001,z+i*d/3,w,.002,.011)
    for(const x of [center-lane,center+lane]){
      box(0xc5a16b,x,y+.004,s*(turn+.32),lane*2-.09,.008,.29)
      for(let j=-1;j<=1;j++)box(0xe2be80,x,y+.01,s*(turn+.32)+j*.085,lane*2-.19,.012,.034)
    }
  }
  function lightBar(y,s){
    box(0x777e76,center,y-.048,landing(s),2.22,.096,.44)
    box(0xfff9da,center,y-.104,landing(s),2.12,.023,.34)
  }
  function flight(x,start,rise,dir){
    const pitch=-dir*Math.atan2(rise,run),len=Math.hypot(run,rise)
    const mid=start+rise/2
    const span=lane*2-.02
    box(0xe3dbcc,x,mid-.143,0,span,.256,len,0,pitch)
    for(let j=0;j<steps;j++){
      const z=dir*((j+.5)*tread-turn),y=start+rise*(j+1)/steps
      box(0xbfb8aa,x,y-.103,z,span-.01,.205,tread+.001)
      box(tile,x,y-.013,z,span-.005,.027,tread-.002)
      box(j===0||j===steps-1?brass:0x88867b,x,y+.002,z-dir*(tread/2-.048),span-.19,.006,.041)
    }
    for(const side of [-1,1]){
      const u=x+side*hand
      box(0xa29f95,u,mid+.048,0,.119,.285,len,0,pitch)
      for(const h of [.31,.55,.79,1.02])
        box(metal,u,mid+h,0,.045,.042,len,0,pitch)
      box(oak,u,mid+1.075,0,.092,.069,len,0,pitch)
      for(let j=0;j<=steps;j+=2){
        const v=j/steps
        cyl(metal,u,start+rise*v+.556,dir*(v*run-turn),.055,1.02,.055)
      }
    }
  }
  function endGuard(y,x){
    for(const dx of [-hand,0,hand])box(metal,x+dx,y+.53,turn,.06,1.06,.06)
    for(const h of [.17,.39,.61,.83,1.05])box(h>1?oak:metal,x,y+h,turn,hand*2+.05,.058,.062)
  }
  function entrance(y,h,label){
    for(const s of [-1,1]){
      box(cream,s*(width/2+opening)/2,y+h/2,edge-.07,width/2-opening,h,.14)
      box(metal,s*opening,y+1.21,edge-.105,.082,2.42,.19)
    }
    box(cream,0,y+(h+2.41)/2,edge-.07,opening*2,h-2.41,.14)
    box(metal,0,y+2.445,edge-.105,opening*2+.1,.096,.19)
    sign(0,y+2.78,edge+.01,1.98,.39,0,label+'　消防楼梯','WEST STAIR',green,white)
    sign(0,y+2.78,edge-.15,1.77,.356,Math.PI,'安全出口','EXIT',green,white)
    box(0xaebfb4,0,y+.006,edge-.09,opening*2,.012,.18)
  }
  // Recess the fire cabinet into the south wall clear of the doorway.
  function fireCabinet(y){
    const x=width/2-.14,z=landing(1)
    box(0x9f3430,x,y+.98,z,.14,1.57,1.18)
    box(0xfce8cb,x-.074,y+1.08,z,.024,1.27,1.12)
    box(0x555956,x-.091,y+.97,z,.02,.99,1.04)
    for(const u of [z-.24,z+.24]){
      cyl(0xdf4b37,x-.12,y+.83,u,.105,.563,.226)
      cyl(0xf1e1bf,x-.12,y+.89,u,.11,.189,.231)
      box(0x3e3f39,x-.12,y+1.16,u,.065,.108,.062)
      box(0x353932,x-.12,y+1.23,u+.045,.05,.034,.24)
    }
    sign(x-.1,y+1.58,z,.88,.18,-quarter,'灭火器','', '#9f3430',white)
  }
  function storey(y,next,i){
    const h=next-y,label=(i+1)+'F'
    platform(y,1)
    if(i<4)fireCabinet(y)
    lightBar(next-(i<heights.length-1 ? .28 : 0),1)
    entrance(y,h,label)
    for(const side of [-1,1]){
      const up=side<0
      if(up?i===heights.length-1:i===0)continue
      const x=center+side*lane,dest=i+1-side
      const z=turn+.08
      const color=up?green:'#42575c'
      box(0x536058,x,y+2.62,z,lane*2-.06,.414,.071)
      const arrow=up?'↗':'↙'
      sign(x,y+2.62,z+.042,lane*2-.1,.374,0,arrow+(up?' 上行　':' 下行　')+dest+'F','',color,white)
      for(const offset of [-hand,hand]){
        const len=Math.max(.04,h-3.10)
        box(metal,x+offset,next-.28-len/2,z,.024,len,.024)
      }
    }
  }

  const heightTotal=ceiling-bottom
  for(const s of [-1,1])box(cream,s*(width/2-.07),bottom+heightTotal/2,0,.14,heightTotal,edge*2)
  box(cream,center,bottom+heightTotal/2,-edge+.07,width,heightTotal,.14)
  box(cream,center,ceiling+.075,0,width,.15,2*edge)
  for(const [i,y] of heights.entries())storey(y,heights[i+1]??ceiling,i)
  for(const [i,{start,mid,rise}] of flights.entries()){
    platform(mid,-1)
    flight(center-lane,start,rise,-1)
    flight(center+lane,mid,rise,1)
    lightBar(flights[i+1]?flights[i+1].mid-.28:ceiling,-1)
    box(0xa9c7bc,center,mid+.495,back+.16,width-.35,.99,.045)
    box(jade,center,mid+1.02,back+.17,width-.35,.058,.058)
    // A backlit wayfinding panel marks the turn between two storeys.
    const panelY=mid+1.79
    box(metal,center,panelY,back+.195,width-.38,.89,.07)
    // From the upper landing the return run is on the left when looking west.
    const low=i+1,high=low+1
    sign(center,panelY,back+.237,width-.44,.76,0,'← '+high+'F　　'+low+'F →',
      '上行　UP　　　　下行　DOWN',green,white)
    for(const x of [center-width/2+.17,center+width/2-.17]){
      line(0xf6e2a5,[x,panelY-.425,back+.24],[x,panelY+.425,back+.24],.035)
    }
  }
  endGuard(bottom,center+lane)
  endGuard(top,center-lane)
  return height
}
