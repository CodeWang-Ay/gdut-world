import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {perimeter,segments} from '../src/campusPlan.js'
import {gateEnds,gatePaths} from '../src/gateJunctions.js'
import {drawStreetBands,offset} from '../src/streetBands.js'
import {streetEnds} from '../src/streetJunctions.js'
import {ringPointAt} from '../src/ringSection.js'

const onRing=['ringAcademic','ringNanting']
const approaches=perimeter.filter(s=>onRing.includes(s.a)||onRing.includes(s.b))
const local=segments.filter(gateEnds)

test('南亭门内外、外环西路口及教学区东门的铺砖、路缘与白线在各条引道准确对齐',()=>{
  const ends=gatePaths.flatMap(path=>[path[0],path.at(-1)])
  for(const s of [...local,...approaches]){
    const {start,end}=streetEnds(s)
    if(start+end===s.length)continue // Entire short segment is part of a turn.
    const t=onRing.includes(s.a)||gateEnds(s)?.start?start:s.length-end
    for(const sign of [-1,1]){
      const edge=d=>ringPointAt(s,t,sign*(s.width/2+d))
      const [x,z]=edge(0),p=ends.find(p=>Math.hypot(p.x-x,p.z-z)<1e-6)
      assert(p,s.a+' → '+s.b)
      assert.equal(p.lineOffset,s.perimeter?.26:.52)
      assert(Math.abs(p.verge-s.verge)<1e-6)
      for(const d of [-p.lineOffset,.22,s.verge]){
        const [u,v]=offset(p,d),[a,b]=edge(d)
        assert(Math.hypot(u-a,v-b)<1e-6)
      }
    }
  }
  for(const path of gatePaths)for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i]
    const [x,z]=offset(p,p.verge),[u,v]=offset(q,q.verge)
    assert((u-x)*q.nz<(v-z)*q.nx,'铺砖反折 '+[x,z])
  }
})

test('教学区东门的斜接路缘避开两条斑马线，南亭门弯道中间不再横穿人行道',()=>{
  const group=new Group(),down=new Vector3(0,-1,0)
  const materials={pavement:new MeshBasicMaterial(),curb:new MeshBasicMaterial(),paintLine:new MeshBasicMaterial()}
  drawStreetBands(group,materials,null,gatePaths)
  const clear=([x,z])=>assert.equal(new Raycaster(new Vector3(x,2,z),down)
    .intersectObject(group).length,0,'路面被遮挡 '+[x,z])
  for(const s of approaches){
    for(const d of [.75,2.35,3.95])for(let j=-13;j<=13;j++)
      clear(ringPointAt(s,onRing.includes(s.b)?s.length-s.end+d:s.start-d,j*.94))
  }
  for(const s of local){
    const {start=0,end=0}=gateEnds(s)
    for(let t=s.length-end;t<=s.length+1e-6;t+=.5)
      for(const side of [-1,1])clear(ringPointAt(s,t,side*(s.width/2-.9)))
    for(let t=0;t<=start;t+=.5)
      for(const side of [-1,1])clear(ringPointAt(s,t,side*(s.width/2-.9)))
  }
})
