import {channel,sameSite} from '../travel/bridge.js'
import {gameIcons} from './icons.mjs'
import {overviewActions} from './phone-overview.js'

const $=selector=>document.querySelector(selector)
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
const isPressed=button=>button.getAttribute('aria-pressed')==='true'
const rotate='M5 8h14q2 0 2 2v4q0 2-2 2H5q-2 0-2-2v-4q0-2 2-2Zm12 3v2M6 4h9l-2-2m5 18H9l2 2'
const shuttle='M5 18V6q0-3 3-3h8q3 0 3 3v12H5Zm0-6h14M8 15h1m6 0h1M7 18v3m10-3v3M5 7h14'
const home='m2 11 10-8 10 8m-17-2v12h5v-7h4v7h5V9'
const boost='m5 12 7-6 7 6m-14 6 7-6 7 6'
const road='m6 3-3 18M18 3l3 18M12 4v3m0 4v3m0 4v3'

// A tap latches the existing sprint switch. A longer press boosts only while
// the thumb is down. Pointer capture keeps the other thumb free to steer.
function bindBoost(source){
  const button=$('#phoneBoost')
  const sync=()=>{
    button.setAttribute('aria-pressed',String(isPressed(source)))
    button.lastChild.textContent=source.textContent.includes('快划')?'快划':'加速'
  }
  new MutationObserver(sync).observe(source,{attributes:true,attributeFilter:['aria-pressed'],childList:true,subtree:true,characterData:true})
  sync()
  let finger,started,wasOn
  function release(event){
    if(finger==null||event.pointerId!=null&&event.pointerId!==finger)return
    finger=null
    const tap=event.type==='pointerup'&&performance.now()-started<300
    if(isPressed(source)!==(tap?!wasOn:wasOn))source.click()
  }
  button.onpointerdown=event=>{
    if(finger!=null||event.button!==0)return
    event.preventDefault()
    finger=event.pointerId
    started=performance.now()
    wasOn=isPressed(source)
    button.setPointerCapture(finger)
    if(!wasOn)source.click()
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=release
  addEventListener('blur',release)
  addEventListener('resize',release)
  button.onclick=event=>{if(event.detail===0)source.click()}
}

// Both renderers already own the game actions. Delegate to their buttons
// so vehicle changes, saved preferences and challenge restrictions still apply.
export function phoneControls(campus,buttons){
  const body=document.body,town=campus.id==='university-town'
  const hosted=parent!==window&&new URLSearchParams(location.search).get('shuttle')==='1'
  let phonePort
  function send(type){
    if(phonePort)phonePort.postMessage(type)
    else parent.postMessage({channel,type},location.protocol==='file:'?'*':location.origin)
  }
  // Keep the rotated frame inside its launcher during browser fullscreen.
  const screenDocument=hosted&&window.frameElement?parent.document:document
  body.classList.add('phone-ui')
  body.insertAdjacentHTML('beforeend',`
    <div id="phoneBar" role="group" aria-label="漫游工具">
      <button id="phoneFire" aria-pressed="false">${icon(gameIcons.fire)}<span>烟花</span></button>
      <button id="phoneRotate" aria-pressed="false">${icon(rotate)}<span>横屏</span></button>
      <button id="phoneMore" aria-label="更多操作" aria-haspopup="dialog" aria-controls="phoneMenu">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
      </button>
    </div>
    <div id="phoneViews" role="group" aria-label="切换视角">
      <button id="phoneFirst">${icon(gameIcons.eye)}第一人称</button>
      <button id="phoneThird">${icon(gameIcons.walk)}第三人称</button>
      <button id="phoneBird">${icon(gameIcons.overview)}鸟瞰</button>
    </div>
    <button id="phoneBoost" title="轻点切换加速，长按临时加速">${icon(boost)}加速</button>
    <dialog id="phoneMenu" aria-labelledby="phoneTitle">
      <div class="phoneHeading"><strong id="phoneTitle">${campus.name}校区</strong>
        <button id="phoneClose" aria-label="关闭更多操作">${icon(gameIcons.close)}</button>
      </div>
      <div id="phoneActions"></div>
      <div id="phoneTravel">
        <button id="phoneSwitch">${icon(shuttle)}<span>跨校区班车</span></button>
        <button id="phoneHome">${icon(home)}回首页</button>
      </div>
    </dialog>`)
  const more=$('#phoneMore'),menu=$('#phoneMenu'),list=$('#phoneActions')
  const rotateButton=$('#phoneRotate'),fire=$('#phoneFire')
  const camera=$('#cameraMode'),first=$('#phoneFirst'),third=$('#phoneThird')
  const photo=$(town?'#photo':'#walkShot')
  let showing=false
  function syncMode(){
    const roaming=body.matches('.roaming,.onFoot:not([data-activity],[data-camera])')
    body.classList.toggle('phone-roam',roaming)
  }
  new MutationObserver(syncMode).observe(body,{attributes:true,attributeFilter:['class','data-activity','data-camera']})
  syncMode()
  bindBoost($(town?'#run':'#dash'))
  first.onclick=()=>{if(!isPressed(camera))camera.click()}
  third.onclick=()=>{if(isPressed(camera))camera.click()}
  $('#phoneBird').onclick=()=>$(town?'#school':'#walkExit').click()
  fire.onclick=()=>buttons.fireworks.click()
  rotateButton.hidden=$('#phoneTravel').hidden=!hosted
  if(hosted){
    rotateButton.onclick=()=>send('landscape')
    // A second finger tapping while the joystick is held gets no click.
    rotateButton.onpointerup=event=>{
      if(event.pointerType!=='touch'||event.isPrimary)return
      if(rotateButton.contains(document.elementFromPoint(event.clientX,event.clientY)))send('landscape')
    }
    $('#phoneSwitch').onclick=()=>{menu.close();send('menu')}
    $('#phoneHome').onclick=()=>{menu.close();send('home')}
    addEventListener('message',event=>{
      if(event.source!==parent||!sameSite(event)||event.data?.channel!==channel||event.data.type!=='viewport')return
      if(event.ports[0])phonePort=event.ports[0]
      const {landscape,safe,switchLabel}=event.data
      rotateButton.setAttribute('aria-pressed',String(landscape))
      rotateButton.querySelector('span').textContent=landscape?'退出横屏':'横屏'
      if(switchLabel)$('#phoneSwitch span').textContent=switchLabel
      for(const edge of ['left','right','top','bottom']){
        if(Number.isFinite(safe?.[edge]))body.style.setProperty('--inset-'+edge,safe[edge]+'px')
      }
    })
  }

  function action(source,label,path,run){
    const target=typeof source==='string'?$(source):source
    if((!target&&!run)||target?.hidden||target?.disabled)return
    if(target?.id==='full'&&screenDocument!==document){
      label=screenDocument.fullscreenElement?'退出全屏':'全屏'
      run=async()=>{
        try{
          if(screenDocument.fullscreenElement)await screenDocument.exitFullscreen()
          else await screenDocument.documentElement.requestFullscreen()
        }catch{target.click()}
      }
    }
    const item=document.createElement('button')
    const glyph=target?.querySelector('svg')?.cloneNode(true)
    if(!path&&glyph){
      for(const child of glyph.querySelectorAll('[id]'))child.removeAttribute('id')
      glyph.setAttribute('aria-hidden','true')
      item.append(glyph)
    }else item.innerHTML=icon(path||gameIcons.more)
    const text=document.createElement('span')
    text.textContent=label||target.querySelector('span')?.textContent||target.textContent.trim()
    item.append(text)
    item.onclick=event=>{
      // Only the delegated button should reach the game's outside-click
      // handlers. The original tap would close a freshly opened submenu.
      event.stopPropagation()
      menu.close()
      if(target&&target!==photo&&target.id!=='soundToggle'&&target.id!=='full')body.classList.remove('phone-show')
      if(run)run()
      else target.click()
    }
    list.append(item)
  }
  function roamActions(){
    if(showing)action(null,body.classList.contains('phone-show')?'显示操作':'收起操作',gameIcons.eye,
      ()=>body.classList.toggle('phone-show'))
    action(buttons.bike,isPressed(buttons.bike)?'下单车':'单车')
    action(buttons.car,isPressed(buttons.car)?'下车':'开车')
    action(buttons.garage,'车库')
    action('#activities','挑战')
    action('#route',$('#route').matches('.navigating,[aria-pressed=true]')?'结束导航':'路线导航')
    action('#walkGate','回'+campus.gate)
    action(buttons.eggs,'彩蛋')
    action('#inspect','环绕展示')
    action(photo,'拍照')
    action('#freeFly','无人机')
    action('#fly','全校航拍')
    action('#flightMenu','航拍选景','M4 5h3m4 0h9M4 12h3m4 0h9M4 19h3m4 0h9')
    action(buttons.night,null,isPressed(buttons.night)?'M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2':gameIcons.moon)
    action('#weather','天气','M6 18a4.5 4.5 0 0 1 0-9 6.5 6.5 0 0 1 12.5 1 4 4 0 0 1-.5 8Z')
    action('#soundToggle',$('#soundToggle').getAttribute('aria-checked')==='true'?'静音':'开启声音',gameIcons.speaker)
    action('#settingsBtn','设置')
    action('#full',document.fullscreenElement?'退出全屏':'全屏')
    action('#offroadToggle',isPressed($('#offroadToggle'))?'关闭越野':'开启越野',road)
    action('#recoverCar','车辆脱困',gameIcons.reset)
    action('#popupSwitch',isPressed($('#popupSwitch'))?'收起跳灯':'打开跳灯','M3 17h18M4 13V8l6 2v3H4zm16 0V8l-6 2v3h6z')
    action('#headlights',isPressed($('#headlights'))?'关闭车灯':'打开车灯')
    action('#highBeam',isPressed($('#highBeam'))?'切换近光':'打开远光','M2 7h8M2 12h8M2 17h8M13 5q11 0 8 10-2 4-8 4Z')
    if(!body.classList.contains('driving')){
      action('#continueWalk')
      action('#routeAlt')
    }
  }
  more.onclick=()=>{
    list.replaceChildren()
    if(body.classList.contains('phone-roam'))roamActions()
    else for(const {button,label,icon} of overviewActions())action(button,label,icon)
    menu.showModal()
    list.scrollTop=0
  }
  $('#phoneClose').onclick=()=>menu.close()
  menu.onclick=e=>{if(e.target===menu)menu.close()}
  return {
    camera(on){
      first.setAttribute('aria-pressed',String(on))
      third.setAttribute('aria-pressed',String(!on))
    },
    sky(playing){
      if(showing===!!playing)return
      showing=!!playing
      body.classList.toggle('phone-show',showing)
      fire.setAttribute('aria-pressed',String(showing))
      fire.querySelector('span').textContent=showing?'停止烟花':'烟花'
    }
  }
}
