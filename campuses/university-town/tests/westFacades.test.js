import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene} from 'three'
import {westFacade} from '../src/westFacades.js'
import {westSites} from '../src/westDirectory.js'
import {buildWest14Parking} from '../src/west14Parking.js'
import {west14FrontSpot} from '../src/westDestinations.js'
import {outdoor} from '../src/campus.js'
import {FLOORS,STOREY} from '../src/eastPaths.js'

const top=FLOORS*STOREY
function model(site){
  const parts=[],labels=[]
  const built=westFacade(site.block,(material,x,y,z,w,h,d)=>{
    assert([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0)
    parts.push({x,y,z,w,h,d})
  },label=>labels.push(label))
  const roof=(x,z)=>parts.some(p=>p.y+p.h/2>=top&&Math.abs(p.x-x)<=p.w/2&&Math.abs(p.z-z)<=p.d/2)
  return {built,parts,labels,roof}
}

test('West 13–18 get separate elevations while the playable blocks keep their open entrances',()=>{
  for(const site of westSites){
    const {built,parts,labels}=model(site)
    if(!['西十三','西十四','西十五','西十六','西十七','西十八'].includes(site.label)){
      assert(!built&&!parts.length&&!labels.length)
      continue
    }
    assert(built&&labels.length>=2&&labels.every(s=>s===site.label+'栋'))
    assert(parts.some(p=>p.y>top),site.label)
  }
})

test('West 16 has a shorter north wing and the rear pair retain their mirrored open wells',()=>{
  const get=label=>model(westSites.find(s=>s.label===label))
  const short=get('西十六')
  for(const x of [87,125]){
    assert(!short.roof(x,102))
    assert(short.roof(x,116))
  }
  assert(!short.roof(106,109))
  for(const [name,x] of [['西十七',217],['西十八',123]]){
    const rear=get(name)
    assert(!rear.roof(x,280))
    assert(rear.roof(x,271)&&rear.roof(x,289))
    assert(rear.roof(170,278))
  }
})

test('西十四南立面有七层凹窗、四组横带和两座通高格栅，保留中间天井',()=>{
  const site=westSites.find(s=>s.label==='西十四')
  const {parts,roof}=model(site)
  const [x,z,w,d]=site.block,front=z+d/2
  const face=parts.filter(p=>p.z>front-1.2)
  const belts=face.filter(p=>p.y>5&&p.z>front-.2&&p.w>w/6&&p.w<w/4&&p.h>1&&p.h<1.5)
  // The lowest belt is continuous white cladding. The rest are grey.
  assert.equal(belts.length,6*4)
  assert.equal(new Set(belts.map(p=>p.y)).size,6)
  const compressors=face.filter(p=>p.y>3.42&&p.w>.7&&p.w<.8&&p.h>.5&&p.d>.3)
  assert.equal(compressors.filter(p=>p.z>front).length,7*4)
  assert.equal(compressors.filter(p=>p.z<front).length,7*12)
  const fins=face.filter(p=>p.h>top*.8&&p.w<.2&&p.z>front+.1)
  for(const s of [-1,1]){
    const core=x+s*w/4
    assert.equal(fins.filter(p=>Math.abs(p.x-core)<2).length,9)
    assert(face.some(p=>p.z>front+.5&&p.d>2&&Math.abs(p.x-core)<p.w/2))
    assert(!roof(core,z))
  }
})

test('西十四街景观察点朝向南立面，单车和路锥为三个入口留出通道',()=>{
  const {x,z,yaw}=west14FrontSpot
  const {block:[cx,cz,w,d]}=westSites.find(s=>s.label==='西十四')
  const face=cz+d/2
  assert(outdoor(x,z,.45)&&z>face&&Math.cos(yaw)>0)
  assert(Math.abs(x-(z-face)*Math.tan(yaw)-cx)<w/2)
  const apron=buildWest14Parking(new Scene()),matrix=new Matrix4()
  apron.updateMatrixWorld()
  for(const name of ['共享单车 · 黄','共享单车 · 蓝','西十四 · 停车区路锥']){
    const row=apron.getObjectByName(name)
    assert(row.count>0)
    for(let i=0;i<row.count;i++){
      row.getMatrixAt(i,matrix)
      const {12:u,14:v}=matrix.premultiply(row.matrixWorld).elements
      assert(Math.abs(u-cx)<w/2&&v>face&&v<face+4)
      for(const door of [cx-w/4,cx,cx+w/4])assert(Math.abs(u-door)>1.6)
    }
  }
})
