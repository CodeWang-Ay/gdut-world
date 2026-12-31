import {splitRows,splitPlans,splitLinks} from './splitDormPlan.js'
import {east8Parking,parkingFenceSides} from './bikeParking.js'
import {eastStairHalf,hasEastGrille,isBrickDorm} from './eastDirectory.js'
import {CROSS,MIDDLE,EAST,EAST_END,DEPTH} from './galleries.js'
import {edgeX,DORMS,PERIMETER,northEnd} from './eastBoundary.js'
import {arcade,belts,stairLane,stair,second,tables,supports} from './canteenPlan.js'
import {WEST} from './westPaths.js'
import {buildingRoomAt,FIFTH,STOREY,EAST_DECK,CANTEEN_Z,LINK_X,EXIT_Z,LINK_END,ROAD_Z,LANE_X} from './eastPaths.js'
import {northRows,northLink,northStair} from './northDormPlan.js'
import {allWestRows,allWestLinks} from './westDormPlan.js'

const wall='#76938e',ivory='#fcf6e7',wood='#d4a477',water='#99cfcf'

function rowPlan(b,ground,rect,text){
  const mid=DEPTH/2
  const {edge,roomEdge,limit}=b
  rect(0,mid,2*edge,DEPTH,wall)
  rect(0,mid,2*edge-.4,DEPTH-.4,ivory)
  // The projecting end terraces only exist on the bridge floor. Convert
  // from campus metres even for the adjoining building, which has its own scale.
  if(ground===b.deck&&b.terraces){
    for(const {left,right,north,south,side} of b.terraces){
      const x=((left+right)/2-b.x)/b.sx,z=((north+south)/2-b.n)/b.sz
      const w=(right-left)/b.sx,d=(south-north)/b.sz
      rect(x,z,w,d,wall)
      rect(x-side*.1,z,w-.2,d-.4,ivory)
    }
  }
  if(ground){
    for(const [l,r] of b.wells)rect((l+r)/2,mid,r-l,5.6,'#9dc699')
    for(const z of [4.05,DEPTH-4.05]){
      rect(0,z,2*roomEdge,8.1,wall)
      for(let i=-limit;i<=limit;i++){
        if(ground===b.deck&&z>mid&&i===b.passage){
          rect(i*4.7,z,4.36,8.6,'#f5cf83')
          continue
        }
        rect(i*4.7,z,4.45,7.8,'#b7c9c2')
        rect(i*4.7,z<mid?8.1:DEPTH-8.1,1.3,.55,ivory)
      }
    }
  }else{
    for(const [x,z] of b.posts)rect(x,z,.52,.52,wall)
    for(const x of b.courtColumns)for(const z of [mid-2.76,mid+2.76])rect(x,z,.4,.4,wall)
    const north=b.entryZ<b.n
    rect(0,north?0:DEPTH,5,.6,ivory)
    text(north?'出口 ↑':'出口 ↓',0,north?-1.65:DEPTH+1.65,1.8)
  }
}

function northPlan(b,ground,rect,text){
  rowPlan(b,ground,rect,text)
  const {inner,center,flight,turn,end,mid}=northStair
  // Both full landings face the middle well. The half landings face out.
  for(const side of [-1,1]){
    rect(side*(end+inner)/2,mid,end-inner,5.6,ivory)
    for(const z of [mid-1.4,mid+1.4]){
      rect(side*(flight+turn)/2,z,turn-flight,2.65,'#d6e2dc')
      for(let i=0;i<7;i++)rect(side*(flight+(turn-flight)*(i+.5)/7),z,.2,2.35,wall)
    }
    text(side<0?'西梯':'东梯',side*center,mid,1.5)
  }
  if(ground!==STOREY)return
  const {left,right,north,south}=northLink
  const toward=b.n===south?-1:b.s===north?1:0
  if(!toward)return
  const x=((left+right)/2-b.x)/b.sx,z=toward<0?0:DEPTH,length=(south-north)/b.sz
  rect(x,z+toward*length/2,(right-left)/b.sx,length+.4,'#f5cf83')
  text(toward<0?'↑':'↓',x,z+toward*1.65,2)
  text(toward<0?'东十三':'东十二',x,z+toward*4,1.5)
}

function stairsPlan(stairs,rect,text){
  for(const a of stairs){
    for(const z of [a.down,a.up]){
      rect((a.turn+a.flight)/2,z,Math.abs(a.turn-a.flight),2.65,'#d6e2dc')
      for(let i=0;i<7;i++)rect(a.flight+(a.turn-a.flight)*(i+.5)/7,z,.2,2.35,wall)
    }
    text(a.name,a.center,DEPTH/2,1.44)
  }
}

function westPlan(c,b,{ground,x:playerX,z:playerZ},rect,text){
  rowPlan(b,ground,rect,text)
  stairsPlan(b.stairs,rect,text)
  if(ground!==b.deck)return
  // Keep the far terrace in the same frame when crossing the midpoint.
  let across
  for(const {left,right,north,south,northern,southern,west,east,entryRight} of allWestLinks){
    const other=b===northern?southern:b===southern?northern:b===east?west:b===west?east:null
    if(!other)continue
    const x=((left+right)/2-b.x)/b.sx,z=(north-b.n)/b.sz,length=(south-north)/b.sz
    if(playerZ<0&&b===southern||playerZ>DEPTH&&b===northern||
      across!==other&&(playerX>b.edge&&b===west||playerX< -b.edge&&b===east)){
      if(west)across=other // The parallel West 7–1 bridges share one landing.
      c.save()
      c.translate((other.x-b.x)/b.sx,(other.n-b.n)/b.sz)
      c.scale(other.sx/b.sx,other.sz/b.sz)
      rowPlan(other,ground,rect,text)
      stairsPlan(other.stairs,rect,text)
      c.restore()
    }
    // Open only the two ends of the span through the terrace outline.
    const width=(right-left)/b.sx
    rect(x,z+length/2,width+(west?.4:0),length+(west?0:.4),'#f5cf83')
    if(entryRight<right)rect(((entryRight+right)/2-b.x)/b.sx,z,(right-entryRight)/b.sx,.4,wall)
    if(west){
      const v=z+length/2
      text('→ '+east.name,(left-b.x)/b.sx+3.55,v,1.44)
      text(west.name+' ←',(right-b.x)/b.sx-3.55,v,1.44)
      continue
    }
    text('↓',x,z+1.65,2)
    text(southern.name,x,z+4,1.45)
    text('↑',x,z+length-1.65,2)
    text(northern.name,x,z+length-4,1.45)
  }
}

function splitPlan(b,ground,rect,text){
  const mid=DEPTH/2
  for(const {left,right,first,last,posts,stairs,wells} of splitPlans){
    const cx=(left+right)/2
    rect(cx,mid,right-left,DEPTH,wall)
    rect(cx,mid,right-left-.4,DEPTH-.4,ivory)
    if(ground){
      for(const [a,c] of wells)rect((a+c)/2,mid,c-a,5.6,'#9dc699')
      for(const z of [4.05,DEPTH-4.05]){
        rect(cx,z,right-left-4.7,8.1,wall)
        for(let i=first;i<=last;i++){
          if(ground===b.deck&&z>mid&&i===b.passage){
          rect(i*4.7,z,4.36,8.6,'#f5cf83')
          continue
        }
        rect(i*4.7,z,4.45,7.8,'#b7c9c2')
          rect(i*4.7,z<mid?8.1:DEPTH-8.1,1.3,.55,ivory)
        }
      }
    }else for(const [x,z] of posts)rect(x,z,.5,.5,wall)
    stairsPlan(stairs,rect,text)
  }
  const x=(b.bridge.left+b.bridge.right-2*b.x)/2/b.sx
  if(!ground){
    rect(x,mid,5,DEPTH+15,'#eee2cc')
    text('桥下通道',x,mid+7,1.47)
    if(b===splitRows[0]){
      text('北门 ↑',x,-1.6,1.6)
      text('南门 ↓',x,DEPTH+1.6,1.6)
    }
  }
  if(ground!==STOREY)return
  rect(x,mid,(b.bridge.right-b.bridge.left)/b.sx+.5,(b.bridge.south-b.bridge.north)/b.sz,'#f5cf83')
  text('三楼天桥',x,mid-2.85,1.62)
  for(const {left,right,north,south} of splitLinks){
    const toward=b.n===south?-1:b.s===north?1:0
    if(!toward)continue
    const u=((left+right)/2-b.x)/b.sx,v=toward<0?0:DEPTH
    rect(u,v+toward*6,(right-left)/b.sx,12.4,'#f5cf83')
    text(toward<0?'↑ 东十':'↓ 东九',u,v+toward*2,1.48)
  }
}

// North is -Z. The route and buildings share the walkable scene's metre grid.
export function drawEast(c,p,navigating=false,routeLine) {
  const rect=(x,z,w,d,k)=>{c.fillStyle=k;c.fillRect(x-w/2,z-d/2,w,d)}
  const dot=(x,z,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()}
  const text=(s,x,z,h,color='#244748')=>{
    c.save();c.translate(x,z);c.scale(h/32,h/32)
    c.fillStyle=color;c.font='bold 32px "PingFang SC", sans-serif'
    c.textAlign='center';c.textBaseline='middle';c.fillText(s,0,0)
    c.restore()
  }
  const north=!p.overview&&northRows.find(b=>b.name===p.building)
  const split=!p.overview&&splitRows.find(b=>b.name===p.building)
  const westRow=!p.overview&&allWestRows.find(b=>b.name===p.building)
  const residence=north||split||westRow
  const bay=!p.overview&&buildingRoomAt(p)
  const room=bay&&bay.z<8.36
  const west=p.x< -26&&p.z>=0
  const east=p.x>EAST.end&&p.x<40&&(p.ground>0&&p.z>0||p.z>8.1&&p.z<19.3)
  const upper=!p.overview&&(residence||west||east||p.ground>0&&p.z>=0)
  const dining=!p.overview&&!residence&&p.z<=CANTEEN_Z&&p.x>=-30&&p.x<=27
  const outdoors=!upper&&!dining
  const scale=p.overview?.967:room?27:residence?7.2:upper?11.8:dining?7.8:3.61
  // Fit the entire trip in the circular map. Follow the player if they leave
  // that area, e.g. at the western end of the ground-floor corridor.
  let x0=p.overview?35:room?bay.cx:west?p.x*.6-13:upper?p.x*.88:dining?p.x*.81:21+(p.x-21)*.16
  let z0=p.overview?47:room?(bay.sign===1?4.48:DEPTH-4.48):west||east?WEST.mid+(p.z-WEST.mid)*.68:upper?Math.max(9.4,p.z-4):dining?p.z*.7+(CANTEEN_Z-15)*.3:Math.min(5,4+(p.z-5)*.12)
  if(residence&&!room){
    x0=p.x*.86
    z0=northStair.mid+(p.z-northStair.mid)*.42
    if(westRow&&p.ground===westRow.deck){x0=p.x;z0=p.z}
  }
  const follow=Math.min(1,119/(scale*Math.hypot(p.x-x0,p.z-z0)))
  x0=p.x+(x0-p.x)*follow
  z0=p.z+(z0-p.z)*follow
  c.translate(160,160);c.scale(scale,scale);c.translate(-x0,-z0)
  const visible=(x,z,r)=>Math.hypot(x-x0,z-z0)+r<158/scale
  rect(x0,z0,330/scale,330/scale,'#e8eddf')

  if(!upper){
    const line=(points,color,width)=>{
      c.beginPath()
      for(const [x,z] of points)c.lineTo(x,z)
      c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    const gx=edgeX(ROAD_Z)
    const motorway=[PERIMETER[0],PERIMETER[1]].map(([x,z])=>[x+15,z])
    line(motorway,'#b6c3c2',16)
    line(motorway,'#f8e9ba',.82)
    line(PERIMETER.slice(2).map(([x,z])=>[x,z+11]),'#b6c3c2',16)
    line(PERIMETER,'#569076',1.35)
    for(let z=-72;z<112;z+=5){
      if(Math.abs(z-ROAD_Z)>6.6)dot(edgeX(z)-3.4,z,2.31,'#82b28b')
    }
    line([[-120,ROAD_Z],[gx+5,ROAD_Z]],'#b2c3be',9)
    rect(LANE_X,(165+ROAD_Z)/2,10,165-ROAD_Z,'#b2c3be')
    for(const s of [-1,1]){
      for(let x=-42;x<=39;x+=6.4){
        if(s<0&&Math.abs(x)<12)continue
        dot(x,ROAD_Z+s*6.74,1.58,'#82b28b')
      }
      for(let z=-2;z<=100;z+=7){
        if(Math.abs(z-EXIT_Z)<4)continue
        dot(LANE_X+s*6.32,z,1.47,'#82b28b')
      }
    }
    for(const z of [ROAD_Z-5.54,ROAD_Z+5.54])rect(edgeX(z),z,2.2,2.5,wall)
    if(!p.overview&&visible(gx-8,-19.5,6.3))text('侧门',gx-8,-19.5,5.1)
    const cz=CANTEEN_Z
    rect(-1.5,cz-16.5,57,33,wall)
    rect(-1.5,cz-16.5,55.5,31.5,dining?ivory:'#c6dcd6')
    rect(0,cz+3.25,22,6.5,ivory)
    for(let i=0;i<6;i++)rect(0,cz+.5+i*1.01,22,.29,'#b8bcae')
    if(!dining||p.ground!==second)rect(0,cz,6,2,ivory)
    rect(-19.5,cz+3.25,15,6.5,ivory)
    for(const [i,x] of belts.entries())rect(x,cz+(arcade.top+arcade.foot)/2,1.65,arcade.foot-arcade.top,i?'#417075':'#2f9994')
    for(let j=0;j<12;j++)rect(stairLane,cz+arcade.foot-j*.78,2.16,.47,'#a36845')
    if(dining){
      for(const [x,z] of tables)rect(x,cz+z,1.84,1.95,wood)
      for(const [x,z] of supports)rect(x,cz+z,.8,.8,wall)
      const {x,width,start,end}=stair
      rect(x,cz+(start+end)/2,width,start-end,'#bc794f')
      for(let j=0;j<10;j++)rect(x,cz+start-(j+.5)*(start-end)/10,width-.3,.45,ivory)
      rect(0,cz-18.5,22,3,wall)
      text(p.ground===second?'二楼 · 风味餐厅':'一楼 · 档口',0,cz-22.4,2.74)
      text(p.ground===second?'↓ 1F':'↑ 2F',x,cz+(p.ground===second?end-1.4:start+1.6),2.68)
    }else if(!p.overview&&visible(9.5,cz-4.7,6.4))text('一饭',9.5,cz-4.7,5.98)
  }

  if(split)splitPlan(split,p.ground,rect,text)
  else if(north)northPlan(north,p.ground,rect,text)
  else if(westRow)westPlan(c,westRow,p,rect,text)
  else{
    rect(0,WEST.mid,EAST_END*2,DEPTH,wall)
    rect(0,WEST.mid,62.4,5.6,'#9dc699')
    for(const z of [4.1,23.3])rect(0,z,69.5,7.8,'#d2ded6')
    for(const z of [9.5,17.9])rect(0,z,69.9,2.66,ivory)
  }
  if(p.overview){
    rect((WEST.edge+WEST.flight)/2,WEST.mid,WEST.flight-WEST.edge,DEPTH,wall)
    rect((MIDDLE.end+CROSS)/2,MIDDLE.mid,MIDDLE.end-CROSS,5.6,wall)
    rect((EAST.end+EAST_END)/2,WEST.mid,EAST_END-EAST.end,5.6,wall)
  }
  if(outdoors){
    for(const row of DORMS){
      const {number:n,left,right,z,depth}=row
      const width=right-left,short=right-northEnd(row)
      rect((right+left-short)/2,z,width-short,depth,wall)
      rect((right+left)/2,z+5.54,width,6.92,wall)
      rect((right+left-short)/2,z,width-short-7,4.8,'#9dc699')
      rect((right+left-short)/2,z,4,6,wall)
      if(p.overview)text('东'+['','一','二','三','四','五','六','七'][n],(left+right)/2,z,11.2,'#fffef0')
    }
    rect(LINK_X,DEPTH/2,4.4,DEPTH,wall)
    rect(LINK_X,(DEPTH+.6)/2,3.19,DEPTH-.6,ivory)
    rect(35.25,WEST.mid,4.7,10.94,ivory)
    rect(LINK_X,(DEPTH+LINK_END)/2,4.55,LINK_END-DEPTH,ivory)
    if(p.overview){
      text('东八',18,18,11)
      text('一饭',0,-41,12)
    }else{
      text('东八',21,23.25,6)
      if(visible(22,44,5.02))text('东七',22,44,4.93,'#fffef0')
    }
  }
  if(!residence&&!dining&&!p.overview){
    if(p.ground===0)for(const bay of east8Parking){
      const z=(bay.north+bay.south)/2
      rect(0,z,70.5,8.1,ivory)
      for(const [x,v] of bay.racks)rect(x,v,6.1,2.2,'#64968c')
      for(const x of [-22,0,22])if(visible(x,z,5))text('自行车区',x,z,1.38)
    }
    if(upper&&p.ground>0)for(let i=-7;i<=7;i++){
      rect(i*4.7,4.1,4.45,7.8,'#b7c9c2')
      rect(i*4.7,23.35,4.45,7.8,'#b7c9c2')
    }
    if(p.ground===0)rect(0,WEST.mid,70.5,5.61,ivory)
    rect(MIDDLE.center,MIDDLE.mid,MIDDLE.flight-CROSS,5.7,ivory)
    rect(EAST.center,WEST.mid,EAST_END-EAST.flight,5.7,ivory)
    if(upper){
      rect(LINK_X,WEST.mid,4.4,DEPTH,p.ground>0?wood:ivory)
      if(east){
        const deck=p.building==='东三'?'三楼平台':'三楼天桥'
        text(p.ground===EAST_DECK?deck:p.ground>0?'东阳台':'连廊',LINK_X,13.7,1.03)
      }
    }
    rect(WEST.center,WEST.mid,5,27.4,wall)
    rect(WEST.center,WEST.mid,5.1,10.89,ivory)
    rect(-41.12,WEST.mid,2.44,DEPTH,wood)
    if(p.ground===0){
      const name=p.building??'东八',color='#325e56'
      const left=isBrickDorm(name)?WEST.rail:-EAST_END,right=hasEastGrille(name)?LINK_X+2.08:EAST_END
      for(const side of parkingFenceSides(name)){
        const end=(name==='东一'&&side<0||name==='东二'&&side>0)?EAST_END:right
        rect((left+end)/2,side<0?.12:DEPTH-.12,end-left,.31,color)
      }
      if(isBrickDorm(name))rect(left,WEST.mid,.31,DEPTH,color)
      if(hasEastGrille(name)){
        const span=name==='东三'?WEST.mid-eastStairHalf:WEST.mid
        for(const z of [span/2,DEPTH-span/2])rect(right,z,.31,span,color)
      }
    }
    for(const z of [4.12,23.28]){
      rect(WEST.center,z,4.36,7.8,'#bde1de')
      rect(WEST.center,z<10?8.12:19.3,1.36,.92,ivory)
      if(upper&&!p.building)text('公厕',WEST.center,z,.97)
    }
    for(const stair of [WEST,MIDDLE,EAST]){
      const {flight,turn,end}=stair
      rect((flight+end)/2,WEST.mid,Math.abs(flight-end),5.52,ivory)
      for(let i=0;i<9;i++)for(const z of [12.3,15.1])rect(flight+(turn-flight)*(i+.5)/9,z,.18,2.31,wall)
      if(upper)text(stair===WEST?'西梯':stair===MIDDLE?'中梯':'东梯',(turn+end)/2,WEST.mid,.84)
    }
    if(upper){
      text(p.ground===EAST_DECK?'天':'阳',-41.15,13,1.11)
      text(p.ground===EAST_DECK?'桥':'台',-41.15,14.4,1.11)
    }
  }
  if(!dining&&!p.overview){
    if(room||!p.building&&p.ground===FIFTH){
      c.save()
      if(room){
        c.translate(bay.cx,bay.sign===1?0:DEPTH)
        c.scale(bay.sign,bay.sign)
      }
      rect(0,4.05,4.55,7.96,ivory)
      rect(0,8.09,1.31,.55,ivory)
      for(const side of [-1,1])for(const z of [3.42,5.72]){
        rect(side*1.71,z,1.08,2.08,wood)
        rect(side*1.71,z-.68,.81,.47,'#faf6df')
        rect(side*1.06,z,.37,.5,'#bd8654')
      }
      rect(0,1.13,4.5,2.08,'#d7e5e0')
      rect(1.56,1.14,1.38,1.92,water)
      rect(-1.99,1.13,.65,1.47,ivory)
      c.restore()
      const sign=room?bay.sign:1,cx=room?bay.cx:0
      const z=t=>sign===1?t:DEPTH-t
      text(residence?'独卫':'淋浴',cx+sign*1.57,z(1),.38)
      text(room?String(bay.number):'532',cx,z(room?8.96:4.8),room?.59:.85)
    }else if(upper&&!split)text(Math.floor(p.ground/STOREY+1)+'F',.5,4,1.23)
  }

  if(outdoors&&!p.overview&&!navigating){
    // The route to the canteen follows the passage under the east link.
    const route=[[MIDDLE.center,12.3],[MIDDLE.center,9.5],[LINK_X,9.5],[LINK_X,EXIT_Z],
      [LANE_X,EXIT_Z],[LANE_X,ROAD_Z],[0,ROAD_Z],[0,CANTEEN_Z]]
    c.save()
    c.lineCap='round';c.lineJoin='round'
    c.beginPath()
    for(const [x,z] of route)c.lineTo(x,z)
    c.strokeStyle='#fffcf2';c.lineWidth=2.16;c.stroke()
    c.strokeStyle='#d27530';c.lineWidth=1.13;c.stroke()
    for(const [x,z] of [[39.65,EXIT_Z],[0,CANTEEN_Z]]){
      dot(x,z,2.33,'#fffdf4');dot(x,z,1.52,'#d27530')
    }
    const ink='#214c47'
    c.fillStyle=ink;c.beginPath()
    c.roundRect(13.5,EXIT_Z-4.36,20,8.72,3.05);c.fill()
    c.beginPath();c.moveTo(33,EXIT_Z-2);c.lineTo(36.2,EXIT_Z);c.lineTo(33,EXIT_Z+2);c.fill()
    dot(18.07,EXIT_Z,3.38,'#ffd784')
    text('2',18.07,EXIT_Z+.24,5.45,ink)
    text('出口',27,EXIT_Z+.24,5.02,'#fff8e8')
    c.restore()
  }
  routeLine?.(scale)
  c.translate(p.x,p.z);c.rotate(-p.yaw);c.scale(1/scale,1/scale)
}
