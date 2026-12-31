import test from 'node:test'
import assert from 'node:assert/strict'
import {launchRaid,roamingStorage} from '../src/raidInstance.js'

test('跑刀内的漫游设置和位置写入只留在当前实例',()=>{
  const data=new Map()
  const persisted={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}
  const host=roamingStorage(null,persisted)
  const round=roamingStorage({},persisted)
  for(const key of ['gdut.departure.v1.last','gdut.garage.v1','gdut.emblems.v1','gdut.departure.v1']){
    host.setItem(key,'漫游原值')
    assert.equal(round.getItem(key),'漫游原值')
    round.setItem(key,'跑刀临时值')
    assert.equal(round.getItem(key),'跑刀临时值')
    assert.equal(host.getItem(key),'漫游原值')
    assert.equal(roamingStorage({},persisted).getItem(key),'漫游原值')
  }
})

function launch(t){
  const nodes={},returns=[],vault={items:{课本:1}}
  const previous=globalThis.document
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
  globalThis.document={
    body:{append(){}},
    createElement(tag){
      return nodes[tag]={setAttribute(){},append(){},showModal(){this.open=true},close(){this.open=false},
        remove(){this.removed=true},focus(){this.focused=true}}
    }
  }
  launchRaid('<!doctype html>','lab',vault,(result,failed)=>returns.push({result,failed}))
  const session=nodes.iframe.gdutRaid
  t.after(()=>session.fail())
  return {nodes,returns,vault,session}
}
test('独立实例不共享仓库对象，退出销毁场景并且只恢复一次',t=>{
  const {nodes,returns,vault,session}=launch(t)
  assert.equal(session.entry,'lab')
  session.ready()
  session.vault.items.课本++
  assert.equal(vault.items.课本,1)
  assert.ok(nodes.iframe.focused)
  nodes.dialog.oncancel({preventDefault(){}})
  assert.equal(returns.length,0)
  session.exit(session.vault)
  session.vault.items.课本++
  session.fail()
  assert.deepEqual(returns,[{result:{items:{课本:2}},failed:false}])
  assert.equal(nodes.iframe.gdutRaid,null)
  assert.ok(nodes.dialog.removed&&!nodes.dialog.open)
})
test('开局加载取消时晚到的就绪信号不会抢回焦点',t=>{
  const {nodes,returns,session}=launch(t)
  nodes.button.onclick()
  session.ready()
  assert.ok(!nodes.iframe.focused)
  assert.deepEqual(returns,[{result:undefined,failed:false}])
})
test('独立场景初始化失败仍可返回漫游',t=>{
  const {nodes,returns,session}=launch(t)
  session.fail()
  assert.ok(nodes.dialog.removed)
  assert.deepEqual(returns,[{result:null,failed:true}])
})
