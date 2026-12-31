import QRCode from 'qrcode'
import {phoneShare} from './phone.js'
import {mobile} from '../packages/travel/mobile.js'
import {campuses, findCampus} from '../packages/travel/campuses.js'
import {channel, sameSite} from '../packages/travel/bridge.js'
import {sharedCampus, rideKind} from '../packages/profile/profile.js'
import {courseIds} from '../packages/profile/results.js'
import {warehouse} from '../packages/profile/vault.js'
import {journal} from '../packages/travel/storage.js'

const $ = selector => document.querySelector(selector)
const log = journal(() => localStorage)
const names = c => c.name + '校区'
const photo = c => 'gates/' + c.id + '.jpg'
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const targetOrigin = location.protocol === 'file:' ? '*' : location.origin
let session, selected, phase, waiting, timeout, noticeTimer

// Rotate the frame's containing block, so the game gets a real landscape
// viewport and the browser maps all gestures into that coordinate system.
let landscape = false
function updateViewport(ports = []) {
  const root = document.documentElement
  const rotate = landscape && innerWidth < innerHeight
  root.classList.toggle('rotate', rotate)
  root.classList.toggle('compact', (rotate || innerWidth > innerHeight) && Math.min(innerWidth, innerHeight) <= 520)
  if (!session) return
  const style = getComputedStyle(root)
  const inset = edge => parseFloat(style.getPropertyValue('--safe-' + edge)) || 0
  const safe = {top:inset('top'), right:inset('right'), bottom:inset('bottom'), left:inset('left')}
  send('viewport', {landscape, safe, switchLabel:$('#switch span').textContent}, ports)
}
if (mobile) {
  document.documentElement.classList.add('mobile')
  addEventListener('resize', () => updateViewport())
}

function phoneAction(type) {
  if (!mobile || phase !== 'play') return
  if (type === 'menu') openMenu()
  else if (type === 'home') travel('home')
  else if (type === 'landscape') {
    landscape = !landscape
    updateViewport()
  }
}

// WebKit can attribute a tap-triggered postMessage to the outer window.
// Transfer a dedicated port during the verified campus handshake instead.
function connectPhone(current) {
  const {port1, port2} = new MessageChannel()
  current.phone = port1
  port1.onmessage = ({data}) => {
    if (session === current) phoneAction(data)
  }
  updateViewport([port2])
}

const stops = campuses.map(c => {
  const button = document.createElement('button')
  button.className = 'stop'
  button.dataset.id = c.id
  button.innerHTML = '<img alt=""><span></span><small hidden></small>'
  button.querySelector('img').src = photo(c)
  button.querySelector('span').textContent = c.name
  button.onclick = () => select(c)
  $('#stops').append(button)
  return button
})

function select(c) {
  selected = c
  for (const [i,b] of stops.entries()) b.setAttribute('aria-pressed', String(c === campuses[i]))
  const img = $('#backdrop')
  img.classList.remove('enter')
  img.onload = () => img.classList.add('enter')
  img.src = photo(c)
  $('#name').textContent = names(c)
  $('#english').textContent = c.english + ' Campus'
  $('#area').textContent = c.area
  $('#sites').textContent = c.sites
  $('#gate span').textContent = session ? '乘车到' + c.gate : '从' + c.gate + '出发'
  $('#watchOpening').title = '观看' + names(c) + '开场'
  const drive = session?.ride && sharedCampus(c.id) && c !== session.campus
  $('#drive').hidden = !drive
  $('#gate').classList.toggle('primary', !drive)
  $('#drive span').textContent = (drive && session.ride === 'bike' ? '骑行到' : '开车到') + c.gate
  $('#resume').hidden = !log.position(c.id)
  $('#resume').title = '回到' + c.name + '上次的步行位置'
  document.title = names(c) + ' · 地球 Online · 广工'
}
function cycle(step) {
  const i = campuses.indexOf(selected)
  const next = campuses[(i + step + campuses.length) % campuses.length]
  select(next === session?.campus ? campuses[(i + step*2 + campuses.length) % campuses.length] : next)
}

function choose(campus) {
  $('#notice').hidden = true
  const here = session?.campus
  if (mobile && !here) {
    landscape = false
    updateViewport()
  }
  phase = 'choose'
  $('#chooser').hidden = false
  $('#game').inert = true
  $('#game').hidden = !here
  $('#journey').hidden = true
  $('#record').hidden = !!here
  $('#watchOpening').hidden = !!here
  $('#back').hidden = $('#from').hidden = !here
  $('#chooseTitle').textContent = here ? '选择下一站' : '选择校区'
  if (here) {
    $('#from span').textContent = '从' + names(here) + (session.ride === 'bike' ? '骑行出发' : session.ride ? '自驾出发' : '出发')
    $('#from use').setAttribute('href','#'+(session.ride || 'bus'))
    $('#back span').textContent = '返回' + here.name
  } else {
    const visits = campuses.filter(c => log.visited(c.id)).length
    $('#record').innerHTML = '足迹 <b>' + visits + ' / ' + campuses.length + '</b>　挑战成绩 ›'
  }
  for (const [i,b] of stops.entries()) {
    const c = campuses[i], tag = b.querySelector('small')
    b.disabled = c === here
    tag.hidden = !log.visited(c.id)
    tag.textContent = c === here ? '本站' : '已到访'
  }
  select(campus)
  if (here) $('#back').focus({preventScroll:true})
  window.scrollTo(0,0)
}
function openMenu() {
  if (phase === 'play') travel('menu')
}
function play() {
  phase = 'play'
  $('.bar').hidden = false
  $('#journey').hidden = $('#chooser').hidden = true
  $('#game').hidden = $('#game').inert = false
  document.title = names(session.campus) + ' · 地球 Online · 广工'
  session.frame.focus()
}
function notify(text) {
  clearTimeout(noticeTimer)
  $('#notice').textContent = text
  $('#notice').hidden = false
  noticeTimer = setTimeout(() => $('#notice').hidden = true, 3800)
}
function send(type, data = {}, ports = []) {
  session.frame.contentWindow.postMessage({channel, type, ...data}, targetOrigin, ports)
}
function unload() {
  clearTimeout(timeout)
  waiting = null
  session?.phone?.close()
  session?.frame.remove()
  session = null
}
function home() {
  const campus = session?.campus || selected
  unload()
  choose(campus)
}
function resetRoad() {
  const road = $('.road')
  road.removeAttribute('aria-valuenow')
  road.style.removeProperty('--progress')
}
const loadErrors = {
  network:'网络连接中断，请检查网络后重试。',
  timeout:'校园资源加载超时，请检查网络后重试。',
  sceneTimeout:'校园场景启动超时，请关闭其他占用较多内存的页面后重试。',
  resource:'校园资源缺失或损坏，请重新加载。',
  origin:'当前网址无法启动游戏，请从正式发布的链接进入。',
  script:'游戏程序加载失败，请刷新页面后重试。',
  scene:'校园场景初始化失败，请重新加载。',
  webgl:'浏览器无法启动 WebGL 2，请检查硬件加速设置或更换浏览器。'
}
function fail(reason) {
  const {mode, from, ride} = session
  unload()
  phase = 'failed'
  $('#status').textContent = Object.hasOwn(loadErrors, reason) ? loadErrors[reason] : '校园加载失败，请重新加载。'
  resetRoad()
  $('.road').setAttribute('aria-hidden','true')
  $('#retry').hidden = false
  $('#retry').onclick = () => {
    if (phase === 'failed') start(mode, from, ride)
  }
  $('#retry').focus({preventScroll:true})
}
// Allow a slow transfer to finish. Only fresh bytes, completed assets and
// transitions to a new startup phase extend the two-minute idle limit.
function watchLoad(step) {
  session.step = step
  clearTimeout(timeout)
  const building = step === 'scene' || step === 'render'
  timeout = setTimeout(() => fail(building ? 'sceneTimeout' : 'timeout'), 120000)
}
function loadProgress({done, total, loaded = 0, bytes = 0, attempt = 1}) {
  if (session.step === 'scene' || session.step === 'render') return
  if (!(total > 0 && done >= 0 && done <= total && loaded >= 0)) return
  const complete = done === total
  if (session.step === 'page' || done > session.done || loaded > session.loaded) {
    session.done = Math.max(session.done, done)
    session.loaded = Math.max(session.loaded, loaded)
    watchLoad(complete ? 'scene' : 'download')
  }
  const fraction = bytes > 0 ? loaded / bytes : done / total
  const percent = complete ? 100 : Math.min(99, Math.floor(fraction * 100))
  const road = $('.road')
  road.style.setProperty('--progress', String(percent / 100))
  road.setAttribute('aria-valuenow', percent)
  const label = attempt > 1 ? '正在重试下载' : '正在下载校园资源'
  const text = complete ? '正在构建' + names(session.campus) + '场景…' :
    label + '　' + percent + '% · ' + done + '/' + total
  if ($('#status').textContent !== text) $('#status').textContent = text
}
function start(mode, from = session?.campus, ride = mode === 'drive' ? session?.ride : null) {
  $('#notice').hidden = true
  if (mode === 'drive' && (!ride || !sharedCampus(selected.id))) mode = 'gate'
  unload()
  phase = 'loading'
  const c = selected
  const frame = document.createElement('iframe')
  frame.title = names(c)
  const useMobile = mobile && /^https?:$/.test(location.protocol)
  frame.src = (useMobile ? 'mobile/' : 'campuses/') + c.id + '.html?shuttle=1'
  frame.allow = 'fullscreen; clipboard-write'
  frame.onerror = () => {
    if (frame === session?.frame && phase === 'loading') fail(location.protocol === 'file:' ? 'resource' : 'network')
  }
  session = {campus:c, frame, mode, from, ride, started:performance.now(), done:0, loaded:0}
  $('.bar').hidden = mode === 'opening'
  $('#game').hidden = false
  $('#game').inert = $('#chooser').hidden = true
  $('#journey').dataset.vehicle = ride || 'bus'
  $('.road').removeAttribute('aria-hidden')
  resetRoad()
  $('#retry').hidden = true
  $('#journey').hidden = false
  $('#station').hidden = true
  $('#current').textContent = names(c)
  $('#origin').hidden = $('#arrow').hidden = !from
  $('#origin').textContent = from?.name || ''
  $('#target').textContent = from ? c.name : names(c)
  $('#service').textContent = mode === 'drive' ? (ride === 'bike' ? '广工 · 跨校骑行' : '广工 · 跨校自驾') : from ? '广工 · 跨校区班车' : '地球 Online · 广工'
  $('#status').textContent = mode === 'resume' ? '正在返回上次的步行位置…' :
    mode === 'opening' ? '正在准备' + names(c) + '开场…' :
    mode === 'overview' ? '正在加载全校鸟瞰…' : '正在前往' + names(c) + c.gate + '…'
  if (useMobile) $('#status').textContent = '正在下载' + names(c) + '地图…'
  $('#cancel').focus({preventScroll:true})
  watchLoad('page')
  $('#stage').append(frame)
}

// Ask for a final snapshot before detaching the only running 3D scene.
// Blocking a departure leaves the player in the existing activity.
function travel(mode) {
  if (waiting || !['choose','play'].includes(phase)) return
  if (!session) return start(mode)
  waiting = mode
  send('leave')
  timeout = setTimeout(() => {
    waiting = null
    notify('当前校区没有响应，请稍后再试')
  },15000)
}
addEventListener('message', event => {
  if (!session || event.source !== session.frame.contentWindow || !sameSite(event) ||
      event.data?.channel !== channel) return
  const {type, near, position, reason} = event.data
  const {campus, mode} = session
  if (type === 'startup-error' && phase === 'loading') {
    fail(reason)
  } else if (type === 'load-progress' && phase === 'loading') {
    loadProgress(event.data)
  } else if (type === 'building' && phase === 'loading' && session.step === 'page') {
    watchLoad('download')
    $('#status').textContent = '正在启动' + names(campus) + '…'
  } else if (type === 'hello' && phase === 'loading' && session.step !== 'render') {
    watchLoad('render')
    $('#status').textContent = '正在绘制首帧…'
    if (mobile) connectPhone(session)
    const profile = sharedCampus(campus.id) ? log.profile() : undefined
    send('enter',{mode,state:mode === 'resume' ? log.position(campus.id) : null, profile, ride:session.ride})
  } else if (type === 'opening-shown' && mode === 'opening' && phase === 'loading') {
    clearTimeout(timeout)
    phase = 'opening'
    $('#journey').hidden = true
    $('#game').inert = false
    session.frame.focus()
  } else if (type === 'opening-cancel' && phase === 'opening') {
    home()
    $('#watchOpening').focus({preventScroll:true})
  } else if (type === 'failed') {
    if (phase === 'opening') {
      $('#game').inert = true
      $('#journey').hidden = false
    }
    fail(reason || 'scene')
  } else if (type === 'menu') {
    openMenu()
  } else if (type === 'home' || type === 'landscape') {
    phoneAction(type)
  } else if (type === 'blocked' && waiting) {
    clearTimeout(timeout)
    waiting = null
    play()
    notify(reason)
  } else if (['ready','position','depart'].includes(type)) {
    if (sharedCampus(campus.id)) {
      if (event.data.profile) log.sync(event.data.profile)
      session.ride = rideKind(event.data.ride)
    }
    log.record(campus.id, position)
    $('#station').hidden = !near
    $('#station').textContent = campus.gate + (session.ride ? '站 · 可跨校' : '站 · 可乘车')
    $('#switch use').setAttribute('href','#'+(session.ride || 'bus'))
    const label = session.ride ? '跨校出发' : near ? '乘坐校车' : '跨校区班车'
    const changed = $('#switch span').textContent !== label
    $('#switch span').textContent = label
    if (mobile && (type === 'ready' || changed)) updateViewport()
    if (type === 'ready' && (phase === 'loading' || phase === 'opening')) {
      clearTimeout(timeout)
      log.arrive(campus.id)
      if (!log.durable) notify('浏览器未允许保存，位置和游戏进度仅在本次漫游中保留')
      timeout = setTimeout(play, reduced.matches ? 0 : Math.max(0,700 - (performance.now()-session.started)))
    } else if (type === 'depart' && waiting) {
      if (waiting === 'menu') {
        waiting = null
        clearTimeout(timeout)
        choose(campuses[(campuses.indexOf(campus) + 1) % campuses.length])
      } else if (waiting === 'home') home()
      else start(waiting)
    }
  }
})

phoneShare(location).then(info => {
  if (!info) return
  const link = $('#phone a'), image = $('#phone img')
  link.href = link.textContent = info.url
  if (!info.lan) {
    $('#phoneHint').textContent = '用手机相机扫码，或在手机浏览器打开下方网址。'
    $('#phoneNote').textContent = '手机和电脑分别保存游戏进度。'
  }
  $('#mobile').onclick = async () => {
    if (!image.src && !image.hidden) {
      try {
        image.src = info.image || await QRCode.toDataURL(info.url, {scale:9, margin:4})
      } catch {
        image.hidden = true
        $('#phoneHint').textContent = '无法生成二维码，请在手机浏览器打开下方地址。'
      }
    }
    $('#phone').showModal()
  }
  $('#mobile').hidden = false
})

$('#record').onclick = () => {
  const {results,vaults}=log.profile(),total=warehouse(vaults)
  const rows=$('#resultRows')
  rows.replaceChildren()
  let points=0,completed=0
  for(const {id,name} of campuses){
    const record=results?.[id]??{},tracks=courseIds(id),stars=record[tracks[0]]??0
    points+=stars
    if(stars)completed++
    const all=tracks.reduce((sum,key)=>sum+(record[key]??0),0)
    const row=rows.insertRow()
    row.dataset.campus=id
    for(const value of [name,'★'.repeat(stars)+'☆'.repeat(3-stars),all+' / '+tracks.length*3,
      vaults?.[id]?.wins??0,record.dive==null?'—':record.dive.toFixed(2)+' m']){
      row.insertCell().textContent=value
    }
  }
  $('#seriesCount').textContent=(completed===6?'已完赛':completed+' / 6 站')+'　★ '+points+' / 18'
  $('#vaultCount').textContent='共享仓库　'+total.wins+' 次撤离 · '+total.total.toLocaleString('zh-CN')+' 学分'
  $('#results').showModal()
}
$('#closeResults').onclick=()=>$('#results').close()
$('#prev').onclick = () => cycle(-1)
$('#forward').onclick = () => cycle(1)
$('#back').onclick = play
$('#cancel').onclick = () => { unload(); choose(selected) }
$('#switch').onclick = openMenu
$('#watchOpening').onclick = () => travel('opening')
$('#home').onclick = () => travel('home')
for (const mode of ['gate','overview','resume','drive']) $('#'+mode).onclick = () => travel(mode)
addEventListener('keydown', event => {
  if (event.metaKey || event.altKey || event.ctrlKey || waiting || $('#results').open || $('#phone').open) return
  if (phase === 'choose') {
    if (event.key === 'Escape' && session) play()
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      cycle(event.key === 'ArrowLeft' ? -1 : 1)
      stops[campuses.indexOf(selected)].focus({preventScroll:true})
    }
  } else if (event.key === 'Escape' && (phase === 'loading' || phase === 'failed')) $('#cancel').click()
  else if (event.code === 'Digit9' && phase === 'play' && !event.repeat) openMenu()
})
choose(findCampus(location.hash.slice(1)) || log.last() || campuses[0])
