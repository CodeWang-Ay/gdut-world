import {mergeVaults,warehouse} from '../../../packages/profile/vault.js'
import {preferenceMenu} from './preferenceMenu.js'
import {launchRaid,raidGuest} from './raidInstance.js'
import {indoorNames} from './raidInteriors.js'
import {newRaid,advanceRaid,interactRaid,nearby,bank,bonus,usePass,distance,value,capacity,limit} from './raidRules.js'
import {raidScene} from './raidScene.js'

const $=id=>document.getElementById(id)
const money=n=>n.toLocaleString('zh-CN')+' 分'
const colors=['#e0e6eb','#7ad4ff','#ffcf68','#ff776b']
const storageKey='gdut.raid.v1'
function load(){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey))
    if(data?.items&&[data.total,data.best,data.wins].every(Number.isFinite))return data
  }catch{}
  return {items:{},total:0,wins:0,best:0}
}
function row(parent,label,amount,color){
  const line=document.createElement('div')
  line.className='raidLine'
  for(const text of [label,amount]){
    const span=document.createElement('span')
    span.textContent=text;line.append(span)
  }
  line.style.color=color
  parent.append(line)
  return line
}
function radar(run,p){
  const c=$('raidRadar').getContext('2d')
  c.clearRect(0,0,320,260)
  const scale=(p.ground>.8||run.boxes.some(b=>b.kind&&distance(b,p)<12))?5:1
  const px=x=>160+(x-p.x)*scale,pz=z=>130+(z-p.z)*scale
  c.strokeStyle='#496071';c.lineWidth=9;c.strokeRect(px(1000),pz(451),248*scale,196*scale)
  c.fillStyle='#c8e1e9';c.font='bold 15px system-ui';c.textAlign='center'
  c.fillText('北 ↑     '+(scale===5?'室内近景':'校园街区'),160,20)
  c.fillText('◆ 箱    ● 巡逻    ◎ 撤离',160,250)
  function dot(o,color,r,ring=false){
    c.fillStyle=c.strokeStyle=color;c.lineWidth=3
    c.beginPath();c.arc(px(o.x),pz(o.z),r,0,Math.PI*2)
    if(ring)c.stroke()
    else c.fill()
  }
  for(const b of run.boxes)if(!b.open&&(!b.kind||scale===1||Math.abs(p.ground-b.ground)<.5))dot(b,b.hot?'#ff9643':'#ffd96a',4)
  for(const e of run.exits)dot(e,'#67ffd2',8,true)
  for(const g of run.guards){
    dot(g,'#ff393947',(g.chasing?28:g.director?17:13)*scale)
    dot(g,'#ff554c',6)
  }
  c.save()
  c.translate(160,130)
  c.rotate(-p.yaw);c.fillStyle='#fff';c.strokeStyle='#001625'
  c.beginPath();c.moveTo(0,-12);c.lineTo(9,10);c.lineTo(0,6);c.lineTo(-9,10);c.closePath();c.stroke();c.fill();c.restore()
}
export function campusRaid({world,stop,spawn,player,bike,allowed,message,markup,onReturn}){
  const dialog=$('raidDialog'),hud=$('raidHud'),details=$('raidDetails')
  const syncEntry=preferenceMenu(dialog)
  let run,models,tracking,away=false,confirmQuit=false,toExit=false,notice=0,unsaved=false
  // Keep the original gdut.raid.v1 save local to University Town. The other
  // totals travel with the launcher and must never be counted twice on return.
  const home='university-town'
  let vaults=mergeVaults({[home]:load()},raidGuest?.vault)
  const local=()=>vaults[home]??warehouse()
  function restoreVaults(incoming){
    vaults=mergeVaults(vaults,incoming)
  }
  function show(title,subtitle){
    stop()
    if(document.pointerLockElement)document.exitPointerLock()
    $('raidTitle').textContent=title
    $('raidSubtitle').textContent=subtitle
    $('raidEntry').hidden=!!run
    details.replaceChildren()
    const vault=warehouse(vaults)
    $('raidStats').textContent='六校已撤离 '+vault.wins+' 次　累计 '+money(vault.total)+'　最佳 '+money(vault.best)+(unsaved?' · 当前仅内存保存':'')
    const list=$('raidVault').querySelector('div')
    list.replaceChildren()
    for(const [name,count] of Object.entries(vault.items))row(list,name,'× '+count,'#edf7ff')
    if(!list.children.length)list.textContent='首次成功撤离后，战利品会保存在本机。'
    $('raidVault').open=false
    $('raidStart').textContent=run?'继续行动':'空包出发'
    confirmQuit=false
    $('raidBack').textContent=run?'放弃本局':'返回漫游'
    if(!dialog.open)dialog.showModal()
    $('raidStart').focus()
  }
  function open(){
    if(!allowed())return message('请先结束当前活动，再开始跑刀')
    show('逃离早八','广工跑刀　/　单人 · 15 分钟 · 6 格背包')
    details.innerHTML='<p><strong>01　搜箱</strong>　24 个室内箱、4 个路边箱。靠近按 E，橙箱更容易出大红。暂停可选追踪区域。</p><p><strong>02　甩掉主任</strong>　Shift 冲刺，B 骑车或下车。避开雷达红点，被抓或超时会丢失本局物资。</p><p><strong>03　赶校巴</strong>　带至少一件物资，步行进入绿圈，按 E 等待 5 秒。点方向箭头切换搜箱与撤离。</p>'
  }
  function start(){
    dialog.close()
    if(!raidGuest){
      away=true
      launchRaid(markup,$('raidSpawn').value,vaults,(result,failed)=>{
        away=false
        if(result)restoreVaults(result)
        onReturn()
        if(failed)message('跑刀场景加载失败，已返回漫游')
      })
      return
    }
    run=newRaid(Math.random,$('raidSpawn').value)
    tracking=''
    spawn(run.spawn)
    toExit=false;notice=0
    models=raidScene(world.scene,run)
    models.update(player())
    document.body.classList.add('raiding')
    hud.hidden=false;$('raidFind').hidden=true
    $('game').focus({preventScroll:true})
    update(0,false)
  }
  function pause(){
    if(!run||dialog.open)return
    show('背包　'+run.bag.length+' / '+capacity,'本局 '+money(value(run.bag))+'　·　计时与追捕已暂停')
    const routes=document.createElement('div')
    routes.className='raidRoutes'
    for(const [kind,name] of Object.entries({'':'最近',...indoorNames})){
      const button=document.createElement('button')
      const count=run.boxes.filter(b=>!b.open&&(!kind||b.kind===kind)).length
      button.textContent=name+' '+count
      button.disabled=!count
      button.setAttribute('aria-pressed',String(!toExit&&tracking===kind))
      button.onclick=()=>{tracking=kind;toExit=false;resume()}
      routes.append(button)
    }
    details.append('追踪物资 · 剩余箱数',routes)
    if(!run.bag.length)details.append('空空如也，去找金色物资箱吧。')
    for(const [i,item] of run.bag.entries()){
      const line=row(details,item.name,money(item.value),colors[item.tier])
      if(item.name==='早八免点名卡'&&!run.pass){
        const use=document.createElement('button')
        use.textContent='免查 10 秒'
        use.onclick=()=>{
          if(usePass(run,i)){
            if(!run.bag.length)toExit=false
            resume()
          }
        }
        line.append(use)
      }
      const drop=document.createElement('button')
      drop.textContent='丢弃'
      drop.onclick=()=>{
        run.bag.splice(i,1)
        if(!run.bag.length){toExit=false;run.job=null}
        dialog.close();pause()
      }
      line.append(drop)
    }
  }
  function finish(win,reason){
    const bag=run.bag
    if(win){
      vaults[home]=bank(local(),bag)
      try{localStorage.setItem(storageKey,JSON.stringify(local()));unsaved=false}catch{unsaved=true}
    }
    models.dispose();models=null;run=null
    document.body.classList.remove('raiding')
    hud.hidden=true
    show(win?'撤离成功':'本局未撤离',reason)
    details.textContent=(win?'已入库 +':'本局损失 ')+money(value(bag))
    for(const item of bag)row(details,item.name,money(item.value),colors[item.tier])
    $('raidStart').textContent='再跑一局'
  }
  function resume(){
    dialog.close();$('game').focus({preventScroll:true})
  }
  function enter(){
    $('raidSpawn').value=raidGuest.entry
    syncEntry()
    start()
  }
  dialog.oncancel=e=>{
    e.preventDefault()
    resume()
  }
  dialog.onclose=()=>{
    if(dialog.open||away||run)return
    if(raidGuest){
      world.renderer.dispose()
      world.renderer.forceContextLoss()
      raidGuest.exit(vaults)
    }else onReturn()
  }
  $('openRaid').onclick=open
  $('raidStart').onclick=()=>run?resume():start()
  $('raidBack').onclick=()=>{
    if(!run)return resume()
    if(confirmQuit)return finish(false,'主动放弃，战利品未带出')
    confirmQuit=true
    $('raidBack').textContent='确认放弃'
  }
  $('raidPause').onclick=$('raidBag').onclick=pause
  $('raidTarget').onclick=()=>{toExit=!toExit}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  function action(show){
    const target=nearby(run,player())
    if(bike())return show('下车',bikeOff)
    if(!target)return false
    const name=target.exit?'撤离 · '+target.exit:(target.hot?'搜索橙箱':'搜索物资箱')+(target.kind?' · '+target.place:'')
    show(run.job?name+' '+run.job.left.toFixed(1)+' 秒':name,()=>{
      const note=interactRaid(run,player())
      if(note)message(note)
    })
    return true
  }
  function bikeOff(){$('bike').click()}
  const canStep=(x,z)=>Math.abs(world.campus.walkHeight(x,z,0)??Infinity)<.6
  function update(dt,sprint){
    if(!run||dialog.open)return
    const p=player()
    const event=advanceRaid(run,p,dt,{bike:bike(),sprint:sprint&&!bike(),canStep})
    if(event?.loss)return finish(false,event.loss)
    if(event?.win)return finish(true,event.win)
    if(event?.note)message(event.note)
    if(event?.item){
      const item=event.item
      notice=run.elapsed+3
      $('raidFind').style.color=colors[item.tier]
      $('raidFind').textContent=(item.tier===3?'大红！ ':'')+item.name+'　+'+money(item.value)
      if(run.bag.length===capacity)toExit=true
    }
    $('raidFind').hidden=run.elapsed>=notice
    const left=Math.ceil(limit-run.elapsed)
    $('raidTime').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
    $('raidBag').textContent='背包 '+run.bag.length+'/6 · '+money(value(run.bag))
    $('raidEnergy').style.width=run.stamina+'%'
    $('raidProgress').hidden=!run.job
    if(run.job)$('raidProgress').value=1-run.job.left/run.job.duration
    if(tracking&&!run.boxes.some(b=>!b.open&&b.kind===tracking))tracking=''
    const choices=run.boxes.filter(b=>!b.open&&(!tracking||b.kind===tracking))
    const exits=toExit||!choices.length
    const cost=b=>distance(p,b)+Math.abs((b.ground??0)-p.ground)*5
    const target=(exits?run.exits:choices).reduce((a,b)=>cost(a)<cost(b)?a:b)
    const delta=(target.ground??0)-p.ground
    const floor=distance(target,p)>55||Math.abs(delta)<1?'':delta>0?' · 上楼':' · 下楼'
    $('raidRoute').textContent=(target.exit||target.place+(target.hot?' 橙箱':' 黄箱'))+' · '+Math.round(distance(target,p))+' m'+floor
    $('raidArrow').style.transform='rotate('+(Math.atan2(target.x-p.x,p.z-target.z)+p.yaw)+'rad)'
    const threat=run.guards.filter(g=>g.chasing).sort((a,b)=>distance(a,p)-distance(b,p))[0]
    hud.classList.toggle('hot',!!threat)
    $('raidAlert').textContent=threat?(threat.director?'教导主任':'保安')+'追来了！ '+Math.ceil(distance(threat,p))+' m · '+(bike()?'按 2 换高速挡':'B 骑车快跑'):
      run.pass?'免点名卡生效 · '+Math.ceil(run.pass)+' 秒':
      run.exhausted?'体力不足 · 松开冲刺恢复':bonus(run)?'双倍学分！剩余 '+Math.ceil(run.eventAt+45-run.elapsed)+' 秒':
      run.alarm?'开箱声引起注意 · '+Math.ceil(run.alarm)+' 秒':bike()?'B 下车再搜箱或撤离':'E 互动　B 单车　Esc 背包'
    radar(run,p);models.update(p)
  }
  return {open,enter,pause,update,action,restoreVaults,get vaults(){return vaults},get active(){return !!run},get blocked(){return away||dialog.open},get tired(){return run?.exhausted}}
}
