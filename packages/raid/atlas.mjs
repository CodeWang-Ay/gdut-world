import {findCampus} from '../travel/campuses.js'
import {maps,campusRound,nearby} from './maps.mjs'
import {raidModels} from './models.js'
import {advanceRaid,interactRaid,bonus,usePass,distance,value,capacity,limit} from './rules.js'

const $=id=>document.getElementById(id)
const money=n=>n.toLocaleString('zh-CN')+' 分'
const colors=['#fff','#82d5ff','#ffda7a','#ff9584']
function put(id,text){
  if($(id).textContent!==text)$(id).textContent=text
}
function row(parent,label,amount,tier){
  const line=document.createElement('div')
  line.className='raidLine'
  if(tier!=null)line.dataset.tier=tier
  for(const text of [label,amount]){
    const span=document.createElement('span')
    span.textContent=text
    line.append(span)
  }
  parent.append(line)
  return line
}
function button(parent,text,click){
  const el=document.createElement('button')
  el.textContent=text
  el.onclick=click
  parent.append(el)
  return el
}

// North-up local radar. The external compass remains useful for distant targets.
function radar(c,run,p,target){
  const scale=target.kind&&distance(target,p)<25?4:1.28
  c.clearRect(0,0,300,300)
  c.save()
  c.translate(150,150)
  c.strokeStyle='#ffffff2e'
  c.lineWidth=1.6
  for(const r of [48,96,142]){
    c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke()
  }
  c.beginPath();c.moveTo(0,-112);c.lineTo(0,142);c.moveTo(-142,0);c.lineTo(142,0);c.stroke()
  c.fillStyle='#d3ece5';c.font='bold 24px system-ui';c.textAlign='center';c.fillText('N',0,-118)
  function dot(obj,color,r,ring=false){
    const x=(obj.x-p.x)*scale,z=(obj.z-p.z)*scale
    c.fillStyle=c.strokeStyle=color;c.lineWidth=4
    c.beginPath();c.arc(x,z,r,0,2*Math.PI)
    if(ring)c.stroke()
    else c.fill()
  }
  for(const box of run.boxes){
    if(box.open||box.kind&&Math.abs(p.ground-box.ground)>1)continue
    dot(box,box.hot?'#ff9345':'#ffda75',box===target?9:6)
  }
  for(const exit of run.exits)dot(exit,'#71ffd1',10,true)
  for(const g of run.guards){
    dot(g,'#fb514b44',(g.chasing?30:g.director?17:13)*scale)
    dot(g,'#ff6057',7)
  }
  c.rotate(-p.yaw)
  c.fillStyle='#fff';c.strokeStyle='#06202e';c.lineWidth=3
  c.beginPath();c.moveTo(0,-18);c.lineTo(12,12);c.lineTo(0,7);c.lineTo(-12,12);c.closePath();c.fill();c.stroke()
  c.restore()
}

export function createRaid(ctx){
  const {campusId,scene,walker,redraw,tip}=ctx
  const map=maps[campusId],dialog=$('raidDialog'),hud=$('raidHud'),details=$('raidDetails')
  const action=$('raidAction'),actionText=action.querySelector('span'),start=$('raidStart'),back=$('raidBack')
  const spawn=$('raidSpawn'),compass=$('raidTarget'),canvas=$('raidRadar').getContext('2d')
  let run,models,session=false,tracking=null,toExit=false,notice=0,unsaved=false
  put('raidCampus',findCampus(campusId).name+'校区')
  for(const id of map.entries)spawn.add(new Option(map.caches.find(c=>c[0]===id)[1],id))
  spawn.add(new Option('随机出发','random'))

  function show(title,subtitle){
    walker.release()
    put('raidTitle',title)
    put('raidSubtitle',subtitle)
    details.replaceChildren()
    $('raidEntry').hidden=!!run
    const vault=ctx.vault()
    put('raidStats','已撤离 '+vault.wins+' 次 · 累计 '+money(vault.total)+(unsaved?' · 本次有效':''))
    const list=$('raidVault').querySelector('div')
    list.replaceChildren()
    row(list,'单局最佳',money(vault.best))
    for(const [name,count] of Object.entries(vault.items))row(list,name,'× '+count)
    $('raidVault').open=false
    start.textContent=run?'继续行动':session?'再跑一局':'空包出发'
    back.classList.remove('confirm')
    back.textContent=run?'放弃本局':'返回漫游'
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    start.focus({preventScroll:true})
  }
  function open(){
    show('逃离早八','单人搜撤 · 15 分钟 · 6 格背包')
    for(const [title,text] of [
      ['搜箱','靠近后按 E 或点搜索。全校 '+map.caches.length+' 个箱子，橙箱有机会开出「'+map.souvenir+'」。'],
      ['避开巡逻','雷达红点是巡逻员。按 Shift 冲刺，B 骑车或下车。被抓、超时都会失去本局物资。'],
      ['赶校巴','带上物资，点方向箭头找最近的撤离点。下车进入绿圈，按 E 等待 5 秒即可入库。']
    ]){
      const p=document.createElement('p'),b=document.createElement('b')
      b.textContent=title;p.append(b,text);details.append(p)
    }
  }
  function resume(){
    dialog.close()
    $('viewport').focus({preventScroll:true})
    redraw()
  }
  function begin(){
    if(!session){
      ctx.begin()
      session=true
    }
    // Clear any bicycle parked in the previous run before sampling the floors.
    walker.vehicles.reset()
    run=campusRound(campusId,walker.nav,walker.stops,spawn.value)
    walker.arrival('gate',run.spawn)
    models=raidModels(scene,run)
    tracking=null;toExit=false;notice=0
    hud.hidden=false
    resume()
    frame(0,walker.position,null,{})
  }
  function pause(){
    if(!run)return
    show('背包　'+run.bag.length+' / '+capacity,'本局 '+money(value(run.bag))+' · 计时与追捕已暂停')
    details.append('选择追踪目标')
    const routes=document.createElement('div')
    routes.className='raidRoutes'
    details.append(routes)
    const choices=run.boxes.filter(b=>!b.open)
    function track(text,box,exit){
      const b=button(routes,text,()=>{tracking=box;toExit=exit;resume()})
      b.setAttribute('aria-pressed',String(toExit===exit&&tracking===box))
    }
    if(choices.length)track('最近物资',null,false)
    track('就近撤离',null,true)
    for(const b of choices)track((b.hot?'◆ ':'')+b.place,b,false)
    if(!run.bag.length)details.append('背包里还没有物资。')
    for(const [i,item] of run.bag.entries()){
      const line=row(details,item.name,money(item.value),item.tier)
      if(item.name==='早八免点名卡'&&!run.pass)button(line,'免查 10 秒',()=>{
        if(usePass(run,i)){
          if(!run.bag.length)toExit=false
          resume()
        }
      })
      button(line,'丢弃',()=>{
        run.bag.splice(i,1)
        if(!run.bag.length){
          toExit=false
          if(run.job?.target.exit)run.job=null
        }
        pause()
      })
    }
  }
  function finish(win,reason){
    const {bag}=run
    if(win)unsaved=ctx.bankItems(bag)===false
    models.dispose();models=null;run=null
    hud.hidden=true
    show(win?'撤离成功':'本局未撤离',reason)
    details.textContent=(win?'已入库 +':'本局损失 ')+money(value(bag))
    for(const item of bag)row(details,item.name,money(item.value),item.tier)
  }
  function leave(){
    resume()
    if(session){
      session=false
      ctx.finish()
    }
  }
  function interact(){
    if(!run||dialog.open)return
    if(walker.rides.kind)walker.transport('bike')
    else{
      const note=interactRaid(run,walker.position)
      if(note)tip(note)
    }
    redraw()
  }
  start.onclick=()=>run?resume():begin()
  back.onclick=()=>{
    if(!run)return leave()
    if(back.classList.contains('confirm'))return finish(false,'主动放弃，战利品未带出')
    back.classList.add('confirm')
    back.textContent='确认放弃'
  }
  dialog.oncancel=e=>{e.preventDefault();if(run)resume();else leave()}
  $('raidBag').onclick=pause
  compass.onclick=()=>{tracking=null;toExit=!toExit}
  action.onclick=interact
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&run&&!dialog.open)pause()})
  function key(event){
    if(!run||dialog.open)return false
    if(event.code!=='Escape'&&event.code!=='KeyE')return false
    if(!event.repeat){
      if(event.code==='Escape')pause()
      else interact()
    }
    return true
  }
  function frame(dt,p,camera,input){
    if(!run||dialog.open||input.frozen)return
    const bike=walker.rides.kind==='bike'
    const event=advanceRaid(run,p,dt,{bike,sprint:!bike&&input.boost&&!!(input.ahead||input.side)})
    if(event?.loss)return finish(false,event.loss)
    if(event?.win)return finish(true,event.win)
    if(event?.note)tip(event.note)
    if(event?.item){
      const item=event.item
      notice=run.elapsed+3
      $('raidFind').style.color=colors[item.tier]
      put('raidFind',(item.tier===3?'大红！ ':'')+item.name+'　+'+money(item.value))
      if(tracking?.open)tracking=null
      if(run.bag.length===1||run.bag.length===capacity){toExit=true;tracking=null}
    }
    const here=nearby(run,p)
    action.hidden=!here
    if(here){
      const label=bike?'先下车':here.exit?'撤离':here.hot?'搜索橙箱':'搜索物资箱'
      const text=label+(run.job?' · '+run.job.left.toFixed(1)+' 秒':'')
      if(actionText.textContent!==text)actionText.textContent=text
      action.classList.toggle('exit',!!here.exit)
    }
    $('raidProgress').hidden=!run.job
    if(run.job)$('raidProgress').value=1-run.job.left/run.job.duration
    $('raidFind').hidden=run.elapsed>=notice||!!here
    const left=Math.ceil(limit-run.elapsed)
    put('raidTime',String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'))
    put('raidBag','背包 '+run.bag.length+'/'+capacity+' · '+money(value(run.bag)))
    $('raidEnergy').style.width=run.stamina+'%'
    const choices=run.boxes.filter(b=>!b.open)
    const cost=b=>distance(p,b)+Math.abs(b.ground-p.ground)*5
    const target=tracking??(toExit||!choices.length?run.exits:choices).reduce((a,b)=>cost(a)<cost(b)?a:b)
    const delta=target.ground-p.ground
    const floor=distance(target,p)>55||Math.abs(delta)<1?'':delta>0?' · 上楼':' · 下楼'
    compass.classList.toggle('exit',!!target.exit)
    put('raidMode',target.exit?'撤离 · 点按找物资':'搜箱 · 点按找撤离点')
    put('raidRoute',(target.exit||target.place)+' · '+Math.round(distance(target,p))+' m'+floor)
    $('raidArrow').style.transform='rotate('+(Math.atan2(target.x-p.x,p.z-target.z)+p.yaw)+'rad)'
    const threat=run.guards.filter(g=>g.chasing).sort((a,b)=>distance(a,p)-distance(b,p))[0]
    hud.classList.toggle('hot',!!threat)
    put('raidAlert',threat?(threat.director?'教导主任':'保安')+'追来了！ '+Math.ceil(distance(threat,p))+' m':
      run.pass?'免点名卡生效 · '+Math.ceil(run.pass)+' 秒':
      run.exhausted?'体力不足 · 松开冲刺恢复':bonus(run)?'双倍学分 · 剩余 '+Math.ceil(run.eventAt+45-run.elapsed)+' 秒':
      run.alarm?'开箱声引起注意 · '+Math.ceil(run.alarm)+' 秒':bike?'下车再搜箱或撤离':'点背包暂停或选择目标')
    radar(canvas,run,p,target)
    models.update(p)
  }
  return {open,key,frame,get active(){return session},get busy(){return dialog.open},
    get frozen(){return !run||dialog.open},get tired(){return !!run?.exhausted},allowRide:true}
}
