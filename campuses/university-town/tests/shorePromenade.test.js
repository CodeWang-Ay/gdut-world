import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {outdoor} from '../src/campus.js'
import {inside,ponds} from '../src/campusPlan.js'
import {promenadeRows,onPromenade,promenadeBank} from '../src/shorePromenade.js'
import {buildLibraryGrounds} from '../src/libraryGrounds.js'
import {gardenBridges,shoreSteps} from '../src/libraryGardenPlan.js'
import {buildPavilion,pavilionSurface} from '../src/zhixingPavilion.js'
import {promenadeWidth} from '../src/zhixingPlan.js'

const scene=new Group(),blocked=buildPavilion(scene),grounds=buildLibraryGrounds(scene)
scene.updateMatrixWorld(true)
const rows=promenadeRows
const mix=([a,b],[x,z],t)=>[a+(x-a)*t,b+(z-b)*t]
const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)
const area=([x,z],[a,b],[u,v])=>(a-x)*(v-z)-(b-z)*(u-x)

test('环湖红砖从花桥绕西南林岸、知行亭、图书馆两岸和东湾铺到综合楼',()=>{
  const points=[[1156,1121],[1099,1138],[951,1159],[876,1125],[892,1060],
    [924,1139],[1065,1100],[1046,1043],[1074,1070],[1106,1079],[1100,1033],
    [1107,977],[1140,1012],[1152,993],[1113,850],[1072,821],[1017,785],
    [1007,739],[1008,717],[1027,717],[1040,771],[1096,802],[1131,831],
    [1158,854],[1172,840],[1157,790],[1165,781],[1224,833],[1230,957]]
  let i=0
  for(const point of points){
    while(i<rows.length&&distance(rows[i].outer,point)>2)i++
    assert.ok(i<rows.length,'missing shore at '+point)
  }
  const mesh=scene.getObjectByName('知行亭 · 环湖红砖步道')
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,2)
  // Follow the lake's closing edge between the wooded bank and the plaza.
  const lake=ponds[0],start=lake.indexOf(rows[0].outer),end=lake.indexOf(rows.at(-1).outer)
  assert.ok(start>end&&end>=0)
  for(const p of [...lake.slice(start),...lake.slice(0,end)])assert.ok(promenadeBank.has(p),'missing water edge at '+p)
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j]
    const left=area(a.outer,a.inner,b.outer),right=area(b.outer,a.inner,b.inner)
    assert.ok(left>0&&right>0,'folded corner at '+a.outer)
    assert.ok((left+right)/2>2.7*distance(a.center,b.center),'narrow strip at '+a.outer)
    for(const fraction of [.15,.5,.85]){
      const [x,z]=mix(mix(a.outer,b.outer,.5),mix(a.inner,b.inner,.5),fraction)
      ray.ray.origin.set(x,2,z)
      assert.ok(ray.intersectObject(mesh).length,'missing brick at '+[x,z])
    }
  }
})

test('环湖路心及石凳内侧全段可走，避开水域、桥栏、树干与花盆',()=>{
  for(const inset of [promenadeWidth/2,1.8]){
    const path=rows.map(({outer,inner})=>mix(outer,inner,inset/promenadeWidth))
    let last
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(distance(a,b)/.1)
      for(let j=0;j<=n;j++){
        const [x,z]=mix(a,b,j/n),y=pavilionSurface(x,z,.235)
        assert.ok(onPromenade(x,z,.001)&&!inside(x,z,ponds[0]),'off bank at '+[x,z])
        assert.ok(outdoor(x,z,.235)&&!blocked(x,z,.235)&&!grounds.blocked(x,z,.235),'blocked at '+[x,z])
        if(last!==undefined)assert.ok(Math.abs(y-last)<.16,'drop at '+[x,z,last,y])
        last=y
      }
    }
  }
})

test('两座小桥的四个桥头都穿过红砖，临湖台阶与砖路齐平',()=>{
  for(const [a,b] of gardenBridges)for(const [start,end] of [[a,b],[b,a]]){
    let paved=0
    for(let d=0;d<8;d+=.1){
      const [x,z]=mix(start,end,d/distance(start,end))
      assert.ok(outdoor(x,z,.235)&&!grounds.blocked(x,z,.235),'blocked approach at '+[x,z])
      if(onPromenade(x,z))paved+=.1
    }
    assert.ok(paved>3,'missing crossing at '+start)
  }
  const {foot,north,south,base}=shoreSteps
  const mesh=scene.getObjectByName('知行亭 · 环湖红砖步道')
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  for(let z=north+.5;z<south;z++){
    ray.ray.origin.set(foot+.1,1,z)
    const [hit]=ray.intersectObject(mesh)
    assert.ok(hit&&Math.abs(hit.point.y-base-.018)<.001,'landing gap at '+z)
  }
})
