import {campuses} from '../travel/campuses.js'

// A withdrawal-free warehouse. Each campus owns only its own successful
// extractions. Merging the same snapshot again must never duplicate a reward.
function clean(v){
  const valid=n=>Number.isSafeInteger(n)&&n>=0
  if(!valid(v?.wins)||!v.wins||!valid(v.total)||!valid(v.best)||v.best>v.total||
     !v.items||typeof v.items!=='object'||Array.isArray(v.items))return
  const items={}
  for(const [name,count] of Object.entries(v.items)){
    if(!name||name.length>80||Object.hasOwn(Object.prototype,name)||!valid(count)||!count)continue
    items[name]=count
  }
  return {wins:v.wins,total:v.total,best:v.best,items}
}

export function mergeVaults(old,incoming){
  const next={}
  for(const {id} of campuses){
    const a=clean(old?.[id]),b=clean(incoming?.[id])
    if(a||b)next[id]=!b||a&&a.wins>=b.wins?a:b
  }
  return next
}

export function warehouse(vaults){
  const all={wins:0,total:0,best:0,items:{}}
  for(const v of Object.values(mergeVaults(null,vaults))){
    all.wins+=v.wins
    all.total+=v.total
    all.best=Math.max(all.best,v.best)
    for(const [name,count] of Object.entries(v.items))all.items[name]=(all.items[name]??0)+count
  }
  return all
}
