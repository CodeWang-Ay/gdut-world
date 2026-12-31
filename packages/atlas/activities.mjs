import {createRace} from '../racing/atlas.mjs'
import {fields} from '../skydive/course.mjs'
import {createDive} from '../skydive/atlas.mjs'
import {createRaid} from '../raid/atlas.mjs'
import {bank} from '../raid/rules.js'
import {warehouse} from '../profile/vault.js'
import {challengeMenu} from './roam.js'

const $=s=>document.querySelector(s)
const names={race:'竞速',dive:'跳伞',raid:'跑刀'}

// Own the visit between challenges. No simulation can leak its temporary
// coordinates, vehicle selection, camera or daylight back to the launcher.
export function activities(context){
  const {walker,events,campusId,profile,redraw,stopSound,save,tip}=context
  let current,invited=false
  function begin(id){
    if(current){
      if(current.id!==id)throw Error('请先结束当前挑战')
      return
    }
    current={id,mode:modes[id],night:events.night}
    stopSound()
    events.stop()
    events.exit()
    events.setNight(false)
    current.visit=walker.suspend()
    document.body.dataset.activity=id
    redraw()
  }
  function finish({stay=false}={}){
    if(!current)return
    stopSound()
    events.setNight(current.night)
    walker.resumeVisit(current.visit,stay)
    current=null
    delete document.body.dataset.activity
    redraw()
  }
  const data=id=>({...context,begin:()=>begin(id),finish})
  const vault=()=>warehouse(profile().vaults)
  function bankItems(bag){
    const vaults=profile().vaults??={}
    vaults[campusId]=bank(vaults[campusId]??warehouse(),bag)
    return save()
  }
  const modes={
    race:createRace(data('race')),
    dive:createDive(data('dive')),
    raid:createRaid({...data('raid'),vault,bankItems})
  }
  challengeMenu({campusId,landing:fields[campusId][0],credits:()=>vault().total,choose:open,
    beforeOpen(){
      if(current||!walker.active)return false
      stopSound()
      walker.release()
    }
  })
  function open(id){
    if(current||!walker.active)return
    if(!$('#list').hidden)$('#dismiss').click()
    stopSound()
    walker.release()
    try{
      modes[id].open()
    }catch(error){
      if(current?.visit)finish()
      tip(names[id]+'未能启动，已返回漫游')
      console.error(error)
    }
    redraw()
  }
  $('#openRaid').onclick=()=>open('raid')
  $('#openRace').onclick=()=>open('race')
  return {
    startDive:()=>open('dive'),
    get current(){return current},
    get blocked(){
      if(current)return '请先结束'+names[current.id]+'，再切换校区'
      return document.querySelector('dialog[open]')||Object.values(modes).some(m=>m.busy)?'请先关闭当前面板':''
    },
    arrived(){
      if(!invited&&modes.race.invited){
        invited=true
        open('race')
      }
    }
  }
}
