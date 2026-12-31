import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {hallWest,academicRows,annexWest,collegeCanopyEnd,courtPierX} from '../src/academicPlan.js'
import {outsidePiers} from '../src/administrationDrive.js'
import {complexEnd,plazaStair} from '../src/thirdGallery.js'
import {stepCuts,plazaAxis} from '../src/southPlazaGrid.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {labBuildings} from '../src/labPlan.js'
import {courts} from '../src/lakeCourts.js'
import {courtLaneX} from '../src/teachingRoads.js'

const near=(a,b)=>assert(Math.abs(a-b)<.001,a+' ≠ '+b)
test('南北两排楼间距各为一栋综合楼，内柱与花坛左右外沿对齐',()=>{
  const width=78.2
  near(complexEnd.edge,1244.8)
  near(outsidePiers.x,1259.32)
  near(annexWest-outsidePiers.x,width)
  near(collegeCanopyEnd-complexEnd.edge,width)
  for(const [block] of academicRows.slice(1)){
    const [x,,w]=block
    near(x-w/2-complexEnd.edge,width)
    near(w,143)
    near(x-w/2,1298.5+24.5)
    near(x+w/2,1441.5+24.5)
  }
  near(hallWest+9,courtLaneX)
  near(stepCuts[0],outsidePiers.x)
  near(stepCuts[5],annexWest)
  near(plazaStair.eastPier,stepCuts[1])
  near(courtPierX,stepCuts[4])
  near(courtPierX-plazaStair.eastPier,width*3/5)
  near(plazaAxis,(stepCuts[2]+stepCuts[3])/2)
})

test('两根通高柱实物、国旗底座、异形井与两道天窗在同一轴线上',()=>{
  const scene=new Group()
  buildSouthCourt(scene,{height:()=>null,blocked:()=>false})
  scene.updateMatrixWorld(true)
  const cast=(x,y,z,dx,dy,dz,d)=>new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,d).intersectObject(scene)[0]
  for(const [i,dir] of [[1,-1],[4,1]]){
    const hit=cast(plazaAxis,18,1087.72,dir,0,0,25)
    assert(hit)
    near(hit.point.x+dir*.705*Math.cos(Math.PI/14),stepCuts[i])
  }
  for(const [z,half] of [[997,19.55],[1070,23.46]]){
    assert(!cast(plazaAxis,44,z,0,-1,0,13))
    for(const dir of [-1,1])assert(cast(plazaAxis+dir*half,44,z,0,-1,0,13))
  }
  assert(cast(plazaAxis,24,1098,0,-1,0,3))
  const xs=courts[0].map(([x])=>x)
  assert(Math.abs((Math.max(...xs)+Math.min(...xs))/2-plazaAxis)<.15)
})

test('四馆西厅东移后保留各层实验室编号与门口空间',()=>{
  const counts=[[14,10,12,12,14,16,16],[14,14,12,14,16,16,16],
    [14,12,10,12,14,16,16],[14,14,14,16,16,16,16]]
  for(const [i,b] of labBuildings.slice(0,4).entries()){
    assert.deepEqual(b.levels.map(l=>l.rooms.length),counts[i])
    for(const l of b.levels)for(const [j,r] of l.rooms.entries()){
      assert.equal(r.viewId,'lab-'+(i+1)+'-'+(l.floor*100+j+1))
      assert(r.width>=7.4)
    }
  }
})
