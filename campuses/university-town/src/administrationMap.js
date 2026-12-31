import {annexWest,axes,bridgeBay,lakeEndWall,lakeRecess,lakeTerrace,lakeTerraceSlabs,flowerEntry,flowerEdge,flowerGalleries,northHall,lakeDoor,loggiaDepth,loggiaEdge,northDoor,pierSpacing,plazaWing,rearVoid,upperCourt,westStair,washroomOffset,westExit} from './administrationPlan.js'
import {washroomZ} from './administrationWashrooms.js'
import {waterfront} from './administrationWaterfront.js'
import {floorBays,roomAt} from './administrationBays.js'

// Keep the same north-up projection on every storey. The east wing
// extends over the road, so centre the plan east of the atrium.
const X=x=>140+3*x,Z=z=>154+4.28*z
const offices=['校史','服务','教务','报销','科研','校长','档案','监控']
const ground='#12333c',floor='#fff5db',gold='#ffd177',ink='#193a41'
const font='"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'

export function drawAdministrationMap(canvas,p,level){
  const c=canvas.getContext('2d')
  const px=p.x-1207,pz=p.z-1070
  const bays=floorBays(level),current=roomAt(level,px,pz)
  c.save()
  c.setTransform(canvas.width/320,0,0,canvas.height/320,0,0)
  c.lineJoin=c.lineCap='round'
  c.textAlign='center'
  c.textBaseline='middle'
  function label(text,x,z,size,color,maxWidth=320){
    c.font='bold '+size+'px '+font
    c.fillStyle=color
    c.fillText(text,x,z,maxWidth)
  }
  function room(x1,z1,x2,z2,color){
    c.fillStyle=color
    c.fillRect(X(x1),Z(z1),X(x2)-X(x1),Z(z2)-Z(z1))
  }
  function bay({x1,x2,z1,z2,x,z,side,dir,code}){
    const w=X(x2)-X(x1),h=Z(z2)-Z(z1)
    room(x1,z1,x2,z2,ink)
    c.fillStyle=current?.code===code?gold:'#b3d6ca'
    c.fillRect(X(x1)+1,Z(z1)+1,w-2,h-2)
    // Cut the sill on the approach side, including the narrow end rooms.
    if(side)room(x-.92,z-.9,x+.92,z+.9,floor)
    else room(x-.9,z-.69,x+.9,z+.69,floor)
    const u=X((x1+x2)/2)+(side?dir:0),v=Z((z1+z2)/2)+(side?0:dir)
    if(h>w*1.5){
      c.save()
      c.translate(u,v)
      c.rotate(-Math.PI/2)
      label(String(code),0,0,Math.min(14,w-1.5),ink,h-4)
      c.restore()
    }else label(String(code),u,v,Math.min(15,h-4),ink,w-3)
  }
  function exit(x,z,angle){
    c.save()
    c.translate(X(x),Z(z))
    c.rotate(angle)
    c.fillStyle=gold
    c.beginPath()
    c.moveTo(-9,4);c.lineTo(0,-7);c.lineTo(9,4);c.closePath();c.fill()
    c.restore()
  }
  c.fillStyle=ground
  c.fillRect(0,0,320,320)
  if(level>=6){
    const {west,east,landing,glass}=upperCourt
    room(-28.5,-9.7,32.7,landing,floor)
    room(east,landing,32.7,9.7,floor)
    room(west,glass,east,-waterfront.well,ink)
    if(level===6){
      lakeTerraceSlabs((x1,x2,z1,z2)=>room(x1,z1,x2,z2,floor))
      label('临湖露台',X(20),Z(15.5),16,ink)
    }
  }else room(-28.5,-9.7,32.7,9.7,floor)
  if(level>=2)room(westStair.east,northHall.north,level<4?32.7:level===8?annexWest:36.16,-9.7,floor)
  if(level>=2&&level<=4)room(northDoor.left,northDoor.back,northDoor.right,northHall.north,floor)
  if(level>=4)room(32.2,level===8?-10.49:-14.73,36.17,level<=5?9.8:.42,floor)
  if(level===1)room(-27,9.7,32.7,waterfront.back,floor)
  if(level===3){
    const {west,east,back}=lakeRecess
    room(axes[5],9.7,axes[6],back,floor)
    room(axes[5],back,west,waterfront.pierZ,floor)
    room(east,back,axes[6],waterfront.pierZ,floor)
  }
  if(level===5){
    room(-37.6,9.7,0,20.57,'#56865e')
    label('露台花园',X(-18),Z(14.5),19,'#fff9ea')
  }
  // The outer bays extend past the old core. Carry their approach
  // galleries all the way to the last door before drawing the walls.
  for(const {side,x1,x2,z1,z2,dir} of bays){
    if(side)room(dir>0?x1-2.5:x2,z1,dir>0?x1:x2+2.5,z2,floor)
    else room(x1,dir>0?z1-2.5:z2,x2,dir>0?z1:z2+2.5,floor)
  }
  if(level>=2){
    room(flowerEdge(level),northHall.north,westStair.east,westStair.north,floor)
    room(flowerEntry.west,flowerEntry.pier,flowerEntry.east,westStair.south,ink)
  }
  const gallery=flowerGalleries[level]
  if(gallery){
    const {back,front,runs,walls}=gallery
    // Show the way back via the north walk, including the 3F loggia.
    room(runs[0][2],back,bridgeBay.right,walls[0][0],floor)
    room(bridgeBay.left,walls[0][0],bridgeBay.right,northDoor.back,floor)
    if(level===3){
      room(westExit.left,northHall.south,westExit.right,-9.7,floor)
      room(westExit.left-.14,flowerEntry.pier,westExit.left,westExit.front,ink)
    }
    for(const [a,b,edge] of runs){
      for(const [start,end,wall] of walls){
        if(start<b&&end>a)room(edge,Math.max(a,start),wall,Math.min(b,end),floor)
      }
    }
    room(runs.at(-1)[2],walls.at(-1)[1],walls.at(-1)[2],front,floor)
    if(level===3)room(runs[0][2],walls[3][1],-28.5,walls[4][0],floor)
    else room(-35.04,7.3,-34.58,9.94,ink)
  }
  room(upperCourt.west,level>=6?upperCourt.landing:-waterfront.well,upperCourt.east,waterfront.well,'#87c9c7')
  label('中庭',X(-4.45),Z(0),23,ink)
  const gap=rearVoid(level)
  if(gap){
    const edge=gallery?.back??-loggiaEdge
    room(gap[0],edge,gap[1],-9.7,floor)
    if(level===3||level===6)room(gap[0],edge,gap[1],-loggiaDepth,ground)
  }

  const {west,east,north,south,door}=westStair
  if(level>=2){
    if(level===3){
      room(west,northHall.south,westExit.left,northHall.south+.2,ink)
      room(westExit.right,northHall.south,east,westExit.front,ink)
    }else room(west,northHall.south,east,north,ink)
  }
  room(west,north,east,south,'#266352')
  room(east-.69,door-.9,east,door+.9,floor)
  label('楼梯',X((west+east-.69)/2),Z(door),13,'white')
  const offset=washroomOffset(level),wc=z=>washroomZ(level,z)
  const half=pierSpacing/2
  for(const [x,text,color] of [[offset-half,'男','#246493'],[offset+half,'女','#a84560']]){
    const active=Math.abs(px-x)<half&&pz<wc(-9.65)&&pz>wc(-14.7)
    room(x-half,wc(-14.7),x+half,wc(-9.65),active?gold:color)
    room(x-.8,wc(-10.24),x+.8,wc(-9.6),floor)
    label(text,X(x),Z(wc(-12.3)),level===1?17:13,active?ink:'white')
  }
  room(12.1,-2.15,16.1,2.15,'#96541c')
  label('电梯',X(22.2),Z(0),17,'#773b12')

  const office=px>18.5&&px<32.5&&pz< -3.35&&pz>(level===1?-14.58:northHall.south)
  room(18.5,level===1?-14.7:northHall.south,32.7,-3.35,office?gold:'#006d70')
  room(24.2,-4.35,26.8,-3.34,floor)
  if(level>=2){
    room(18.49,northHall.north,32.71,northHall.south,floor)
    room(24.2,northHall.south,26.8,northHall.south+.54,floor)
  }
  label(offices[level-1],X(25.5),Z(level===1?-9.25:-7.69),level===1?19:15,office?ink:'white')
  for(const item of bays)bay(item)
  if(level===5){
    const {x,north,thickness}=lakeEndWall
    room(x-thickness/2,north,x+thickness/2,lakeTerrace.back,ink)
  }
  if(level===2||level===3){
    room(32.55,-1.58,plazaWing.wall,1.58,floor)
    exit(plazaWing.wall,0,Math.PI/2)
  }
  if(level>=2&&level<=4){
    exit(bridgeBay.center,-17.1,0)
    label('天桥',X(bridgeBay.center),52,21,gold)
    if(level===3)label('天桥',X(37.1),Z(-3.6),13,gold)
  }
  if(level===1){
    exit(-29,10.05,-Math.PI/2)
    exit((waterfront.passage[0]+waterfront.passage[1])/2,11.65,Math.PI)
    exit(lakeDoor.x,11.65,Math.PI)
  }
  const baseline=current?256:264
  label('行政楼',131,baseline,24,'#fff9ea')
  label(level+'F',203,baseline,30,gold)
  // Repeat the occupied bay below the plan when the player arrow
  // covers its number on the collapsed radar.
  if(current)label(current.code+' '+current.title,160,284,19,gold,144)

  // Project the outermost corners inward to keep the cursor visible
  // within the circular bezel, including on the bridge approaches.
  const dx=X(px)-160,dz=Z(pz)-160
  const fit=Math.min(1,140/Math.hypot(dx,dz))
  c.translate(160+dx*fit,160+dz*fit)
  c.rotate(-p.yaw)
  if(current)c.scale(.64,.64)
  c.beginPath()
  c.moveTo(0,-16);c.lineTo(11,11);c.lineTo(0,6);c.lineTo(-11,11);c.closePath()
  c.strokeStyle='#16333d'
  c.lineWidth=7;c.stroke()
  c.strokeStyle='white'
  c.lineWidth=4;c.stroke()
  c.fillStyle='#ef4427';c.fill()
  c.restore()
}
