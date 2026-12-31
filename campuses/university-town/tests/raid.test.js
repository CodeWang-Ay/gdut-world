import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {newRaid,advanceRaid,interactRaid,rollItem,bank,nearby,bonus,limit,capacity,usePass} from '../src/raidRules.js'
import {raidScene} from '../src/raidScene.js'
const fresh=()=>newRaid(()=>.5,'road')
test('each start is within reach of a safe unopened box',()=>{
  for(const n of [.01,.26,.51,.76]){
    const run=newRaid(()=>n,'road')
    assert.equal(run.boxes.length,28)
    assert.equal(run.exits.length,4)
    assert.equal(nearby(run,run.spawn).hot,false)
    assert.equal(nearby(run,{...run.spawn,ground:4}),undefined)
    assert.match(interactRaid(run,run.exits[0]),/空手/)
  }
})
test('search only completes on foot in range and cannot be repeated',()=>{
  const r=fresh(),p=r.spawn,b=nearby(r,p)
  interactRaid(r,p)
  advanceRaid(r,p,1)
  assert.equal(r.bag.length,0)
  advanceRaid(r,p,1,{bike:true})
  assert.equal(r.job,null)
  interactRaid(r,p)
  advanceRaid(r,{...p,x:p.x+10},2)
  assert.equal(r.bag.length,0)
  interactRaid(r,p)
  assert.ok(advanceRaid(r,p,1.61).item)
  assert.equal(b.open,true)
  assert.ok(r.alarm>0)
  assert.equal(nearby(r,p),undefined)
  r.bag.length=capacity
  assert.match(interactRaid(r,r.boxes[0]),/已满/)
})
test('extract after five uninterrupted seconds, then bank once per item',()=>{
  const r=fresh(),exit=r.exits[2]
  r.guards=[]
  const item=rollItem(()=>0,true,false)
  r.bag.push(item,item)
  interactRaid(r,exit)
  assert.equal(advanceRaid(r,exit,4.9),undefined)
  assert.ok(advanceRaid(r,r.spawn,.2).note)
  interactRaid(r,exit)
  assert.equal(advanceRaid(r,exit,5).win,exit.exit)
  assert.equal(advanceRaid(r,exit,1),undefined)
  const old={items:{},wins:0,total:0,best:0}
  const saved=bank(old,r.bag)
  assert.equal(saved.items[item.name],2)
  assert.equal(saved.best,item.value*2)
  assert.equal(old.total,0)
})
test('guard line of sight, bike alert, escape and capture precede extraction',()=>{
  const r=fresh(),g=r.guards[1]
  const p={x:g.x+18,z:g.z}
  advanceRaid(r,p,.01,{bike:true,canStep:()=>false})
  assert.equal(g.chasing,false)
  advanceRaid(r,p,.01)
  assert.equal(g.chasing,false)
  advanceRaid(r,p,.01,{bike:true})
  assert.equal(g.chasing,true)
  advanceRaid(r,r.spawn,.01)
  assert.equal(g.chasing,false)
  r.bag.push(rollItem(()=>0,true,false))
  interactRaid(r,r.exits[1])
  Object.assign(g,r.exits[1])
  assert.match(advanceRaid(r,r.exits[1],5).loss,/保安/)
  assert.match(advanceRaid(r,p,limit).loss,/超时/)
})
test('attendance pass clears pursuit and cannot be used twice',()=>{
  const r=fresh(),g=r.guards[0]
  g.chasing=true
  r.bag.push({name:'早八免点名卡'})
  assert.ok(usePass(r,0))
  assert.equal(r.bag.length,0)
  assert.equal(usePass(r,0),false)
  assert.equal(advanceRaid(r,{...g},.1),undefined)
  assert.equal(g.chasing,false)
  advanceRaid(r,r.spawn,10)
  assert.match(advanceRaid(r,{...g},.1).loss,/教导主任/)
})
test('sprint fatigue and bonus window recover on schedule',()=>{
  const r=fresh()
  advanceRaid(r,r.spawn,9,{sprint:true})
  assert.ok(r.exhausted)
  advanceRaid(r,r.spawn,5)
  assert.ok(!r.exhausted)
  r.elapsed=r.eventAt
  assert.ok(bonus(r))
  assert.equal(rollItem(()=>.15,true,true).value,rollItem(()=>.15,true,false).value*2)
  r.elapsed+=45
  assert.ok(!bonus(r))
})
test('raid models can be removed between rounds',()=>{
  const scene=new Scene(),models=raidScene(scene,fresh())
  models.update()
  assert.equal(scene.children.length,1)
  models.dispose()
  assert.equal(scene.children.length,0)
})
