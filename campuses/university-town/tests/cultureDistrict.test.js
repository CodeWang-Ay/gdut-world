import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildCultureDistrict,routeHeight} from '../src/cultureDistrict.js'
import {above,cultureOrbit} from '../src/campusUI.js'
import {outdoor} from '../src/campus.js'
import {sportBounds} from '../src/sportsPlan.js'

const scene=new Group()
const district=buildCultureDistrict(scene)

test('文化活动中心北侧停车位和车道只铺一层路面',()=>{
  scene.updateMatrixWorld(true)
  const surfaces=['迎宾草坪','停车区'].map(name=>scene.getObjectByName(name))
  for(const x of [950,957,964,968]){
    const ray=new Raycaster(new Vector3(x,1,472),new Vector3(0,-1,0),0,1)
    assert.deepEqual(ray.intersectObjects(surfaces).map(h=>h.object.name),[x<967?'停车区':'迎宾草坪'])
  }
})
function follow(points,ground=0,arrows=false){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i]
    const count=Math.ceil(Math.hypot(u-x,v-z)/.16)
    for(let j=0;j<=count;j++){
      const a=x+(u-x)*j/count,b=z+(v-z)*j/count
      const y=district.height(a,b,ground)
      assert(outdoor(a,b)&&y!==null,'blocked at '+[a,b])
      assert(Math.abs(y-ground)<.2,'step at '+[a,b])
      if(arrows)assert(Math.abs(y-routeHeight(a,b))<.1,'arrows at '+[a,b])
      ground=y
    }
  }
  return ground
}

test('both garden paths climb from the avenue to the cultural centre doors',()=>{
  for(const [z,x] of [[516,906],[546,910]]){
    const path=[[1000,532],[1000,z],[x,z]]
    assert.equal(follow(path,0,true),3.92)
    assert.equal(follow(path.reverse(),3.92),0)
    assert.equal(district.height(x-1.3,z,3.92),null)
  }
  assert.equal(district.height(880,531,0),null)
  assert.equal(district.height(988.4,539,0),null)
  for(let z=501;z<=611;z++)assert.notEqual(district.height(985,z,0,.45),null)
})
test('the theatre fan projects beyond both flanks and its upper landing is continuous',()=>{
  assert(routeHeight(921,548)>2.75)
  for(const z of [540,558])assert.equal(routeHeight(921,z),2.4)
  for(const z of [540,548,559]){
    const path=[[925,z],[912,z]]
    assert.equal(follow(path,2.4,true),3.92)
    assert.equal(follow(path.reverse(),3.92,true),2.4)
  }
})
test('the curved return joins the north path to the smaller lobby in both directions',()=>{
  const r=7.75
  const turn=Array.from({length:41},(_,i)=>{
    const a=(40-i)*Math.PI/80
    return [889+r*Math.cos(a),495-r*Math.sin(a)]
  })
  const path=[...turn,[899.75,497],[902.7,499],[905,502],[907,506],[907,516]]
  const start=routeHeight(...path[0])
  assert.equal(follow(path,start,true),3.92)
  assert.equal(follow(path.reverse(),3.92,true),start)
  for(const radius of [6,9.49]){
    const x=889+radius/Math.SQRT2,z=495-radius/Math.SQRT2
    assert.equal(district.height(x,z,routeHeight(x,z)),null)
  }
})
test('the two grass banks have raised lettering facing the plaza, clear of the stair paths',()=>{
  for(const [name,low,high] of [['以美育人',525,535],['以文化人',506,515]]){
    const letters=scene.getObjectByName('文化活动中心 · '+name)
    const {x,z}=letters.position
    assert(z>low&&z<high&&Math.sin(letters.rotation.y)>.9)
    letters.geometry.computeBoundingBox()
    const {min,max}=letters.geometry.boundingBox
    assert(max.z-min.z>.1&&max.y-min.y>1.6)
    assert.equal(district.height(x,z,routeHeight(x,z)),null)
  }
})
test('the roof glazing turns behind the stage and slopes down from a single high edge',()=>{
  const glass=scene.getObjectByName('文化活动中心 · 折角采光窗')
  const p=glass.geometry.getAttribute('position')
  const front=new Map(),rear=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    if(x>909)front.set(z,Math.max(front.get(z)??0,y))
    if(x<853)rear.push(z)
  }
  const heights=[...front.keys()].sort((a,b)=>a-b).map(z=>front.get(z))
  assert(heights.length>=6)
  assert(heights.every((h,i)=>!i||h<heights[i-1]))
  assert(heights[0]-heights.at(-1)>3)
  assert(Math.max(...rear)-Math.min(...rear)>45)
})
test('the cultural centre parking turn and paths stay clear of cars and the planted seating island',()=>{
  follow([[956,553],[956,576],[961,584],[961,603]])
  follow([[897,576],[916,579],[932,582],[1000,582]])
  follow([[973,546],[973,577],[979,583],[979,600]])
  for(const [x,z] of [[950.3,555.4],[953.9,591.4],[968.1,596.8],[979,555.8],[979,562]]){
    assert.equal(district.height(x,z,0),null,'missing obstacle at '+[x,z])
  }
})
test('both rostrum flights reach the upper concourse',()=>{
  for(const z of [522,542]){
    const path=[[796,532],[780,532],[705.8,532],[705.8,z],[691.55,z],[691.55,532]]
    assert.equal(follow(path,0,true),7.2)
    assert.equal(follow(path.reverse(),7.2),0)
  }
  assert.equal(district.height(700,532,4.1),null)
  assert.equal(district.height(687,532,7.2),null)
})
test('G–D aisle ends at the rail and the track apron stays level below it',()=>{
  for(const x of [705,707,710])assert.equal(follow([[x,565],[x,571]],.057,true),.057)
  assert.equal(district.height(704.55,568,2.88),null)
  assert.equal(district.height(705.6,568,2.88),null)
})
test('all eight north track lanes clear the equipment and stay in front of the south gallery',()=>{
  for(let i=0;i<8;i++){
    const radius=24.4+(i+.5)*1.08
    const loop=[]
    for(const side of [1,-1])for(let j=0;j<=64;j++){
      const a=j*Math.PI/64
      loop.push([748+side*radius*Math.cos(a),528+side*(39.4+radius*Math.sin(a))])
    }
    loop.push(loop[0])
    assert(loop.every(([,z])=>z<601&&z>453))
    assert.equal(follow(loop,.057),.057)
  }
  assert.equal(district.height(748,571.7,.057),null)
  assert.equal(follow([[748,468],[748,568]],.057),.057)
})
test('北田径场东侧双直道居中，铺面和步行高度延伸到新围墙',()=>{
  const floor=scene.getObjectByName('北田径场 · 八道跑道与田赛区')
  const pit=scene.getObjectByName('北田径场 · 东侧跳远沙坑')
  const east=sportBounds.north[1],axis=pit.getWorldPosition(new Vector3()).x
  const middle=floor.getWorldPosition(new Vector3()).x,half=floor.geometry.parameters.width/2
  assert.equal(middle-half,704.5)
  assert.equal(middle+half,east)
  const inside=axis-1.13-(748+24.4+8*1.08+.32),outside=east-.22-(axis+1.13)
  assert(inside>3.3&&outside>3.3&&Math.abs(inside-outside)<.1)
  for(const x of [783,axis-.54,axis+.54,789,east-.6])
    assert.equal(follow([[x,486],[x,571]],.057,true),.057)
})
test('north runners move on the rubber surface and pause outside the district',()=>{
  const mesh=scene.getObjectByName('北田径场 · 跑步的同学')
  const x=mesh.instanceMatrix.array[12],z=mesh.instanceMatrix.array[14]
  assert.equal(district.update({x:748,z:528},.2),true)
  assert.equal(mesh.instanceMatrix.array[12],x)
  assert(mesh.instanceMatrix.array[14]>z)
  assert.equal(district.update({x:930,z:880},.2),false)
})
test('west stage seating rises away from the stage and the bank returns to ground level',()=>{
  const path=[[838,531],[816,531]]
  const peak=follow(path)
  assert(peak>1.9)
  assert.equal(follow([[816,531],[806,531]],peak),0)
})
test('the local aerial views look west from the east side of the two venues',()=>{
  for(const track of [true,false])for(const aspect of [.54,1.8]){
    const o=cultureOrbit(track),camera=above(o,aspect)
    assert.equal(camera.northTrack,track)
    assert(camera.aerial&&camera.local&&camera.culture)
    assert(camera.x>o.x&&camera.z>o.z&&camera.y>40)
    assert(camera.fov<94)
  }
})

test('mirrored rostrum stairs have level landings and guarded sides',()=>{
  for(const side of [-1,1]){
    const z=532+side*5.75
    const mid=follow([[711,532],[705.8,532],[705.8,z]],.057,true)
    assert.equal(district.height(705.8,z-.5,mid),mid)
    assert.equal(district.height(705.8,z+.5,mid),mid)
    for(const x of [704.8,706.8])assert.equal(district.height(x,z,mid),null)
    assert.equal(district.height(706.8,532+side*10,2.88),null)
    assert.equal(district.height(705.8,532+side*11.1,2.88),null)
    assert.equal(district.height(704.6,532+side*10,2.88),2.88)
  }
  assert.equal(follow([[708,517],[708,547]],.057,true),.057)
})

test('both outer aisles end at guards above a level, open arcade',()=>{
  for(const z of [496,568]){
    assert.equal(follow([[711,z],[704.8,z]],.057,true),.057)
    assert.equal(follow([[704.8,z],[701,z]],.057),.057)
    const aisle=[[691.55,z],[703.5,z]]
    assert.equal(follow(aisle,7.2,true),2.88)
    assert.equal(follow(aisle.reverse(),2.88,true),7.2)
    assert.equal(district.height(704.5,z,2.88),null)
    assert.equal(district.height(705.8,z,2.4),null)
  }
  assert.equal(follow([[704.8,496],[701,496],[701,558],[701,559.45],[684,559.45]],.057),0)
  assert.equal(district.height(704.02,498.45,.057),null)
  assert.equal(district.height(699.4,498.45,.057),null)
  assert.equal(district.height(697,496,.057),null)
})

test('the two press booths flank an open bay and leave both gym links clear',()=>{
  const stand=scene.getObjectByName('田径场 · 西看台')
  stand.updateMatrixWorld(true)
  function across(z,y){
    const ray=new Raycaster(new Vector3(691.55,y,z),new Vector3(-1,0,0),0,6)
    return ray.intersectObject(stand).length>0
  }
  for(const side of [-1,1]){
    assert(across(532+side*6,10.2))
    assert(!across(532+side,10.2))
    assert(across(532+side*14,8.3))
    for(const dz of [-2,0,2])assert(!across(532+side*20+dz,8.5))
  }
  assert.equal(follow([[691.55,496],[691.55,568]],7.2,true),7.2)
})

test('only the south end of the upper concourse opens onto the bridge',()=>{
  const path=[[691.55,532],[691.55,593]]
  assert.equal(follow(path,7.2,true),7.2)
  assert.equal(follow(path.reverse(),7.2,true),7.2)
  assert.equal(district.height(691.55,471,7.2),null)
  assert.equal(district.height(690.56,593,7.2),null)
  assert.equal(district.height(692.96,593,7.2),null)
  assert.equal(district.height(703.5,593,2.88),null)
})

test('the narrow half steps alongside the painted crest are walkable',()=>{
  for(const z of [532-4.86,532+4.86]){
    const path=[[703.7,z],[691.55,z]]
    assert.equal(follow(path,2.88,true),7.2)
    assert.equal(follow(path.reverse(),7.2),2.88)
  }
})

test('the GDUT crest spans twelve vertical risers and flat treads with continuous UVs',()=>{
  const crest=scene.getObjectByName('北田径场 · 广工校徽')
  const {position,uv}=crest.geometry.attributes
  let height=0,depth=0,risers=0
  for(let i=0;i<position.count;i+=2){
    assert(position.getZ(i)>position.getZ(i+1)&&uv.getX(i)<uv.getX(i+1))
    assert.equal(uv.getY(i),uv.getY(i+1))
    if(!i)continue
    const dx=position.getX(i-2)-position.getX(i),dy=position.getY(i)-position.getY(i-2)
    assert(dx>=0&&dy>=0&&dx*dy===0)
    assert(uv.getY(i)>uv.getY(i-2))
    if(dy>.3)risers++
    height+=dy;depth+=dx
  }
  assert.equal(risers,12)
  assert(Math.abs(height-4.32)<.001&&Math.abs(depth-9.6)<.001)
})
