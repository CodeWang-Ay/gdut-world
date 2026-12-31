import test from 'node:test'
import assert from 'node:assert/strict'
import {westSites,westBlocks,westDormNodes,westPlaza,westSiteAt} from '../src/westDirectory.js'
import {blocks,inside,junctions as j,nearestLane,ponds,routeTo,segments} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'
import {districtAt} from '../src/campusUI.js'

test('west residence numbers follow the four columns and the two wings next to 四饭',()=>{
  const names=(sites,axis)=>sites.sort((a,b)=>a[axis]-b[axis]).map(s=>s.label)
  const dorms=westSites.filter(s=>s.block[4]==='dorm')
  assert.equal(dorms.length,18)
  const col=(l,r)=>names(dorms.filter(s=>s.x>l&&s.x<r&&(s.x>j.w1[0]||s.z<j.w1[1])),'z')
  assert.deepEqual(col(0,j.west15[0]),['西十六','西十五','西十四','西十三'])
  assert.deepEqual(col(j.west15[0],j.courtNW[0]),['西十二','西十一','西十'])
  assert.deepEqual(col(j.w1[0],j.west1[0]),['西九','西八','西七','西六','西五'])
  assert.deepEqual(col(j.west1[0],500),['西四','西三','西二','西一'])
  assert.deepEqual(names(westSites.filter(s=>s.z>j.w1[1]&&s.z<=j.thirdSide[1]),'x'),
    ['四饭','西十八','西十七','西六','三饭'])
})

test('every west pin faces its own building from a clear walk connected to the road',()=>{
  for(const site of westSites){
    const {block,spot:{x,z,yaw},label,walk:[door,street]}=site
    assert(blocks.includes(block),label)
    assert.equal(westSiteAt(x,z),site,label)
    assert.equal(districtAt(x,z),'west',label)
    assert((z-site.z)*Math.cos(yaw)>0,label)
    const lane=nearestLane(x,z)
    assert(lane.d>lane.s.width/2+.5,label)
    assert(nearestLane(...street).d<1e-6,label)
    const step=Math.sign(door[1]-street[1])
    for(let v=street[1];Math.abs(v-door[1])>.6;v+=step*.25)assert(outdoor(x,v,.45),label)
  }
})

test('west cross streets skirt the central square and return around 三饭',()=>{
  const [x,z,w]=westPlaza
  assert(nearestLane(x,z).d>w/2)
  assert(outdoor(x,z)&&!outdoor(x,z,1.08,'car'))
  const cross=routeTo(...j.courtW,'courtE')
  assert(cross.includes(j.courtNW)&&cross.includes(j.courtNE)||cross.includes(j.courtSW)&&cross.includes(j.w1))
  for(const route of [
    'canalNorth west15 courtNW courtNE west3 third3',
    'canalMid west14 courtW','courtE west2 third2',
    'w0 westWestGate canalSouth fourthNorth west13 courtSW w1 west1 third1 westEastGate w2',
    'westTop west4 west3 west2 west1 west6 west5',
    'w1 sixthWest fifthWest annexSide','sixthWest west6','fifthWest west5'
  ]){
    const keys=route.split(' ')
    for(let i=1;i<keys.length;i++){
      const a=keys[i-1],b=keys[i]
      assert(segments.some(s=>s.a===a&&s.b===b||s.b===a&&s.a===b),a+' to '+b)
    }
  }
  assert(routeTo(...j.thirdSouth,'third1').includes(j.thirdSide))
  assert(routeTo(...j.thirdSouth,'fifthWest').includes(j.west5))
  assert(routeTo(...j.fourthEnd,'w1').includes(j.fourthNorth))
  assert(routeTo(...j.annexEnd,'w1').includes(j.annexSide))
})

test('west buildings and street verges stay clear of the canal except for the entry crossing',()=>{
  const wet=(x,z)=>inside(x,z,ponds[1])
  for(const [x,z,w,d,,label] of westBlocks)for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2]){
    const {d:distance,s}=nearestLane(x+dx,z+dz)
    assert(distance>s.width/2+s.verge,label)
    assert(!wet(x+dx,z+dz),label)
  }
  for(const {a,b,x,z,u,v,length,width,verge} of segments){
    if(!westDormNodes[a]&&!['canalRoad','westSide','westGate'].includes(a))continue
    if(a==='w0'&&b==='westWestGate')continue
    const dx=(u-x)/length,dz=(v-z)/length
    for(let t=0;t<=length;t+=.5)for(const side of [-1,1]){
      const offset=side*(width/2+verge)
      assert(!wet(x+t*dx-offset*dz,z+t*dz+offset*dx),a+' to '+b)
    }
  }
})

test('西十七、十八两端留天井，南侧退进，中央连通',()=>{
  for(const x of [123,217]){
    assert(outdoor(x,280))
    assert(!outdoor(x,271))
    assert(!outdoor(x,289))
  }
  for(const x of [150,190]){
    assert(outdoor(x,289))
    assert(!outdoor(x,282))
  }
  assert(!outdoor(170,278))
})
