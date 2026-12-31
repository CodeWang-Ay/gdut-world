import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {hallKit} from '../src/campusHallKit.js'
import {northHall} from '../src/administrationPlan.js'
import {buildAdministrationOffice,officeTitles} from '../src/administrationOffices.js'

function room(level){
  const k=hallKit(new Group(),'行政楼',1207,1070)
  const y=[.79,4.6,9.2,13.8,17.53,21.84,26.15,30.46][level-1]
  const office=buildAdministrationOffice(k,level,y,2.96)
  k.finish()
  k.group.updateMatrixWorld(true)
  function interact(x,z){
    let button,activate,text
    assert.equal(office.action(x,z,(label,fn)=>{button=label;activate=fn},msg=>{text=msg}),true)
    activate()
    assert.ok(text)
    return [button,text].join(' ')
  }
  function walk(a,b,x,z){
    const length=Math.hypot(x-a,z-b),steps=Math.ceil(length/.15)
    for(let i=0;i<=steps;i++)
      assert.equal(k.blocked(a+(x-a)*i/steps,b+(z-b)*i/steps,.235),false,level+'F 路径受阻')
    for(const height of [.37,1.52]){
      const eye=k.group.localToWorld(new Vector3(a,y+height,b))
      const ray=new Raycaster(eye,new Vector3(x-a,0,z-b).normalize(),0,length)
      assert.equal(ray.intersectObject(k.group).length,0,level+'F 有模型穿入过道')
    }
  }
  return {k,office,walk,interact}
}

test('行政楼各层从电梯厅穿过门框可走至对应功能区并互动',()=>{
  const service=[22.75,-7.91]
  const stops=[[25.5,-9.56],service,service,service,service,[21.44,-8],service,[21.44,-8.25]]
  for(const [i,[x,z]] of stops.entries()){
    const {k,walk,office,interact}=room(i+1)
    assert.equal(office.title,officeTitles[i])
    walk(25.5,-2.5,25.5,z)
    if(x!==25.5)walk(25.5,z,x,z)
    for(const x of [24.5,26.5])walk(x,-2.5,x,-4)
    for(const x of [23.8,27.2])assert.ok(k.blocked(x,-3.35,.235))
    assert.ok(k.blocked(18.5,-11,.235))
    assert.equal(k.blocked(18.5,northHall.axis,.235),i===0)
    assert.equal(k.blocked(office.view.x,office.view.z,.235),false)
    assert.equal(office.action(25.5,-3.47),false)
    assert.ok(interact(x,z))
  }
})

test('二至八楼北廊沿第一跨右侧直穿办公区，电梯厅到北廊两扇门同轴',()=>{
  for(let level=2;level<=8;level++){
    const {walk,office,k}=room(level)
    for(const z of [-13.55,-12.86,-12.15]){
      walk(18,z,32.5,z)
      for(const x of [19,21.44,22.75,25.5,28.25,31])assert.equal(office.action(x,z),false)
    }
    for(const x of [24.6,25.5,26.4])walk(x,-2.5,x,-12.86)
    const jamb=northHall.south+.14
    for(const x of [22,29])assert.ok(k.blocked(x,jamb,.235))
    assert.equal(k.blocked(25.5,jamb,.235),false)
  }
})

test('四楼先取号再申请报销，领取回执后可到查询窗复查',()=>{
  const {office,walk,interact,k}=room(4)
  assert.equal(office.title,'财务报销大厅')
  assert.match(interact(22.75,-7.91),/请先.*取号/)
  assert.match(interact(28.25,-7.91),/请在 02/)
  assert.ok(k.blocked(23,-6.4,.235))
  walk(25.5,-5.4,23,-5.55)
  assert.match(interact(23,-5.55),/A017/)
  assert.match(interact(23,-5.55),/查看排号/)
  walk(23,-5.55,25.5,-5.4)
  walk(25.5,-5.4,25.5,-7.91)
  walk(25.5,-7.91,22.75,-7.91)
  assert.match(interact(22.75,-7.91),/提交模拟报销单/)
  assert.match(office.hint,/领取/)
  assert.match(interact(22.75,-7.91),/领取报销回执/)
  walk(22.75,-7.91,28.25,-7.91)
  assert.match(interact(28.25,-7.91),/A017.*已办结/)
  assert.match(room(4).office.hint,/取号/)
})

test('六楼校长办公室的来信可读，书柜、办公桌和会客沙发阻挡行走',()=>{
  const {k,office,interact,walk}=room(6)
  assert.equal(office.title,'校长办公室')
  assert.match(interact(21.44,-8),/校长信箱.*同学来信/)
  for(const [x,z] of [[28.18,-11.11],[21.44,-9.17],[20.875,-6.545],[30.27,-5.28]])
    assert.ok(k.blocked(x,z,.235))
  walk(25.5,-5.4,23,-5.4)
  walk(25.5,-5.4,25.5,-8)
  walk(25.5,-8,21.44,-8)
  walk(25.5,-8,28.18,-8)
  walk(28.18,-8,28.18,-10.38)
})

test('八楼监控室保留入口和控制台前的通道，逐路查看模拟设备状态',()=>{
  const {k,office,interact,walk}=room(8)
  assert.equal(office.title,'监控室')
  assert.match(office.hint,/控制台.*设备状态/)
  walk(25.5,-2.5,25.5,-8.25)
  walk(25.5,-8.25,21.44,-8.25)
  for(const x of [28.1,30.55]){
    walk(25.5,-8.25,x,-8.25)
    walk(x,-8.25,x,-9.95)
    assert.ok(k.blocked(x,-10.85,.235),'机柜应阻挡行走')
  }
  assert.ok(k.blocked(21.44,-9.89,.235),'控制台应阻挡行走')
  assert.ok(k.blocked(21.44,-11.29,.235),'屏幕墙应阻挡行走')
  assert.equal(office.action(25.5,-5.4),false)
  const wall=k.group.getObjectByName('监控室 · 校园画面示意')
  const marker=wall.getObjectByName('监控室 · 当前通道')
  assert.equal(marker.visible,false)
  for(const [i,label] of ['湖畔步道','图书馆外','运动场','湖畔步道'].entries()){
    const text=interact(21.44,-8.25)
    assert.match(text,/查看设备状态.*模拟巡检.*设备在线/)
    assert.ok(text.includes(label)&&office.hint.includes(label))
    assert.equal(marker.visible,true)
    assert.equal(Math.sign(marker.position.x),i%3-1)
    // Each image is visible above the console from the centre stop.
    const eye=k.group.localToWorld(new Vector3(21.44,30.46+1.62,-8.25))
    const target=wall.localToWorld(new Vector3(marker.position.x,0,0))
    const ray=new Raycaster(eye,target.sub(eye).normalize())
    assert.equal(ray.intersectObject(k.group)[0]?.object,wall)
  }
  assert.match(room(8).office.hint,/控制台/)
})
