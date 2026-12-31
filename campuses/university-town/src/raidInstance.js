// The embedded game has its own module graph, scene, renderer and input state.
// Only a frame created by this launcher receives a session.
export const raidGuest=globalThis.window?.frameElement?.gdutRaid
export function roamingStorage(guest,storage){
  if(!guest)return storage
  // Inherit the player's preferences, but keep every non-raid write local.
  const changes=new Map()
  return {
    getItem:key=>changes.has(key)?changes.get(key):storage.getItem(key),
    setItem(key,value){changes.set(key,String(value))}
  }
}
// Resolve browser storage lazily; private/file tabs may throw on access.
const browserStorage={
  getItem:key=>globalThis.localStorage.getItem(key),
  setItem:(key,value)=>globalThis.localStorage.setItem(key,value)
}
export const roamStore=roamingStorage(raidGuest,browserStorage)

export function launchRaid(markup,entry,vault,onReturn){
  const layer=document.createElement('dialog')
  layer.id='raidInstance'
  layer.setAttribute('aria-label','广工跑刀')
  const frame=document.createElement('iframe')
  frame.title='广工跑刀 · 独立对局'
  const loading=document.createElement('div')
  const cancel=document.createElement('button')
  cancel.textContent='返回漫游'
  loading.append('正在加载跑刀场景…',cancel)
  let closed=false,ready=false
  function leave(result,failed=false){
    if(closed)return
    closed=true
    clearTimeout(timeout)
    frame.gdutRaid=null
    layer.close()
    layer.remove()
    onReturn(result,failed)
  }
  const timeout=setTimeout(()=>leave(null,true),60000)
  cancel.onclick=()=>leave()
  layer.oncancel=e=>{
    e.preventDefault()
    if(!ready)leave()
  }
  frame.gdutRaid={
    entry,vault:structuredClone(vault),
    ready(){
      if(closed)return
      ready=true
      clearTimeout(timeout)
      loading.remove()
      frame.focus()
    },
    fail(){leave(null,true)},
    exit(data){leave(structuredClone(data))}
  }
  // srcdoc also works for the self-contained file:// edition, without a
  // server, cross-file access or adding a new entry to browser history.
  frame.srcdoc=markup
  layer.append(frame,loading)
  document.body.append(layer)
  layer.showModal()
}
