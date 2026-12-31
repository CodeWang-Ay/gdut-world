import {campuses} from '../travel/campuses.js'

// A small portable scorecard. Ghost paths and detailed lap splits stay in
// the local racing store. Neither of those should travel on every snapshot.
export function courseIds(id){
  return id==='university-town'?['ring','campus','nanting','eight','snake','morning','free']
    :['gate','tour','bike'].map(type=>id+'-'+type)
}
export function mergeResults(old,incoming){
  const results={}
  for(const {id} of campuses){
    const a=old?.[id],b=incoming?.[id]
    if(!a&&!b)continue
    const row={}
    for(const key of courseIds(id)){
      for(const n of [a?.[key],b?.[key]]){
        if(Number.isInteger(n)&&n>0&&n<=3)row[key]=Math.max(row[key]??0,n)
      }
    }
    for(const d of [a?.dive,b?.dive]){
      if(Number.isFinite(d)&&d>=0)row.dive=Math.min(row.dive??Infinity,d)
    }
    if(Object.keys(row).length)results[id]=row
  }
  return results
}

// One module instance per campus frame. Capture new results even if file://
// storage isn't available, and pick up previous editions' bests on entry.
const visit={}
export function reportLap(track,stars){visit[track]=Math.max(visit[track]??0,stars)}
export function reportDrop(distance){visit.dive=Math.min(visit.dive??Infinity,distance)}
let initialized=false
export function personalResults(id,previous){
  if(!initialized){
    initialized=true
    try{
      for(const track of courseIds(id)){
        const stars=Number(localStorage.getItem('gdut.race.v1.stars.'+track))
        if(stars>=1&&stars<=3)reportLap(track,stars)
      }
      const key=id==='university-town'?'north':id
      const last=localStorage.getItem('gdut.skydive.'+key+'.best')
      if(last!==null&&Number.isFinite(+last)&&+last>=0)reportDrop(+last)
    }catch{}
  }
  return mergeResults(previous,{[id]:visit})
}
