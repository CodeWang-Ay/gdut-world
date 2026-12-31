import {test} from 'node:test'
import assert from 'node:assert/strict'
import {campusRadar} from '../src/campusUI.js'
import {drawEast} from '../src/eastRadar.js'
import {buildingRoomAt,STOREY} from '../src/eastPaths.js'
import {DEPTH} from '../src/galleries.js'
import {allWestRows,westRows,westLinks,westCourtLinks} from '../src/westDormPlan.js'

// Capture both plan metres and screen positions before drawing the heading.
function canvas(){
  const rects=[],labels=[],stack=[]
  let x=0,z=0,sx=1,sz=1
  const ctx=new Proxy({
    save(){stack.push([x,z,sx,sz])},
    restore(){[x,z,sx,sz]=stack.pop()},
    scale(a,b){sx*=a;sz*=b},
    translate(a,b){x+=a*sx;z+=b*sz},
    fillText(label){labels.push(label)},
    fillRect(a,b,w,d){
      rects.push({a,b,w,d,px:x+(a+w/2)*sx,pz:z+(b+d/2)*sz})
    }
  },{get:(o,k)=>o[k]??(()=>{})})
  const has=(a,b,w,d)=>rects.some(r=>Math.hypot(r.a-a,r.b-b,r.w-w,r.d-d)<.001)
  return {ctx,rects,labels,has,getContext:()=>ctx}
}
function indoor(b,x,z,ground){
  const map=canvas()
  drawEast(map.ctx,b.local({x,z,ground,yaw:0}))
  return map
}

test('West 10–12 show the three stair pairs, open ground floor and upper wells',()=>{
  for(const b of westRows){
    const ground=indoor(b,b.x,b.z,0),upper=indoor(b,b.x,b.z,STOREY)
    assert(ground.labels.includes(b.name==='西十'?'出口 ↑':'出口 ↓'))
    for(const [a,c] of b.wells){
      assert(upper.has(a,DEPTH/2-2.8,c-a,5.6))
      assert(!ground.has(a,DEPTH/2-2.8,c-a,5.6))
    }
    for(const map of [ground,upper])for(const a of b.stairs){
      assert(map.labels.includes(a.name))
      for(const z of [a.down,a.up])
        assert(map.has(Math.min(a.turn,a.flight),z-2.65/2,Math.abs(a.flight-a.turn),2.65))
    }
    for(const sign of [-1,1]){
      const p={x:b.X(sign*4.7*b.limit),z:b.Z(sign<0?4:DEPTH-4),ground:STOREY}
      const suite=indoor(b,p.x,p.z,p.ground)
      assert(suite.labels.includes('独卫'))
      assert(suite.labels.includes(String(buildingRoomAt(b.local(p)).number)))
    }
  }
})

test('西区宿舍外挑平台按实际边界显示在校园总图和天桥层，其他楼层保留原轮廓',()=>{
  const atlas=canvas(),campus={places:[],footprints:[],rides:{},library:{under:()=>false}}
  campusRadar(atlas,{campus})({x:370,z:226,ground:0,yaw:0})
  for(const b of allWestRows){
    assert.equal(b.terraces.length,2)
    for(const {left,right,north,south} of b.terraces){
      assert(atlas.has(left,north,right-left,south-north),b.name)
      const x=(left+right)/2,z=(north+south)/2
      const w=(right-left)/b.sx,d=(south-north)/b.sz
      const terrace=r=>Math.abs(r.w-w)<.01&&Math.abs(r.d-d)<.01
      const deck=indoor(b,x,z,b.deck)
      assert(deck.rects.some(r=>terrace(r)&&Math.hypot(r.px-160,r.pz-160)<.01),b.name)
      for(const level of [0,3*STOREY]){
        const floor=indoor(b,x,z,level)
        assert(floor.has(-b.edge,0,2*b.edge,DEPTH))
        assert(!floor.rects.some(terrace),b.name)
      }
    }
  }
})

test('both east terrace spans align on the atlas and stay fixed across the second-floor handoff',()=>{
  const atlas=canvas()
  const campus={places:[],footprints:[],rides:{},library:{under:()=>false}}
  campusRadar(atlas,{campus})({x:westRows[1].x,z:westRows[1].z,ground:0,yaw:0})
  for(const {left,right,north,south,northern,southern} of westLinks){
    assert(atlas.has(left,north,right-left,south-north))
    const x=(left+right)/2,z=(north+south)/2
    const centers=[northern,southern].map(b=>{
      const width=(right-left)/b.sx,length=(south-north)/b.sz
      const onDeck=r=>Math.abs(r.w-width)<.01&&Math.abs(r.d-length)<.5
      for(const level of [0,2*STOREY])
        assert(!indoor(b,x,b.z,level).rects.some(onDeck))
      const map=indoor(b,x,z,STOREY)
      assert(map.labels.includes(northern.name)&&map.labels.includes(southern.name))
      const deck=map.rects.find(r=>onDeck(r)&&Math.abs(r.pz-160)<.01)
      assert(deck)
      return deck.px
    })
    assert(Math.abs(centers[0]-centers[1])<.01)
  }
})


test('西区三座横桥和十四座纵桥在 3F 地图与校园总图上对齐',()=>{
  const atlas=canvas(),campus={places:[],footprints:[],rides:{},library:{under:()=>false}}
  campusRadar(atlas,{campus})({x:370,z:226,ground:0,yaw:0})
  for(const {left,right,north,south,west,east,northern,southern,entryRight} of westCourtLinks){
    assert(atlas.has(left,north,right-left,south-north))
    const x=(left+right)/2,z=(north+south)/2
    for(const b of [west??northern,east??southern]){
      const width=(right-left)/b.sx+(west?.4:0),length=(south-north)/b.sz+(west?0:.4)
      const onDeck=r=>Math.abs(r.w-width)<.01&&Math.abs(r.d-length)<.01
      for(const level of [0,STOREY,3*STOREY])
        assert(!indoor(b,x,b.z,level).rects.some(onDeck))
      const map=indoor(b,x,z,2*STOREY)
      assert(map.rects.some(r=>onDeck(r)&&Math.hypot(r.px-160,r.pz-160)<.01))
      if(entryRight<right)assert(map.has((entryRight-b.x)/b.sx,(north-b.n)/b.sz-.2,(right-entryRight)/b.sx,.4))
      for(const end of [west??northern,east??southern])assert(map.labels.some(v=>v.includes(end.name)))
    }
  }
})
