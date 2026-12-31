import {valleyWest,roofHood} from './valleyWest.js'
import {valleyStairs,stairs} from './valleyStairs.js'
import {buildCrossingBridge,nearCrossingBridge} from './crossingBridge.js'
import {buildValleyBridge,nearValleyBridge} from './valleyBridge.js'
import {buildTechBridge} from './valleyTechBridge.js'
import {buildBlossomDeck,nearBlossomDeck} from './blossomDeck.js'
import {valleyRooms} from './valleyRooms.js'
import {thirdLinks} from './thirdCourt.js'
import {valleyWalk} from './valleyWalk.js'
import {valleyStudy,studySeat} from './valleyStudy.js'
import {rows,lanes,galleries,valleyFloors,valleyRoofHeight,valleyBlocks} from './valleyPlan.js'
export {valleyBlocks}
import {valleyEntrance} from './valleyEntrance.js'
import {valleyGardens} from './valleyGardens.js'
import * as T from 'three'
import {renderParkedBikes} from './parkedBikes.js'
import {hallKit} from './campusHallKit.js'
import {paint,grain,randomSource} from './materials.js'

// On the library axis, four transverse bars enclose three rows of gardens.
// The bridges and external galleries leave the ground level open.
const axis=1127,storey=4
// Repeating window bays and weathered precast panels share one draw per
// surface type. The deep galleries, posts and staircase fins are geometry.
function surfaces(group,name,w,h,paintMap,base){
  const xyz=[],uv=[],indices=[]
  function quad(points,u,v){
    const n=xyz.length/3
    xyz.push(...points.flat())
    uv.push(0,0,u,0,u,v,0,v)
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    const map=typeof document==='undefined'?null:paint(w,h,paintMap)
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,color:map?0xffffff:base}))
    mesh.name='工大创谷 · '+name
    group.add(mesh)
  }
  return {quad,finish}
}

function roofPanels(c,w,h){
  const rnd=randomSource(524)
  c.fillStyle='#a49785';c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){
    const x=i*128,z=j*64
    c.fillStyle=['#d5caba','#d9cdbd','#dbd1c1'][Math.floor(rnd()*3)]
    c.fillRect(x+3,z+1,124,63)
    c.fillStyle='#eee6ce';c.fillRect(x+3,z,3,64)
    c.fillStyle='#b3a49064';c.fillRect(x+9,z,3,64)
    if(rnd()<.12){c.fillStyle='#9d948a74';c.fillRect(x+7,z+2,12,11)}
  }
  grain(c,w,h,rnd,19)
}

export function buildInnovationValley(scene){
  const k=hallKit(scene,'工大创谷',0,0)
  const {out,box,ell,solid,sign,shadow}=k
  const roofs=surfaces(k.group,'预制屋面',512,512,roofPanels,0xd3c7b2)
  const plaques=surfaces(k.group,'门柱铭牌',128,512,c=>{
    c.fillStyle='#2c494c';c.fillRect(0,0,128,512)
    c.strokeStyle=c.fillStyle='#f6dea0';c.lineWidth=3;c.strokeRect(6,6,116,500)
    c.font='bold 83px "PingFang SC","Microsoft YaHei",sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    for(const [i,letter] of [...'工大创谷'].entries())c.fillText(letter,64,77+i*120)
  },0x2c494c)
  const cream=0xf4e5c5,stone=0xd4c6b0,jade=0x648b66,rail=0x486868,steel=0x364c52
  // Inset the occupied space behind the outer row of supports.
  for(const [x,z,w,d] of valleyBlocks)solid(x,z,w,d)
  k.floor([[1025,467],[1112,467],[1112,460],[1142,460],[1142,467],[1231,467],
    [1231,634],[1143,634],[1143,640],[1111,640],[1111,634],[1025,634]],.035,'#d5d1c4')
  for(const s of [-1,1]){
    box(0xad9d88,axis+s*3.45,.04,550,.33,.025,180)
    box(0x837b6c,axis+s*3.74,.04,550,.075,.025,180)
    box(0x928e80,1128,.04,568+s*1.83,206,.018,.19)
    for(let z=467;z<=638;z+=6)shadow(axis+s*5,.062,z,11,14)
  }
  for(let x=1028;x<1230;x+=6)shadow(x,.059,568,14,9)
  const post=(x,z,h,size=.58)=>{
    out(cream,x,h/2,z,size,h,size)
    box(0x9f9988,x,.25,z,size+.085,.46,size+.085)
    solid(x,z,size+.08,size+.08)
  }
  function roof(x,z,y,w,d){
    out(stone,x,y-.21,z,w,.42,d)
    const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5
    roofs.quad([[l,y+.025,b],[r,y+.025,b],[r,y+.025,a],[l,y+.025,a]],w/22,d/16)
    for(const side of [-1,1]){
      box(cream,x,y+.143,z+side*(d/2-.1),w,.32,.2)
      box(cream,x+side*(w/2-.1),y+.143,z,.2,.32,d)
    }
  }
  const rooms=valleyRooms(k)
  valleyStairs(k)
  buildValleyBridge(k)
  buildTechBridge(k)
  buildCrossingBridge(k)
  buildBlossomDeck(k)
  const courtyardTrees=[]
  const walk=valleyWalk(k,rooms,tree)
  for(const {a,b,z,n} of rows){
    const x=(a+b)/2,w=b-a
    for(const s of [-1,1])box(jade,x,n*4-.29,z+s*8.04,w,.58,.17)
    for(let i=1;i<n;i++)out(stone,x,i*4-.18,z,w,.36,16)
    roof(x,z,n*4,w,16)
    shadow(x,.049,z,w*1.4,26)
  }
  // The white lift overrun is visible just above the western gallery roof.
  out(0xd8e0da,1033,valleyRoofHeight+2.37,581,8.36,4.68,5.51)
  out(0xf0e8d9,1033,valleyRoofHeight+4.76,581,8.77,.23,5.89)
  for(let i=0;i<6;i++){
    box(0x667775,1035,valleyRoofHeight+3.5-i*.17,583.79,2.43,.11,.13)
    box(0x657069,1028.79,valleyRoofHeight+2.46-i*.16,581,.1,.086,2.85)
  }
  box(0xd4b75f,1028.71,valleyRoofHeight+.57,581,.19,.72,5.61)
  for(const {z,n,a} of rows)for(const x of (a===1025?[1064,1098]:[1158,1216])){
    const h=n*storey
    box(0xa89f91,x,h+.39,z-4,1.31,.72,1.08)
    box(cream,x,h+.86,z-4,1.46,.19,1.19)
    box(0x525f5f,x,h+.57,z-3.435,1.01,.25,.07)
  }

  // Elevated north–south walks link the bars. There is no ground wall
  // across the gardens, including the east–west walk on the z=568 line.
  function gallery(link){
    const {x,lo:start,hi:end,n,stop}=link
    const courtyard=thirdLinks.includes(link)
    const lowBridge=n<valleyFloors
    const z=(start+end)/2,d=end-start,h=storey*n
    const bays=Math.ceil(d/10)+1,depth=d/bays
    const metal=lowBridge?0x8e8967:rail
    const offset=lowBridge?2.28:1.87,size=lowBridge ? .58 : .43
    if(stop)post(x+1.87,stop+(stop===start ? .3 : -.3),h,.43)
    for(let j=1;j<bays;j++){
      const v=start+j*depth
      if(Math.abs(v-568)<3)continue
      for(const s of [-1,1])post(x+s*offset,v,h,size)
    }
    for(let i=1;i<n;i++){
      const y=i*storey
      out(stone,x,y-.19,z,4.4,.38,d)
      if(stop)box(jade,x,y-.17,stop,4.4,.39,.15)
      for(const s of [-1,1]){
        if(courtyard&&i===1&&link!==(s<0?thirdLinks[0]:thirdLinks.at(-1)))continue
        if(lowBridge){
          box(0xabb074,x+s*2.19,y-.32,z,.46,.56,d)
          box(cream,x+s*2.19,y-.035,z,.52,.09,d)
          box(0xe1d8af,x+s*2.11,y+1.08,z,.1,.08,d)
        }else if(!courtyard||i===1)box(jade,x+s*2.11,y-.17,z,.19,.39,d)
        for(const dy of [.26,.51,.76,1.01])box(metal,x+s*2.11,y+dy,z,.073,.073,d)
        for(let z0=start;z0<end;z0+=2.7)box(metal,x+s*2.11,y+.52,z0,.07,1.04,.07)
      }
    }
    // The west roofs belong to the two street façades.
    if(lowBridge){
      roof(x,z,h,4.8,d)
      const landing=start+depth/2
      for(const side of [-1,1]){
        box(0xd9be60,x+side*2.32,h-.28,z,.2,.48,d)
        post(x+side*offset,start+.31,valleyRoofHeight,size)
        out(cream,x+side*offset,(h+valleyRoofHeight)/2,start+depth,size,valleyRoofHeight-h,size)
      }
      roof(x,landing,valleyRoofHeight,5.2,depth+.6)
      roofHood(k,x,valleyRoofHeight,landing,5.2,depth+.6)
    }else if(x!==lanes[0])roof(x,z,h,4.4,d)
  }
  galleries.forEach(gallery)
  // Low, open caps above the east stair landings and the three north
  // gallery ends sit just above the common roof, as on the west frontage.
  for(const {building,x,z,s} of stairs){
    if((building===3||building===4)&&s>0)roofHood(k,x,valleyRoofHeight+.24,z+9.72,10,4.55)
  }
  for(const x of lanes)if(x>axis)roofHood(k,x,valleyRoofHeight,486.5,4.35,6.9)
  const onIsland=valleyEntrance(k)
  // Only the north entrance has a louvred screen.
  for(const z of [475,521]){
    const y=valleyRoofHeight
    if(z===475){
      const s=-1
      for(const side of [-1,1])out(stone,axis,y-.15,z+side*6.9,30,.3,2.2)
      for(const dx of [-14,-5,5,14]){
        out(stone,axis+dx,y-.15,z,Math.abs(dx)===5?4:2,.3,11.6)
        for(const side of [-1,1])post(axis+dx,z+side*6.18,y,.8)
      }
      for(let level=8;level<y;level+=storey)out(stone,axis,level-.23,z,30,.46,11.05)
      for(const side of [-1,1]){
        const v=z+side*5.66
        box(0x394757,axis,(y+8)/2,v,30,y-8,.26)
        for(let i=8;i<y;i+=.37)box(0x566575,axis,i,v+side*.17,30,.098,.11)
      }
      const face=z+s*7
      box(0x335454,axis,7.65,face,30,1.23,1.57)
      sign(axis,7.66,face+s*.812,7.8,1.28,s>0?0:Math.PI,'工 大 创 谷','','#335454','#fff1ca')
      for(const dx of [-5,5]){
        const x=axis+dx,v=z+s*6.66
        box(steel,x,2.14,z+s*6.6,.58,2.32,.083)
        plaques.quad([[x-s*.29,.98,v],[x+s*.29,.98,v],[x+s*.29,3.3,v],[x-s*.29,3.3,v]],1,1)
      }
      for(const offset of [-4,0,4]){
        box(0xc3b8a7,axis,7.44,z+offset,29.97,.29,.39)
        for(const dx of [-10,-2.5,2.5,10]){
          box(steel,axis+dx,7.22,z+offset,1.36,.18,.35)
          box(0xfff8d8,axis+dx,7.11,z+offset,1.23,.06,.27)
        }
      }
    }else if(z===521){
      // Elevated cross bridges leave the centre of the spine uncovered.
      for(const x of [1117,1137])post(x,z,y,.71)
      for(let i=2;i<valleyFloors;i++){
        const half=i===2?5.5:2.8
        out(stone,axis,i*4-.2,z,30,.4,half*2)
        for(const side of [-1,1]){
          for(const h of [.28,.52,.76,1.02])box(rail,axis,i*4+h,z+side*(half-.08),30,.067,.067)
          for(let u=1112;u<=1142;u+=2.5)box(rail,u,i*4+.53,z+side*(half-.08),.067,1.06,.067)
          if(i===2)out(cream,axis,11.72,z+side*4.15,30,.27,2.7)
        }
      }
      valleyStudy(k)
      roof(axis,z,y,30,5.6)
    }
  }

  // A pair of shallow translucent barrel roofs covers the central court.
  const start=530.5,length=603-start,mid=start+length/2
  const canopy=new T.CylinderGeometry(2.64,2.64,length,14,1,true,-Math.PI/2,Math.PI)
  canopy.rotateX(-Math.PI/2)
  const skin=new T.MeshLambertMaterial({color:0xe1f3fc,transparent:true,opacity:.73,side:T.DoubleSide,depthWrite:false})
  for(const dx of [-4.4,4.4]){
    const x=axis+dx,mesh=new T.Mesh(canopy,skin)
    mesh.name='工大创谷 · 双拱雨棚'
    mesh.position.set(x,6.22,mid);mesh.scale.y=.46;k.group.add(mesh)
    for(const side of [-1,1])box(steel,x+side*2.64,6.21,mid,.138,.26,length)
    for(let j=0;j<=12;j++){
      const z=start+j*length/12
      if(j%2===0)post(x+Math.sign(dx)*2.55,z,6.28,.26)
      box(steel,x,6.16,z,5.48,.128,.116)
      for(let i=0;i<8;i++){
        const point=t=>[x+2.64*Math.cos(t*Math.PI/8),6.22+1.21*Math.sin(t*Math.PI/8),z]
        k.line(0xa7b7b6,point(i),point(i+1),.059)
      }
    }
  }
  for(const [l,r] of [[1025,1120],[1134,1231]]){
    // The second-floor galleries already shelter the path. Interrupt the
    // canopy here to leave full standing height on each crossing above.
    let start=l
    for(const end of [...lanes.filter(x=>x>l&&x<r).map(x=>x-2.2),r]){
      if(end>start){
        const x=(start+end)/2,w=end-start
        out(stone,x,6,568,w,.4,5)
        for(const s of [-1,1])box(jade,x,5.93,568+s*2.485,w,.46,.088)
      }
      start=end+4.4
    }
    for(const s of [-1,1]){
      for(let u=l+4;u<r;u+=9)if(!lanes.some(x=>Math.abs(x-u)<2.45))post(u,568+s*2.24,5.9,.42)
    }
  }
  for(const z of [592,559]){
    box(steel,axis,6.15,z,3.65,.15,.16)
    for(const s of [-1,1])box(steel,axis+s*1.46,5.86,z,.042,.62,.046)
    box(0x2f5756,axis,5.24,z,3.9,.79,.11)
    sign(axis,5.24,z+.07,3.9,.79,0,'东区生活区　↑','','#2f5756')
    sign(axis,5.24,z-.07,3.9,.79,Math.PI,'图书馆　↑','','#2f5756')
  }

  function tree(x,z,h,y=.08){
    courtyardTrees.push({x,z,h,y})
    shadow(x,y+.02,z,h*1.4,h*1.1)
  }
  valleyGardens(k,tree)
  valleyWest(k,roof,tree,valleyRoofHeight)
  // Continue the street trees between the teaching galleries and the road.
  // Keep the bridge span and the north gate on the central axis clear.
  for(const [x,h] of [[1089,8.7],[1105,7.6],[1117,8.8],[1136,8.2]]){
    tree(x,459.6,h)
    solid(x,459.6,.41,.41)
  }
  for(const [x,z,h] of [[1033.7,637.8,5.7],[1036.45,638.1,6.6],[1039.4,637.72,5.4]]){
    tree(x,z,h,.04)
    solid(x,z,.45,.45)
  }
  // Frame the south light well while keeping the centre lane clear.
  for(const z of [603,613]){
    box(0xdde5df,axis,6.44,z,18,.33,2.4)
    for(const s of [-1,1])box(steel,axis,6.26,z+s*1.17,18,.16,.08)
  }
  for(const s of [-1,1]){
    box(0xdde5df,axis+s*7.8,6.44,608,2.4,.33,7.6)
    for(const z of [603,613])post(axis+s*8.6,z,6.3,.24)
    const x=axis+s*4.4
    box(0xc1b396,x,.28,608,4,.48,6.8)
    box(0x588247,x,.54,608,3.6,.08,6.4)
    solid(x,608,4,6.8)
    for(let i=-1;i<=1;i++)ell(0x719948,x,.91,608+i*2,2.9,1.35,2.3)
  }
  // Parking rows run in both directions around the galleries.
  const bikes=[]
  for(const [startX,startZ,count,offset,horizontal] of [
    [1023.55,599.9,12,3],[1023.55,611.65,12,0],
    [1025.99,618.3,4,0],[1034.9,634.62,3,2,true],
    [axis-11,626.4,5,4],[axis+11,626.4,5,1],
    [1182.92,591.8,6,2],[1182.92,598.8,4,3],[1182.92,605.3,7,0],
    [1156,484.9,11,0,true],[1166,484.9,9,3,true],[1174.6,484.9,9,1,true]
  ]){
    const span=(count-1)*.4
    if(horizontal)k.parkedSolid('bike',startX+span,startZ,count*.8+.26,1.93)
    else k.parkedSolid('bike',startX,startZ+span,1.93,count*.8+.26)
    for(let i=0;i<count;i++){
      const x=startX+(horizontal?i*.8:0),z=startZ+(horizontal?0:i*.8)
      // Angle the west racks towards the avenue and sit the tyres on the paving.
      const yaw=horizontal?-Math.PI:-Math.PI/2-(x<1025?.48:0)
      bikes.push({x,z,y:x<1025?.075:.043,yaw,blue:(i+offset)%3===1})
    }
  }
  const rack=new T.Group()
  rack.name='工大创谷 · 单车停放点'
  k.group.add(rack)
  renderParkedBikes(rack,bikes,{relocated:false})
  k.person(1123,.04,625,1.04,0x78a7c9)
  k.person(1124.2,.04,625.66,-2.1,0xe5bd72)
  k.person(1130.4,.04,578,2.86,0xb55348)
  roofs.finish();plaques.finish();k.finish()
  return {courtyardTrees,...walk,prepare:rooms.prepare,seat:p=>rooms.seat(p)??studySeat(p),
    blocked:(x,z,r=.25)=>(x>=1017-r&&x<=1232+r&&z>=459-r&&z<=641+r||nearCrossingBridge(x,z,r)||nearValleyBridge(x,z,r+.1)||nearBlossomDeck(x,z,r))&&(onIsland(x,z,r)||k.blocked(x,z,r))}
}
