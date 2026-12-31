import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {galleryAxis as axis,galleryEast as door} from '../src/teachingShift.js'
import {courtLaneX} from '../src/teachingRoads.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {buildEastArcade} from '../src/eastArcade.js'
import {buildLibraryGrounds} from '../src/libraryGrounds.js'
import {bridgeY,bridgeStairs,deckHeight,bridgeLocation,engineeringHeight,onEngineeringBridge,bridgeExit,galleryStairs,hallStops,plazaLink} from '../src/engineeringBridge.js'
import {arcadeTrees,roundBeds,teachingPalms} from '../src/teachingArcade.js'

const scene=new Group()
const sites=[buildEngineeringQuad(scene),buildEastArcade(scene),buildLibraryGrounds(scene)]
scene.updateMatrixWorld(true)
const slab=scene.getObjectByName('工学馆天桥 · 连续桥板')
const entry=galleryStairs[0],fourth=hallStops[0]
const [eastStair]=bridgeStairs
const tiles=slab.parent.children.filter(mesh=>mesh.name.split(' · ').includes('地砖'))
const down=(x,z)=>new Raycaster(new Vector3(x,9.5,z),new Vector3(0,-1,0),0,9.5-bridgeY+.1)
function walk(path,h=0){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v,target]=path[i],start=h
    const n=Math.ceil(Math.hypot(x-u,z-v)/.14)
    for(let j=1;j<=n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n
      const school=sites[1].twins.height(a,b,h)
      let y=school===undefined?engineeringHeight(a,b,h):school
      if(y===undefined){
        assert(!sites.some(site=>site.blocked(a,b,.235)),'ground obstruction '+[a,b])
        y=0
      }
      assert(Number.isFinite(y)&&Math.abs(y-h)<.16,'step '+[a,b,h,y])
      if(target!==undefined)assert(Math.abs(y-(start+(target-start)*j/n))<.01,'guide height '+[a,b,y,target])
      if(y>0&&school===undefined)assert(onEngineeringBridge(a,b,y),'off deck '+[a,b,y])
      h=y
    }
  }
  return h
}

test('the west stair, both galleries and both teaching hall crossings reach the engineering skywalk',()=>{
  const path=[[1258,689],[1258,666],[1258,602],[1235,602],[axis,602],[axis,498],
    [1299,498],[1258,498],[1258,440],[1258,666],[1325.5,666],
    [1325.5,entry.turnZ],[fourth.x,entry.turnZ],[fourth.x,fourth.z],[1335.5,fourth.z]]
  assert.equal(walk(path),bridgeY)
  assert.equal(walk(path.reverse(),bridgeY),0)
  assert.match(bridgeLocation(1275,597,8),/大教室/)
  assert.equal(walk([[1325.5,696],[1325.5,666],[1258,666],[1258,688]],bridgeY),0)
})

test('科技楼东翼门前沿教二、教一的西侧连廊向南直达工四，无横栏、错位或断板',()=>{
  assert.equal(axis,1325.25)
  assert.deepEqual([plazaLink.west,plazaLink.x,plazaLink.east],[1323,axis,door])
  for(const dx of [-1,0,1]){
    const path=[436,498,602,608,662,670,entry.north-1].map(z=>[axis+dx,z,deckHeight(z)])
    // The eastern lane turns 10 cm inwards beside the round pier at 工四.
    path.push([axis+Math.min(.9,dx),entry.turnZ,bridgeY])
    assert.equal(walk(path,8),bridgeY)
    for(let i=1;i<path.length;i++){
      const [x,z,y]=path[i-1],[u,v,h]=path[i]
      for(const lift of [.55,1.6,2.1]){
        const direction=new Vector3(u-x,h-y,v-z)
        const ray=new Raycaster(new Vector3(x,y+lift,z),direction.clone().normalize(),0,direction.length())
        const hit=ray.intersectObject(scene)[0]
        assert(!hit,'连廊被遮挡 '+hit?.object.name+' at '+hit?.point.toArray())
      }
    }
    assert.equal(walk(path.reverse(),bridgeY),8)
  }
})

test('both longitudinal galleries carry the paving and slab together down to the engineering bridge',()=>{
  for(const x of [1258,axis]){
    const samples=[451,498,542,602,607.5,...Array.from({length:55},(_,i)=>608+i),662.5,666]
    for(const z of samples){
      const h=z<=608?8:z>=662?bridgeY:8+(bridgeY-8)*(z-608)/54
      assert(Math.abs(deckHeight(z)-h)<1e-6)
      for(const u of [x-1.4,x,x+1.4]){
        const y=engineeringHeight(u,z,h),ray=down(u,z)
        assert(Math.abs(y-h)<1e-6&&onEngineeringBridge(u,z,y),'walk height '+[u,z,h,y])
        assert(Math.abs(ray.intersectObject(slab)[0]?.point.y-y)<.03,'slab height '+[u,z,y])
        assert(Math.abs(ray.intersectObjects(tiles)[0]?.point.y-y)<.002,'tile height '+[u,z,y])
      }
    }
  }
})

test('both cross decks meet 3F at 8 m without steps, lateral rails or obstruction below',()=>{
  for(const z of [498,602]){
    for(const v of [z-1.7,z,z+1.7]){
      const path=[[1235,v,8],[axis,v,8],[door,v,8],[door+2,v,8]]
      assert.equal(walk(path,8),8)
      assert.equal(walk(path.reverse(),8),8)
      assert.equal(walk([[1296,v],[door+2,v]]),0)
      for(const [start,y] of [[1235,8],[1296,0]]){
        const ray=new Raycaster(new Vector3(start,y+1.55,v),new Vector3(1,0,0),0,door+2-start)
        assert.equal(ray.intersectObject(scene).length,0,'obstructed opening at '+[v,y])
      }
    }
    assert.equal(walk([[axis,z-2.8,8],[axis,z+2.8,8]],8),8)
    assert.equal(engineeringHeight(axis,z,bridgeY),null)
    assert(!onEngineeringBridge(axis,z,bridgeY))
    for(const off of [-2.5,2.5])assert.equal(engineeringHeight(door-.05,z+off,8),null)
    const path=bridgeExit({x:axis,z:z+1.5,ground:8})
    assert.equal(walk([[axis,z+1.5],...path],8),0)
    // Probe the full approach to the new facade, including the old stair position.
    for(let x=1299;x<door-.6;x+=.35){
      for(const v of [z-2.1,z,z+2.1]){
        assert(Math.abs(down(x,v).intersectObject(scene)[0]?.point.y-8)<.03,'uneven approach '+[x,v])
      }
    }
  }
})

test('courts and skylights are open in both the bridge slab and walking surface',()=>{
  function deck(x,z){
    const ray=down(x,z)
    const covered=ray.intersectObject(slab).length>0
    assert.equal(ray.intersectObjects(tiles).length>0,covered,'tile coverage '+[x,z])
    return covered
  }
  for(const [x,z] of [[1275,538],[1275,627],[1298,493],[1298,503],[1275,579]]){
    assert(!deck(x,z))
    assert.equal(engineeringHeight(x,z,deckHeight(z)),null)
  }
  for(const [x,z] of [[1248,498],[1248,602],[axis,647],[1258,451],[1275,666],[1275,595]]){
    assert(deck(x,z))
    assert.equal(engineeringHeight(x,z,deckHeight(z)),deckHeight(z))
    assert.equal(engineeringHeight(x,z,0),undefined)
  }
  for(const [x,z] of [...arcadeTrees,...teachingPalms])assert(!deck(x,z),'trunk through slab '+[x,z])
})

test('route arrows from both sides of each court and the light wells descend to the avenue',()=>{
  for(const [x,z] of [[1240,598],[axis-1.3,465],[1275,594],[1298,489],[1298,506],[1299,498],
    [1302,492],[1302,504],[1302,500.7],[1302,606],
    [1258,542],[1325.5,687],[1295,667.5],[1296,668],[1326.5,672],[1325.5,740],
    [axis+1,entry.north+.1],[1325.5,entry.turnZ],[1327.5,entry.turnZ],[1331.5,entry.foot+1],
    [axis,630],[1258,647],[1258,607],[1258,677]]){
    const ground=z===677?walk([[1258,670],[1258,z]],bridgeY):deckHeight(z)
    const path=bridgeExit({x,z,ground})
    assert(path?.length)
    assert.equal(walk([[x,z],...path],ground),0)
  }
})

test('the footpaths and traffic lanes remain clear below the elevated galleries',()=>{
  for(const [a,b] of [[[1248,451],[1248,696]],[[1231,647],[1335,647]],[[1231,568],[1292,568]],
    [[axis,452],[axis,694]],[[1275,690],[1275,593]]]){
    assert.equal(walk([a,b]),0)
  }
})

test('the plaza steps join the longitudinal gallery without a spur across 求是路',()=>{
  const path=[[eastStair.x,690],[eastStair.x,666],[plazaLink.x,666],[plazaLink.x,698]]
  assert.equal(walk(path),bridgeY)
  assert.equal(walk(path.reverse(),bridgeY),0)
  assert.equal(engineeringHeight(1327.4,666,bridgeY),null)
  for(const x of [door+1,courtLaneX,1342,1351]){
    assert.equal(down(x,666).intersectObject(scene).length,0)
    assert(!onEngineeringBridge(x,666,bridgeY))
    assert.equal(bridgeExit({x,z:666,ground:bridgeY}),undefined)
  }
  assert.equal(down(1350,652).intersectObject(scene).length,0)
})

test('圆环广场沿求是路西侧进工四，在折返平台下转入西厅，楼前没有横向桥段',()=>{
  for(let z=670;z<=entry.turnZ;z+=.5){
    assert.equal(engineeringHeight(plazaLink.x,z,bridgeY),bridgeY)
    assert(Math.abs(down(plazaLink.x,z).intersectObject(slab)[0]?.point.y-bridgeY)<.03)
    if(z<674||z>=plazaLink.end)continue
    for(const x of [1292,1296,courtLaneX]){
      assert.equal(down(x,z).intersectObject(slab).length,0,'extra span at '+[x,z])
      assert(!onEngineeringBridge(x,z,bridgeY))
      assert.equal(engineeringHeight(x,z,bridgeY),null)
    }
  }
  assert.equal(engineeringHeight(plazaLink.x,entry.bend,bridgeY),null)
  assert.equal(engineeringHeight(plazaLink.x,entry.turnZ,entry.mid),entry.mid)
  const route=[[eastStair.x,666,1,0,plazaLink.x-eastStair.x],[plazaLink.x,666,0,1,entry.turnZ-666],
    [plazaLink.x,entry.turnZ,1,0,fourth.x-plazaLink.x],[fourth.x,entry.turnZ,0,1,fourth.z-entry.turnZ]]
  for(const [x,z,dx,dz,length] of route)for(const height of [.7,1.6,2.5]){
    const ray=new Raycaster(new Vector3(x,bridgeY+height,z),new Vector3(dx,0,dz),0,length)
    assert(!ray.intersectObject(scene).length,'rail across the walk at '+[x,z])
  }
})

test('广场铺地接两座楼梯，南弧接步道，工四西侧退让给树带',()=>{
  const plaza=scene.getObjectByName('大教室 · 圆环广场')
  const paved=(x,z)=>new Raycaster(new Vector3(x,2,z),new Vector3(0,-1,0)).intersectObject(plaza).length>0
  for(const {x,w,foot} of bridgeStairs){
    for(const u of [x-w/2,x,x+w/2])assert(paved(u,foot+.3))
  }
  for(const [x,z] of [[1322.8,689],[1290,707],[1260,760],[1292,776],[1302,765]])assert(paved(x,z))
  for(const [x,z] of [[1324,688],[1312,741],[1258,772],[1290,777]])assert(!paved(x,z))
  for(const [x,z] of roundBeds)assert(sites[2].blocked(x,z,.235))
  for(const [x,z] of arcadeTrees)assert(Math.hypot(x-1290,z-707)>13)
  for(const [x,z] of arcadeTrees){
    if(z>eastStair.z&&z<eastStair.foot)assert(Math.abs(x-eastStair.x)>eastStair.w/2+1)
  }
  const [,exit]=bridgeExit({x:axis,z:666,ground:bridgeY}).at(-1)
  for(const path of [
    [[1292,688],[1292,787]],[[1258,exit],[courtLaneX,exit]],[[axis,647],[axis,exit]]
  ]){
    assert.equal(walk(path),0)
    const [[x,z],[u,v]]=path
    for(const [a,b] of arcadeTrees){
      const dx=a-Math.max(x,Math.min(a,u)),dz=b-Math.max(z,Math.min(b,v))
      assert(Math.hypot(dx,dz)>1.2,'trunk on path '+[a,b])
    }
  }
})
