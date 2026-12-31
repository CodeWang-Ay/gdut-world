import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {campusRound,maps,nearby} from '../packages/raid/maps.mjs'
import {raidModels} from '../packages/raid/models.js'
import {advanceRaid,bank,distance,interactRaid,limit} from '../packages/raid/rules.js'

for(const [id,map] of Object.entries(maps)){
  test(id+' raid uses real terrain and a walkable extraction route',async()=>{
    const src='../campuses/'+id+'/src/'
    const {campus}=await import(src+'campus.mjs')
    const {makeNavigation,stops}=await import(src+'navigation.mjs')
    const nav=makeNavigation(campus())
    const start=(entry=map.entries[0])=>campusRound(id,nav,stops,entry,()=>.45)
    for(const entry of map.entries){
      const run=start(entry)
      const chest=nearby(run,run.spawn)
      assert.ok(chest&&!chest.hot,entry+' entry needs a safe first box')
      assert.ok(run.guards.every(g=>distance(g,run.spawn)>17))
      assert.match(interactRaid(run,run.exits[0]),/空手/)
      interactRaid(run,run.spawn)
      assert.match(advanceRaid(run,run.spawn,.1,{bike:true}).note,/中断/)
      assert.equal(chest.open,false)
    }
    const run=start(),p={...run.spawn}
    const scene=new Scene(),models=raidModels(scene,run)
    models.update(p)
    for(const point of [...run.boxes,...run.exits,...run.guards]){
      const floor=nav.level(point.x,point.z,point.ground)
      assert.ok(Number.isFinite(floor)&&Math.abs(floor-point.ground)<.04)
      if(!point.home){
        assert.equal(nearby(run,point),point)
        assert.equal(nearby(run,{...point,ground:point.ground+3.7}),undefined)
      }
    }
    const guards=run.guards.map(g=>({...g}))
    interactRaid(run,p)
    for(let i=0;i<51;i++)advanceRaid(run,p,1/30)
    assert.equal(run.bag.length,1)
    // Walk straight ahead from the first entry, without teleports or test-only
    // coordinates. Guards stay live during both the search and extraction.
    for(let i=0;i<520&&!nearby(run,p)?.exit;i++){
      nav.move(p,-Math.sin(p.yaw)*2.36/30,-Math.cos(p.yaw)*2.36/30)
      p.ground=p.y
      assert.equal(advanceRaid(run,p,1/30),undefined)
    }
    assert.equal(nearby(run,p),run.exits[0])
    assert.ok(run.guards.some((g,i)=>distance(g,guards[i])>.5))
    interactRaid(run,p)
    for(let i=0;i<149;i++)assert.equal(advanceRaid(run,p,1/30),undefined)
    assert.equal(advanceRaid(run,p,.05).win,run.exits[0].exit)
    assert.equal(advanceRaid(run,p,.1),undefined)
    const saved=bank({items:{},total:0,wins:0,best:0},run.bag)
    assert.equal(saved.wins,1)
    assert.equal(saved.total,run.bag[0].value)
    models.update(p);models.dispose()
    assert.equal(scene.children.length,0)

    const replay=start()
    assert.ok(replay.boxes.every(b=>!b.open))
    assert.match(advanceRaid(replay,{...replay.guards[0]},.1).loss,/保安|教导主任/)
    assert.match(advanceRaid(replay,replay.spawn,limit).loss,/超时/)
    const rare=start()
    rare.guards=[]
    const hot=rare.boxes.find(b=>b.hot)
    interactRaid(rare,hot)
    assert.equal(advanceRaid(rare,hot,3.1).item.name,map.souvenir)
  })
}
