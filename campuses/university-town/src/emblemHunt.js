import {albums,mergeProfile,unlocked} from '../../../packages/profile/profile.js'
import {emblemInReach} from '../../../packages/events/emblemPickup.js'
import {roamStore} from './raidInstance.js'
import {emblemSpots} from './emblemSpots.js'

const atlasKeys=albums.filter(album=>album.key!=='town').map(album=>album.key)
const collectionKey=key=>'gdut.'+key+'.emblems.v1'
const storageKey='gdut.emblems.v1'

const quizKey='gdut.fsae.quiz.v1'
const answer='广工没有女同学'
export const quizChoices=['广工少有女同学','广工没有女同桌',answer,'广工难见女同学']

// Keep the quiz reward independent of the original landmark ID list.
export function emblemHunt(medals,storage){
  const found=new Set()
  const atlas={}
  let saved=true,passed=false,quizSaved=true
  storage??=roamStore
  try{passed=storage.getItem(quizKey)==='passed'}catch{quizSaved=false}
  function answerQuiz(choice){
    if(choice!==answer)return false
    passed=true
    try{storage.setItem(quizKey,'passed');quizSaved=true}catch{quizSaved=false}
    return true
  }
  function read(){
    try{
      const ids=JSON.parse(storage.getItem(storageKey))
      if(Array.isArray(ids))for(const {id} of emblemSpots)if(ids.includes(id))found.add(id)
    }catch{saved=false}
  }
  read()
  const old={}
  for(const key of atlasKeys){
    try{old[key]=JSON.parse(storage.getItem(collectionKey(key)))}catch{}
  }
  const previous=mergeProfile(null,old)
  for(const key of atlasKeys)atlas[key]=previous[key]
  medals.sync(found)
  function progress(){
    return {town:[...found],...atlas,quiz:passed}
  }
  function restore(profile){
    const merged=mergeProfile(progress(),profile)
    for(const id of merged.town)found.add(id)
    for(const key of atlasKeys)atlas[key]=merged[key]
    passed=merged.quiz
    medals.sync(found)
    try{
      if(found.size)storage.setItem(storageKey,JSON.stringify([...found]))
      for(const key of atlasKeys)if(atlas[key].length)storage.setItem(collectionKey(key),JSON.stringify(atlas[key]))
      if(passed)storage.setItem(quizKey,'passed')
    }catch{saved=false}
    return merged
  }
  function check(p,rideStart){
    if(!p||found.size===emblemSpots.length)return
    for(const spot of emblemSpots){
      const {area,id}=spot
      if(area!==p.area||found.has(id)||!emblemInReach(spot,p,rideStart))continue
      // Merge discoveries from other tabs before saving this one.
      read()
      if(found.has(id)){medals.sync(found);return}
      found.add(id)
      try{storage.setItem(storageKey,JSON.stringify([...found]));saved=true}
      catch{saved=false}
      medals.collect(id)
      medals.sync(found)
      return spot
    }
  }
  return {
    check,answerQuiz,progress,restore,update:medals.update,has:id=>found.has(id),
    get count(){return found.size},get total(){return emblemSpots.length},
    get unlocked(){return unlocked(progress())},get saved(){return saved&&quizSaved}
  }
}
