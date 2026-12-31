import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {eastCourt} from '../src/eastBridges.js'
import {hallKit} from '../src/campusHallKit.js'
import {streetJunctions,streetEnds,offset} from '../src/streetJunctions.js'
import {northeastGate,northeastBooth} from '../src/eastGatePlan.js'
import {clinicApron} from '../src/eastDirectory.js'

function corners(key,n){
  const paths=streetJunctions.get(key)
  assert.equal(paths?.length,n,key)
  return paths
}

test('校医院停车场出口接上四个圆角，铺砖不占用车位和倒车通道',()=>{
  const [x,z]=clinicApron
  for(const {path,a} of corners('clinicCross',4)){
    for(const p of path){
      for(const d of [0,p.verge]){
        const [u,v]=offset(p,d)
        assert(u>x+3.5*2.9+.05)
        if(u<x+12)assert(Math.abs(v-z)>=2.7-1e-6)
      }
    }
    if(a.s.a==='clinicParking')assert(streetEnds(a.s).end<7)
  }
})

test('一饭门前两头的转角对接专用铺装，保留原有无标线街面',()=>{
  for(const [key,n,x] of [['n7',4,1063.7],['bend',3,1146.8]]){
    const ends=[]
    for(const {path,a,b} of corners(key,n)){
      if(a.s.frontage)ends.push(path[0])
      if(b.s.frontage)ends.push(path.at(-1))
    }
    assert.equal(ends.length,2)
    for(const p of ends){
      assert(Math.abs(p.x-x)<1e-6)
      assert(Math.abs(Math.abs(p.z-164.2)-4.5)<1e-6)
    }
  }
})

test('东北门的转角路缘避开双向闸道和岗亭，斜街两端保留直线段',()=>{
  for(const {path,a} of corners('eastFork',4)){
    for(const p of path){
      const [t,d]=northeastGate.local(p.x,p.z)
      if(d>7)continue
      assert(Math.abs(t)>5.5)
      if(d<northeastBooth.z+northeastBooth.d/2)assert(t<northeastBooth.x-northeastBooth.w/2)
    }
    if(a.s.a==='bend'){
      const {start,end}=streetEnds(a.s)
      assert(a.s.length-start-end>4)
    }
  }
})

test('东七东八短引道铺到院门，门前铺砖不遮挡路缘白线',()=>{
  const turns=corners('dorm',4)
  const spur=turns.find(c=>c.a.s.a==='eastBay').a.s
  const {start,end}=streetEnds(spur)
  assert.equal(start,0)
  assert(spur.length-end>2.5)
  const group=new Group(),kit=hallKit(group,'东七东八',0,0)
  eastCourt.gates.find(g=>g.z===spur.z).build(kit,()=>{})
  kit.finish()
  group.updateMatrixWorld()
  for(const {path} of turns)for(const p of path)for(const d of [-.52,-.25]){
    const [x,z]=offset(p,d)
    const ray=new Raycaster(new Vector3(x,.12,z),new Vector3(0,-1,0),0,.12)
    assert.equal(ray.intersectObject(group).length,0,'院门铺砖越过路缘 '+[x,z])
  }
})
