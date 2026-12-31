import {reportLap} from '../../../packages/profile/results.js'
import {roamStore} from './raidInstance.js'
import {cars,clockTime,tracks,countdown,validLap} from './raceRules.js'
import {selectedTrack} from './raceTracks.js'
import {createGhost} from './raceGhost.js'
import {raceGuide,sectorGates,starsFor,upcoming} from './raceCourse.js'
import {kilometers,projection,showMap,silhouette} from './raceMap.js'
import {finishes} from './vehicleFinish.js'

const $=id=>document.getElementById(id)
const prefix='gdut.race.v1.'
const memory=new Map()
function read(key){
  if(memory.has(key))return memory.get(key)
  try{return roamStore.getItem(prefix+key)}catch{return null}
}
function save(key,value){
  memory.set(key,String(value))
  try{roamStore.setItem(prefix+key,value);return true}catch{return false}
}
const offline=globalThis.location?.protocol==='file:'
const local=['localhost','127.0.0.1','[::1]'].includes(globalThis.location?.hostname)
const codePattern=/^[a-f0-9]{32}$/
function identity(){
  const stored=read('guest')
  if(codePattern.test(stored))return stored
  const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
  save('guest',key)
  return key
}
let secret
const requestError=(message,status)=>Object.assign(Error(message),{status})
async function request(path,data){
  const unavailable='赛事服务未连接'
  if(offline)throw Error('离线版不连接全校榜和好友赛')
  let response,body
  try{
    response=await fetch('/api/race/'+path,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...data,secret}),signal:AbortSignal.timeout(6000)})
    body=await response.json()
  }catch{throw Error(unavailable)}
  if(!response.ok)throw requestError(body.error||unavailable,response.status)
  return body
}
function link(room,track){
  const url=new URL(location.href)
  // A shared challenge opens independently, without a launcher handshake.
  if(url.searchParams.get('shuttle')==='1')url.searchParams.delete('shuttle')
  url.hash='ring-race'+(room?'?room='+room:'?track='+track)
  return url.href
}
async function copy(text){
  try{await navigator.clipboard.writeText(text);$('raceFeedback').textContent='已复制，可直接发给好友'}
  catch{$('raceCopy').hidden=false;$('raceCopy').value=text;$('raceCopy').select();$('raceFeedback').textContent='请复制下方内容'}
}
function poster(run,canvas){
  const card=document.createElement('canvas')
  card.width=1080;card.height=1280
  const ctx=card.getContext('2d'),scale=Math.max(1080/canvas.width,710/canvas.height)
  ctx.fillStyle='#0b1b26';ctx.fillRect(0,0,1080,1280)
  ctx.save();ctx.beginPath();ctx.rect(0,0,1080,710);ctx.clip()
  ctx.drawImage(canvas,(1080-canvas.width*scale)/2,(710-canvas.height*scale)/2,canvas.width*scale,canvas.height*scale)
  const shade=ctx.createLinearGradient(0,370,0,710)
  shade.addColorStop(0,'#0b1b2600');shade.addColorStop(1,'#0b1b26')
  ctx.fillStyle=shade;ctx.fillRect(0,370,1080,340);ctx.restore()
  function line(text,y,size,color='#f4fafb',width=946){
    ctx.fillStyle=color;ctx.font='bold '+size+'px system-ui';ctx.fillText(text,66,y,width)
  }
  const {track}=run
  line('GDUT    /    '+track.name+'     /     '+kilometers(track)+'     '+rating(run.stars),650,32,'#77edc2')
  line(run.title||'广工竞速俱乐部 · '+(run.stars===3?track.title:track.name),750,54)
  line(clockTime(run.ms),925,145,'#ffda76')
  line(run.nickname+'    /    '+finishes[run.car].name,1020,44)
  line(new Date().toLocaleDateString('zh-CN')+'     '+track.start+'出发 · '+run.gates.length+' 个检查点',1180,30,'#a9c2ce',630)
  ctx.beginPath()
  for(const path of projection(track,270,190,8).paths){
    ctx.moveTo(756+path[0][0],1035+path[0][1])
    for(const [x,z] of path)ctx.lineTo(756+x,1035+z)
  }
  ctx.strokeStyle='#77edc2';ctx.lineWidth=6;ctx.stroke()
  return card
}

const rating=n=>'★'.repeat(n)+'☆'.repeat(3-n)
const earned=id=>Math.max(0,Math.min(3,Number(read('stars.'+id))||0))
const scoreKey=(track,car)=>track.id==='ring'?car:track.id+'.'+car
const delta=ms=>(ms>0?'+':'')+(ms/1000).toFixed(2)+' s'
function prior(key){
  try{
    const data=JSON.parse(read('replay.'+key))
    if(data?.ms===Number(read('best.'+key)))return data
  }catch{}
}

export function racePanel({syncChoices=()=>{},campus,rides,launch,stop,message,capture,scene,player,marker,
  courses=tracks,courseMap}){
  secret??=identity()
  const dialog=$('race'),hud=$('raceHud'),go=$('raceGo'),name=$('raceName'),car=$('raceCar')
  const feedback=$('raceFeedback'),network=$('raceNetwork'),rows=$('raceRows')
  const model=$('raceModel'),period=$('racePeriod')
  let active,result,room='',friends=false,challenge,page=0,version=0,online=false,busy=false,expired=false,loading=false
  const campusId=courses[0].campusId
  const setting=key=>campusId?key+'.'+campusId:key
  const available=id=>campusId?courses.find(t=>t.id===id):selectedTrack(id)
  let recent=read(setting('recent'))||''
  name.value=read('nickname')||'车手'+secret.slice(0,4).toUpperCase()
  // Keep every leaderboard visible even when the player can't race that car.
  const entries=cars.map(id=>{
    const option=new Option(finishes[id].name,id)
    car.add(option)
    model.add(new Option(finishes[id].name,id))
    return option
  })
  car.value=cars.includes(read('car'))?read('car'):rides.car
  const ghost=$('raceGhost'),deadline=$('raceDeadline')
  ghost.onchange=()=>save('ghost',ghost.checked?'on':'off')
  let track=available(read(setting('track')))??courses[0]
  const bike=()=>track.id==='morning'||!!track.bike
  const vehicle=()=>bike()?'bike':car.value
  const buttons=courses.map(t=>{
    const button=document.createElement('button')
    button.setAttribute('data-track',t.id)
    button.onclick=()=>{
      if(busy||room||track===t)return
      select(t)
      choose(friends)
    }
    $('raceTracks').append(button)
    return button
  })
  function drawList(){
    let stars=0
    for(const [i,t] of courses.entries()){
      const n=earned(t.id),button=buttons[i]
      stars+=n
      button.setAttribute('aria-pressed',track===t)
      button.setAttribute('aria-label',t.name+'，'+kilometers(t)+'，已获 '+n+' 星')
      button.innerHTML=silhouette(t)+'<span><b>'+t.name+'</b><small>'+kilometers(t)+
        ' <i>'+rating(n)+'</i></small></span>'
    }
    $('raceStars').textContent='★ '+stars+' / '+courses.length*3
  }
  function best(){
    const key=scoreKey(track,vehicle()),ms=Number(read('best.'+key))
    $('raceBest').textContent=(bike()?'本机最佳':'车型最佳')+'　'+(ms?clockTime(ms):'暂无成绩')
    ghost.disabled=!ms||!prior(key)?.ghost
    ghost.checked=!ghost.disabled&&read('ghost')!=='off'
    $('ghostLabel').textContent=ghost.disabled?'刷新最佳解锁幽灵':'挑战最佳幽灵'
    ghost.title=ghost.disabled?'刷新本机最佳后可挑战自己的轨迹':'与同赛道、同车型的个人最佳轨迹竞速'
  }
  function select(t){
    if(t!==track){
      result=null
      $('raceResult').hidden=true
      track=t
    }
    const [silver,gold]=track.targets
    $('raceCarField').hidden=bike()
    $('raceBikeField').hidden=!bike()
    model.hidden=bike()
    syncChoices()
    const kind=bike()?'单车挑战':t.stops?'自由选路':t.id==='nanting'?'夜间冲刺':
      t.kind==='gate'?'校门冲刺':t.kind==='tour'?'技术计时':'单圈计时'
    $('raceType').textContent=kind+'　/　难度 '+t.difficulty+' 级'
    $('raceTrack').textContent=t.name
    $('raceSpecs').textContent=(t.stops?'参考 ':'')+kilometers(t)+'　·　'+(t.points.length-1)+' 个检查点'
    $('raceRoute').textContent=t.description
    $('raceTargets').textContent='★ 完赛　 ★★ '+silver+' 秒　 ★★★ '+gold+' 秒'+(bike()?'':'且无碰撞')+' · '+t.title
    $('raceRules').textContent=campusId?(bike()?'按 2 换高速挡，倒计时结束前到达终点。':'倒数结束后加速，沿黄色箭头依次通过检查点。')+
      ' 按 Esc 退赛，返回出发前的位置。':bike()?'按 2 换高速挡。两条支路任选，超时不计成绩。各档共用最快用时榜。':
      t.stops?'依次经过四个路标，路线自选。黄色箭头随你的位置重新规划，下车或取消导航会退赛。':
      '沿黄色箭头依次通过检查点。仅限公路行驶，下车、换车或切换导航会退赛。'
    showMap($('raceMap'),t,courseMap)
    drawList()
    best()
  }
  car.onchange=best
  function controls(){
    go.disabled=busy||loading||friends&&(!challenge||expired||!online)
    go.textContent=busy||loading?'准备中…':friends?(expired?'比赛已截止':challenge?'参加好友赛':room?'等待赛事信息':'请先创建好友赛'):
      result?'再跑一次':bike()?(campusId?'开始单车挑战':'骑车去上课'):online?'开始计时赛':'开始本机计时'
    for(const id of ['raceName','raceCar','raceDeadline','publicRace','friendRace','newRace','raceCreate','raceRecent','raceRefresh','racePrev','raceNext','racePeriod','raceModel'])
      $(id).disabled=busy
    for(const button of buttons)button.disabled=busy||!!room
    $('raceCreate').disabled=busy||offline
    syncChoices()
  }
  function displayBoard(data){
    const total=data.results[0]?.total??0
    for(const row of data.results){
      const el=document.createElement('div')
      if(row.mine)el.className='mine'
      for(const value of ['#'+row.place,row.nickname+(row.mine?' · 我':''),finishes[row.car].name,clockTime(row.ms)]){
        const span=document.createElement('span');span.textContent=value;el.append(span)
      }
      rows.append(el)
    }
    $('racePages').hidden=total<=20
    $('racePrev').hidden=page===0
    $('raceNext').hidden=(page+1)*20>=total
    $('racePage').textContent=(page+1)+' / '+Math.ceil(total/20)
    network.textContent=(local?'本机服务 · ':'')+(total?total+' 人完赛 · 每人取最快成绩':'暂无成绩，来争第一吧')+
      (period.value==='week'?' · 周一零点起（北京时间）':'')
  }
  async function board(){
    const seq=++version
    rows.replaceChildren()
    $('racePages').hidden=true
    $('raceFilters').hidden=offline||friends&&!room
    $('createRace').hidden=!friends||!!room
    $('raceRecent').hidden=!recent
    $('roomDetails').hidden=true
    $('publicRace').setAttribute('aria-pressed',!friends)
    $('friendRace').setAttribute('aria-pressed',friends)
    loading=!offline&&(!friends||!!room)
    challenge=null;expired=false;online=false;controls()
    if(friends&&!room){
      network.textContent=offline?'请使用联网版创建好友赛。':local?'本机链接仅适合同机测试。跨设备参赛请使用共同可访问的网址。':''
      return
    }
    network.textContent='正在读取排行榜…'
    try{
      const data=await request('board',{room,track:room?undefined:track.id,model:model.value,week:period.value==='week',page})
      if(seq!==version)return
      // Older servers still return the retired course for an invitation.
      if(room&&data.track==='tech')throw requestError('这场好友赛的赛道已下线，请新建比赛',410)
      if((data.track??'ring')!==track.id){
        const invited=room&&available(data.track)
        if(!invited)throw Error('赛事服务尚未支持该赛道')
        select(invited)
      }
      challenge=data.challenge
      if(challenge){
        save(setting('recent'),recent=room)
        expired=challenge.deadline<=data.now
        $('roomDetails').hidden=false
        $('roomLabel').textContent=challenge.title+' · '+track.name
        $('roomDeadline').textContent=(expired?'已截止 · ':'截止时间 · ')+new Date(challenge.deadline).toLocaleString('zh-CN')
      }
      displayBoard(data)
      online=true
    }catch(e){
      if(seq!==version)return
      if(room&&e.status===410){
        if(recent===room)save(setting('recent'),recent='')
        choose(true)
      }
      network.textContent=e.message+(friends?'':' · 成绩仅保存在本机')
    }
    if(seq===version){loading=false;controls()}
  }
  function choose(isFriend,code=''){
    friends=isFriend;room=code;page=0
    model.value='';period.value='all'
    feedback.textContent='';$('raceCopy').hidden=true
    board()
  }
  $('publicRace').onclick=()=>choose(false)
  $('friendRace').onclick=()=>choose(true,recent)
  $('newRace').onclick=()=>choose(true)
  $('raceRecent').onclick=()=>choose(true,recent)
  $('raceRefresh').onclick=board
  model.onchange=period.onchange=()=>{page=0;board()}
  $('racePrev').onclick=()=>{page--;board()}
  $('raceNext').onclick=()=>{page++;board()}
  $('inviteRace').onclick=async()=>{
    await copy(link(room,track.id))
    if(local)feedback.textContent+=' · 该地址仅在本机有效，跨设备请从共享网址打开比赛。'
  }
  $('raceCreate').onclick=async()=>{
    const title=$('raceRoomName').value.trim()
    if(!title){feedback.textContent='请先输入比赛名称';$('raceRoomName').focus();return}
    busy=true;controls()
    try{
      const data=await request('create',{title,track:track.id,hours:Number($('raceHours').value)})
      choose(true,data.code)
      feedback.textContent='已创建好友赛，复制邀请链接即可参赛。'
    }catch(e){feedback.textContent=e.message}
    finally{busy=false;controls()}
  }
  function show(){
    stop()
    for(const [i,id] of cars.entries()){
      const option=entries[i]
      option.disabled=!rides.canSelectCar(id)
      option.text=finishes[id].name+(option.disabled?' · 答题或集齐校徽解锁':'')
    }
    if(!rides.canSelectCar(car.value))car.value=rides.car
    document.exitPointerLock?.()
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    select(track)
  }
  function open(code,trackId){
    if(busy)return
    if(active){cancel();return}
    const requested=code===undefined&&available(trackId)
    if(requested&&requested!==track)select(requested)
    show()
    if(code!==undefined)choose(true,code)
    else if(trackId)choose(false)
    else board()
  }
  dialog.oncancel=e=>{if(busy)e.preventDefault()}
  $('raceClose').onclick=()=>{if(!busy)dialog.close()}
  if(!campusId)$('openRace').onclick=()=>open()
  function endRun(){
    if(active&&campus.goal===active.goal)campus.guide(null)
    active?.marker?.dispose()
    active?.ghost?.dispose()
    active?.restore?.()
    active=null;hud.hidden=true
    campus.driving.setRacing(false)
  }
  function cancel(){
    if(!active)return
    endRun()
    message('已退出计时赛，本圈不计成绩')
  }
  $('raceQuit').onclick=cancel
  function mounted(run){
    return run.car==='bike'?rides.kind==='bike':rides.kind==='car'&&rides.car===run.car
  }
  async function start(){
    if(busy||loading||go.disabled)return
    if(!bike()&&!rides.canSelectCar(car.value)){feedback.textContent='请先去车库答题或集齐金色校徽，或换一辆车参赛';return}
    const nickname=name.value.trim()
    if(!nickname||/[\p{Cc}\p{Cf}<>]/u.test(nickname)){name.focus();feedback.textContent='请输入参赛昵称';return}
    const key=scoreKey(track,vehicle())
    const run={car:vehicle(),nickname,room,track,key,title:challenge?.title,gates:[],
      sectors:sectorGates(track),splits:[],previous:prior(key),
      limit:bike()?(Number(deadline.value)||60)*1000:track.limitMs}
    busy=true;controls()
    try{
      if(online)run.id=(await request('start',{nickname,car:run.car,room,track:track.id})).id
    }catch(e){
      show();feedback.textContent=e.message+'，请刷新榜单后重试'
      return
    }finally{busy=false;controls()}
    save('nickname',nickname);save(setting('track'),track.id)
    if(!bike())save('car',run.car)
    result=null
    $('raceResult').hidden=true
    dialog.close()
    run.goal=raceGuide(track,p=>{
      const ms=Math.max(0,Math.round(performance.now()-run.start))
      run.gates.push([p.x,p.z,ms])
      const i=run.splits.length
      if(run.sectors[i]===run.gates.length){
        run.splits.push(ms)
        const previous=run.previous?.splits?.[i]
        $('raceSplit').textContent='S'+(i+1)+'  '+(previous?delta(ms-previous):clockTime(ms))
      }
    })
    campus.driving.setRacing(true)
    run.restore=launch(run.car,run.goal,track)
    active=run
    if(!mounted(run)){endRun();show();feedback.textContent='无法发车，请重试';return}
    run.marker=marker?.(scene)
    run.ghost=createGhost({scene,player,previous:ghost.checked?run.previous?.ghost:null,car:run.car})
    run.start=performance.now()+countdown
    hud.setAttribute('data-contact',false)
    hud.setAttribute('data-urgent',false)
    hud.hidden=false
    $('raceClock').textContent='3'
    $('raceProgress').textContent=track.name
    $('raceTurn').textContent=track.start
    $('raceSplit').textContent=''
  }
  go.onclick=start
  $('raceRestart').onclick=()=>{
    if(!active||busy)return
    stop();endRun()
    start()
  }
  async function submit(run){
    $('retryFinish').hidden=true
    $('uploadState').textContent='正在提交圈速…'
    try{
      await request('finish',{id:run.id,room:run.room,track:run.track.id,gates:run.gates})
      if(result!==run)return
      $('uploadState').textContent=run.room?'已提交好友赛':'已提交全校榜'
      if(room===run.room&&!busy)board()
    }catch(e){
      if(result!==run)return
      $('uploadState').textContent=e.message+' · 未上榜'
      $('retryFinish').hidden=false
    }
  }
  $('retryFinish').onclick=()=>submit(result)
  function finish(run){
    if(!validLap(run.car,run.gates,track.id)){endRun();message('检查点或速度异常，本次成绩无效');return}
    run.ms=run.gates.at(-1)[2]
    run.stars=starsFor(track,run.ms,rides.contact)
    reportLap(track.id,run.stars)
    const key='best.'+run.key,old=Number(read(key)),record=!old||run.ms<old
    let persisted=save('stars.'+track.id,Math.max(run.stars,earned(track.id)))
    if(record){
      const replay={ms:run.ms,splits:run.splits,ghost:run.ghost.finish(run.ms)}
      persisted=save(key,run.ms)&&persisted
      persisted=save('replay.'+run.key,JSON.stringify(replay))&&persisted
    }
    stop()
    if(run.marker)run.marker.show(track,run.gates.length,player())
    run.card=poster(run,capture())
    endRun()
    result=run
    $('raceResult').hidden=false
    $('raceScore').textContent=clockTime(run.ms)
    $('raceRecord').textContent=rating(run.stars)+'　'+(record?'刷新个人最佳':'完赛')+' · '+
      finishes[run.car].name+(run.stars===3?' · '+track.title:'')
    $('raceSectors').textContent=run.splits.map((ms,i)=>{
      const t=ms-(run.splits[i-1]??0)
      const old=run.previous?.splits
      const gap=old?' ('+delta(t-(old[i]-(old[i-1]??0)))+')':''
      return 'S'+(i+1)+' '+clockTime(t)+gap
    }).join('　')
    run.previous=null
    $('retryFinish').hidden=true
    $('uploadState').textContent='本机计时 · 未上榜'
    feedback.textContent=persisted?'':'浏览器禁止保存，本次成绩仅在当前页面有效'
    $('raceCopy').hidden=true
    page=0;model.value='';period.value='all'
    show()
    controls()
    if(run.id)submit(run)
  }
  $('racePoster').onclick=()=>{
    const a=document.createElement('a')
    a.href=result.card.toDataURL('image/png')
    a.download=(result.track.id==='ring'?'广工外环':result.track.name)+'-'+result.ms+'.png';a.click()
  }
  $('raceShare').onclick=async()=>{
    const text=result.nickname+' · '+(result.title||'广工竞速俱乐部')+' · '+result.track.name+' · '+finishes[result.car].name+' · '+clockTime(result.ms)
    const url=offline?'':link(result.room,result.track.id)
    if(navigator.share){
      try{
        const blob=await new Promise(resolve=>result.card.toBlob(resolve))
        const files=[new File([blob],'GDUT.png',{type:'image/png'})]
        await navigator.share({text,...(url?{url}:{}),...(navigator.canShare?.({files})?{files}:{})})
        return
      }catch(e){if(e.name==='AbortError')return}
    }
    await copy(text+' '+url)
  }
  function tick(){
    if(!active)return
    const elapsed=Math.round(performance.now()-active.start)
    const n=active.gates.length,total=track.points.length-1
    if(!mounted(active))return cancel()
    if((n===total?active.gates.at(-1)[2]:elapsed)>active.limit){
      stop();endRun();show()
      feedback.textContent=bike()?(campusId?'单车挑战超时，再试一次吧！':'点名结束，迟到啦！换条支路再试一次。'):'超过 30 分钟，本次未计入成绩'
      return
    }
    if(n===total)return finish(active)
    if(campus.goal!==active.goal)return cancel()
    active.marker?.show(track,n+1,player(),campus.path)
    active.ghost.tick(elapsed)
    if(elapsed<0){$('raceClock').textContent=Math.ceil(-elapsed/1000);return}
    $('raceClock').textContent=clockTime(bike()?active.limit-elapsed:elapsed)
    const contact=!bike()&&rides.contact
    hud.setAttribute('data-contact',!!contact)
    hud.setAttribute('data-urgent',bike()&&active.limit-elapsed<10000)
    const landmark=track.landmarks?.find(([point])=>point===track.points[n+1])?.[1]
    const status=bike()?(campusId?'单车倒计时':'点名倒计时'):track.labels?.[n+1]??(contact?'已碰撞':landmark??'检查点')
    $('raceProgress').textContent=status+' '+n+' / '+total
    const cue=upcoming(player?.(),campus.path,track.labels?.[n+1])
    $('raceTurn').textContent=track.id==='morning'&&n<2?'两条支路任选':cue||track.name
  }
  return {open,tick,cancel,get active(){return !!active},get blocked(){return busy||dialog.open||!!active&&performance.now()<active.start}}
}
