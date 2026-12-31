import {gameIcons} from './icons.mjs'

// Use the original camera and travel handlers, including their current state.
export function overviewActions(){
  const byId=id=>document.getElementById(id)
  const entry=(id,label,icon)=>({button:byId(id),label,icon})
  if(byId('walking')){
    const active=id=>byId(id).getAttribute('aria-pressed')==='true'
    return [
      entry('currentLocation','当前位置','M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z'),
      entry('home','重置镜头'),entry('in','放大'),entry('out','缩小'),
      entry('labels',active('labels')?'隐藏地名':'显示地名'),
      entry('orbit',active('orbit')?'停止环绕':'环绕浏览'),
      entry('tape',active('tape')?'结束测距':'两点测距'),
      entry('shot','拍照'),entry('info','模型说明')
    ]
  }
  const travel=document.body.classList.contains('picking')?[]:[
    entry('route',byId('route').getAttribute('aria-label')),entry('bike','单车'),entry('car','开车'),
    entry('openGarage','车库'),entry('openRace','竞速'),entry('openRaid','跑刀')
  ]
  return [
    entry('map','地点导航'),...travel,entry('freeFly','无人机'),
    entry('fly','全校航拍'),entry('flightMenu','航拍选景','M4 5h16v14H4ZM9 5v14m6-14v14M4 10h5m6 4h5'),
    entry('photo','拍照'),entry('weather','天气昼夜'),
    entry('soundToggle',byId('soundToggle').getAttribute('aria-checked')==='true'?'静音':'开启声音',gameIcons.speaker),
    entry('full',document.fullscreenElement?'退出全屏':'全屏'),entry('settingsBtn','设置')
  ]
}
