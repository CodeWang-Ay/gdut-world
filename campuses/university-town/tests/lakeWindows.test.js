import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {automation} from '../src/campusHallAutomation.js'
import {buildAdministration,administrationFloors} from '../src/administration.js'
import {heights} from '../src/complexLift.js'
import {buildSouthAnnex} from '../src/southAnnex.js'

const scene=new Group()
automation(scene)
buildAdministration(scene)
buildSouthAnnex(scene)

for(const [name,floors,offset,entrance] of [['行政楼',administrationFloors,0,3],['综合楼',heights,32,0]]){
  test(name+' · 窗格按楼层、朝向和开间连续编号，避开门厅专用灯与石墙',()=>{
    const glass=scene.getObjectByName(name+' · 湖景窗格')
    const stone=scene.getObjectByName(name+' · 花岗岩面砖')
    assert.equal(glass.material.userData.campusWindows,'facade')
    assert.equal(stone.material.userData.campusWindows,undefined)
    const {position,normal,uv,roomBay,roomRow}=glass.geometry.attributes
    const rows=new Map(),levels=new Set()
    let skipped=0
    for(let i=0;i<position.count;i+=4){
      const row=roomRow.getX(i)
      const start=roomBay.getX(i),end=roomBay.getX(i+1)
      assert.deepEqual([...roomRow.array.slice(i,i+4)],[row,row,row,row])
      assert.deepEqual([...roomBay.array.slice(i,i+4)],[start,end,end,start])
      assert.equal(uv.getY(i),0)
      assert.equal(uv.getY(i+2),1)
      if(row===-1){
        assert.equal(end,start)
        skipped++
        continue
      }
      const y=(position.getY(i)+position.getY(i+2))/2
      const floor=floors.findLastIndex(base=>base<=y)
      const side=normal.getZ(i)>.9?0:normal.getX(i)>.9?1:normal.getZ(i)<-.9?2:3
      assert.equal(row,offset+floor*4+side)
      assert.equal(start,rows.get(row)??0)
      assert.ok(end>start)
      const panes=Math.round((uv.getX(i+1)-uv.getX(i))*24)
      if(end-start>1)assert.ok(Math.abs(panes/(end-start)-Math.round(panes/(end-start)))<.0001)
      rows.set(row,Math.ceil(end))
      levels.add(floor)
    }
    assert.equal(skipped,entrance)
    assert.equal(levels.size,floors.length)
    assert.ok([...rows.values()].some(n=>n>6))
  })
}

test('配楼 · 弧形幕墙沿曲线每四扇窗共用一盏灯，三层独立',()=>{
  const glass=scene.getObjectByName('配楼 · 弧形幕墙')
  assert.equal(glass.material.userData.campusWindows,'annex')
  const {position,uv,roomBay,roomRow}=glass.geometry.attributes
  assert.deepEqual([...new Set(roomRow.array)],[64,65,66])
  for(let i=0;i<position.count;i+=4){
    assert.ok(Math.abs(uv.getX(i)*3-roomBay.getX(i))<.00001)
    assert.equal(roomBay.getX(i+2)-roomBay.getX(i),.25)
    assert.equal(roomRow.getX(i+2),roomRow.getX(i))
  }
})
