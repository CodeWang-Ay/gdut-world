import {roamStore} from './raidInstance.js'
// A visit is never moved or put in a vehicle by the guide. Each stop can
// be completed by playing, or read without leaving the current viewpoint.
const stops=[
  {action:'walk',title:'在校园里走几步',amount:.35,
    desktop:'按 W A S D 或方向键移动，按住 Shift 奔跑。',
    touch:'推动左下角的摇杆移动，推到边缘就能奔跑。',touchTarget:'stick',
    phone:'左手推摇杆移动，右手轻点「加速」切换速度，长按可临时加速。'},
  {action:'look',title:'转身看看周围',amount:32,
    desktop:'按住鼠标左键拖动画面，环顾四周。靠近门或座椅时按 E 交互。',
    touch:'右手拖动画面转向，左手可以同时移动。靠近门或座椅时点金色按钮。'},
  {action:'map',title:'找一找图书馆',target:'map',
    desktop:'按 M 搜索“图书馆”，选地点可直达。想跟着金色箭头走，按 R 选目的地。',
    touch:'点左上角地点或小地图，搜索“图书馆”。选择「沿路导航」跟随金色箭头。'},
  {action:'ride',title:'沿校道骑行或开车',target:'bike',
    desktop:'走近路边的车按 E 上车，空格刹车，按 E 下车。按 B 或 F 也能召唤自己的单车或汽车。',
    touch:'靠近车，点「骑上单车」或「驾驶」上车。点「下车」原地停放。也能点单车或汽车图标召车。',
    phone:'点右上角「•••」，选「单车」或「开车」召车。点「下车」原地停放。',phoneTarget:'phoneMore'},
  {action:'drone',title:'从空中看广工',target:'freeFly',
    desktop:'按 X 起飞，空格上升，Q 下降。再按 X 着陆。',
    touch:'在右上角的校区工具里点无人机起飞，用右侧箭头升降，双指缩放。再点无人机图标着陆。',
    phone:'从「•••」点「无人机」起飞，右侧箭头升降，双指缩放。再点无人机图标着陆。',phoneTarget:'phoneMore'},
  {action:'fireworks',title:'去看夜空里的校徽',target:'weather',
    desktop:'在室外按 N 切换到夜晚，抬头按 Y 放烟花。再按 Y 可停止。',
    touch:'在室外从校区工具打开天气菜单，选「夜晚」。抬头看向天空，再点菜单里的「放烟花」。',
    phone:'在室外点右上角「烟花」，镜头会自动抬起。点「停止烟花」回到漫游。',phoneTarget:'phoneFire'}
]
const seenKey='gdut.firstWalk.v1'
export function walkProgress(){
  let index=-1,total=0
  function go(next){
    index=next>=stops.length?-1:Math.max(0,next)
    total=0
  }
  return {
    get index(){return index},
    get step(){return stops[index]},
    start:()=>go(0),
    back:()=>go(index-1),
    next:()=>go(index+1),
    skip:()=>go(stops.length),
    observe(action,amount=1){
      const step=stops[index]
      if(step?.action!==action)return false
      total+=amount
      if(total<(step.amount??1))return false
      go(index+1)
      return true
    }
  }
}

export function walkthrough(message){
  const $=id=>document.getElementById(id)
  const card=$('firstWalk'),next=$('walkNext'),back=$('walkBack')
  const progress=walkProgress(),touch=matchMedia('(pointer:coarse), (max-width:850px)')
  const markers=stops.map(()=> $('walkLine').appendChild(document.createElement('i')))
  let target
  function show(){
    target?.classList.remove('walkTarget')
    const {index,step}=progress
    card.hidden=!step
    if(!step)return
    const mobile=touch.matches
    const phone=!!$('phoneMore')
    const id=phone&&step.phoneTarget||mobile&&step.touchTarget||step.target
    target=id?$(id):null
    if(id==='map')target=$('walkPlaces')
    if(id==='bike')target=document.querySelector('#playTools [data-action=bike]')
    if(target?.closest?.('#townOptions')&&!target.offsetWidth)target=$('townToggle')
    target?.classList.add('walkTarget')
    $('walkCount').textContent=(index+1)+' / '+stops.length
    $('walkTitle').textContent=step.title
    $('walkText').textContent=phone?step.phone||step.touch:mobile?step.touch:step.desktop
    markers.forEach((marker,i)=>marker.className=i===index?'here':i<index?'past':'')
    next.textContent=index===stops.length-1?'完成':'下一步'
    back.disabled=index===0
  }
  function advance(){
    show()
    if(!progress.step){
      try{roamStore.setItem(seenKey,'1')}catch{}
      $('game').focus({preventScroll:true})
    }
  }
  function start(){progress.start();show()}
  $('walkSkip').onclick=()=>{progress.skip();advance()}
  back.onclick=()=>{progress.back();show()}
  next.onclick=()=>{progress.next();advance()}
  $('replayWalk').onclick=()=>{
    $('settings').close()
    start()
    if(document.body.matches('.driving,.orbit,.resting,.free-flight'))
      message('回到步行模式后，将从第一步重新开始引导')
  }
  $('hints').addEventListener('change',()=>{
    if($('hints').value==='off'){progress.skip();show()}
  })
  touch.addEventListener('change',show)
  return {
    begin(){
      if(location.hash||$('hints').value==='off')return
      try{if(roamStore.getItem(seenKey))return}catch{}
      start()
    },
    observe(action,amount){
      if(progress.observe(action,amount))advance()
    },
    dismiss(){
      if(card.hidden)return false
      $('walkSkip').click()
      return true
    }
  }
}
