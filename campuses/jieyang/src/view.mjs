import {mobile} from '../../../packages/travel/mobile.js'
import {atlasGame} from '../../../packages/atlas/game.mjs'
import {campusDepth} from '../../../packages/atlas/camera.mjs'
import {gameIcons} from '../../../packages/atlas/icons.mjs'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {name as nameOfCampus,homeYaw} from './profile.mjs'
import {boundary} from './layout.mjs'
import {sites,bounds} from './sites.mjs'
import {walking} from './walk.mjs'
import {surfaceCode,textureCode} from './environment.mjs'
import {campus} from './campus.mjs'
import {pi,TAU,max,min,abs,sin,cos,atan2} from './mesh.mjs'

const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s), on=(s,fn)=>$(s).addEventListener('click',fn)
const icons={
 ...gameIcons,
 fast:'M4 17l8-7 8 7M4 11l8-7 8 7',
 path:'M6 16a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm12-13a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM9 18.5h8a3.2 3.2 0 0 0 0-6.4H7a3.2 3.2 0 0 1 0-6.4h8',
 ruler:'M2 15 15 2l7 7L9 22 2 15Zm3-3 3 3m0-6 2 2m1-5 3 3m0-6 2 2',
 cube:'M12 2 3 7v10l9 5 9-5V7L12 2Zm0 10L3 7m9 5 9-5m-9 5v10M8 4.5l9 5',
 flat:'m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3V6Zm6-3v15m8-12v15',
 tag:'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 16.5v-6M12 7v.4',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 spin:'M7 7C.5 8 0 15 8 16m8-9c8 1.5 8 7 0 9m-4-2 4 2-2 4M7 7 4 5m3 2L5 10m7.1-1a2.9 2.9 0 1 1-.2 5.8 2.9 2.9 0 1 1 .2-5.8',
 camera:'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 dial:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-5 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM2 12h5m10 0h5M12 2v5m0 10v5',
 school:'M2 9h20L12 3 2 9Zm3 3v6m4.6-6v6m4.8-6v6m4.6-6v6M2 21h20',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14',
 water:'M2 8q2.5-3 5 0t5 0 5 0 5 0M2 13q2.5-3 5 0t5 0 5 0 5 0M2 18q2.5-3 5 0t5 0 5 0 5 0',
 ball:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-7.5 3.5h-5L8 10.8 12 8l4 2.8-1.5 4.7ZM12 8V3M8 11 3 9m13 2 5-2m-6.5 6.5 3.1 4.1m-8.1-4.1-3.1 4.1',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
 block:'M2 21h20M5 21V3h10v18m0-12h5v12M8 7h4M8 11h4M8 15h4',
 hill:'m2 19 8-15 5 9 2-4 5 10H2Zm5-9 3 1 3-1'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
$$('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const set=(s,v)=>$(s).setAttribute('aria-pressed',String(v))
for(let s of sites){
  let el=document.createElement('div')
  el.className='tag';el.innerHTML='<span class="leader"></span><button data-go="'+s.id+'">'+s.title+'</button>'
  $('#tags').append(el);s.tag=el
  $('#places').insertAdjacentHTML('beforeend','<button data-go="'+s.id+'">'+icon(s.ico)+s.title+'</button>')
}
let W=innerWidth,H=innerHeight,small=W<690
const canvas=$('#viewport')
let renderer
try{
  renderer=new T.WebGLRenderer({canvas,antialias:!mobile,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
}catch(e){$('#splash span').textContent='浏览器未能启动 WebGL 2，请启用硬件加速后重新打开。';throw e}
renderer.setPixelRatio(min(devicePixelRatio,mobile?1.2:2));renderer.setSize(W,H,false)
renderer.shadowMap.enabled=!mobile
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const scene=new T.Scene(),camp=campus()
const aerialNear=campusDepth(camp)
scene.add(camp)
scene.background=new T.Color('#dfeae9')
const sun=new T.DirectionalLight(0xfff0d4,2.64)
sun.position.set(-310,590,365);sun.castShadow=true
const size=min(renderer.capabilities.maxTextureSize,small?2048:4096)
sun.shadow.mapSize.set(size,size)
Object.assign(sun.shadow.camera,{left:-762,right:762,top:720,bottom:-720,near:25,far:1800})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.000295
const sky=new T.HemisphereLight(0xe3f2ff,0xf7f4f0,1.65)
scene.add(sun,sky)
const fill=new T.DirectionalLight(0xe1f3ff,.36);fill.position.set(300,40,-270);scene.add(fill)
const touchLight={value:0}
function shadeGround(){
  const can=document.createElement('canvas')
  can.width=can.height=2048
  const c=can.getContext('2d')
  c.fillStyle='white';c.fillRect(0,0,2048,2048)
  c.translate(1024,1024);c.scale(4/3,4/3)
  for(const [x,z,r] of camp.userData.trees){
    const g=c.createRadialGradient(x,z,0,x,z,r*1.55)
    g.addColorStop(0,'#222e3199');g.addColorStop(.4,'#26404460');g.addColorStop(1,'#fff0')
    c.fillStyle=g;c.fillRect(x-r*1.6,z-r*1.6,3.2*r,3.2*r)
  }
  c.lineJoin='round'
  for(let {loop,name} of camp.userData.foot){
    if(/校道|球场|运动场|操场|正门|校区北门|铺地|广场|水域/.test(name))continue
    c.beginPath()
    for(let [x,z] of loop)c.lineTo(x,z)
    for(let w=1;w<=10;w+=2){c.lineWidth=w;c.strokeStyle='#19363d1a';c.stroke()}
  }
  const tex=new T.CanvasTexture(can)
  const mat=camp.children[0].material
  mat.onBeforeCompile=shader=>{
    shader.uniforms.aoField={value:tex}
    shader.uniforms.walkLevel=touchLight
    shader.vertexShader='varying vec3 fieldPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfieldPos = position;')
    shader.fragmentShader=textureCode+'uniform float walkLevel;uniform sampler2D aoField; varying vec3 fieldPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      ${surfaceCode}
      float nearGround=1.0-smoothstep(0.3,5.3,fieldPos.y);
      vec3 field=texture2D(aoField,fieldPos.xz*vec2(1.,-1.)/1536.+.5).rgb;
      diffuseColor.rgb*=mix(vec3(1.),field,nearGround);
    `)
  }
}
shadeGround()
let desk
function board(){
  const can=document.createElement('canvas')
  can.height=can.width=2048
  const c=can.getContext('2d')
  c.scale(4/3,4/3); c.translate(768,768)
  c.fillStyle='#dfeae9'; c.fillRect(-768,-768,1536,1536)
  for(let x=-750;x<=750;x+=50){
    c.lineWidth=.53;c.strokeStyle='#a0bfb94b'
    c.beginPath();c.moveTo(-768,x);c.lineTo(768,x);c.moveTo(x,-768);c.lineTo(x,768);c.stroke()
    for(let y=-750;y<=750;y+=50){
      c.lineWidth=.7;c.strokeStyle='#95b4ad77'
      c.beginPath();c.moveTo(x-2.3,y);c.lineTo(x+2.3,y);c.moveTo(x,y-2.3);c.lineTo(x,y+2.3);c.stroke()
    }
  }
  c.beginPath()
  for(let [x,z] of boundary)c.lineTo(x,z)
  c.closePath()
  for(let [blur,ox,oy,color] of [[62,3,7,'#21433d52'],[26,2,2,'#31463977'],[10,1,1,'#21392f8f']]){
    c.shadowColor=color;c.shadowBlur=blur;c.shadowOffsetX=ox;c.shadowOffsetY=oy;c.fillStyle='#96a89d';c.fill()
  }
  c.shadowColor='transparent'
  const grd=c.createRadialGradient(0,0,653,0,0,766)
  grd.addColorStop(0,'#dfeae900');grd.addColorStop(1,'#dfeae9')
  c.fillStyle=grd;c.fillRect(-768,-768,1536,1536)
  const map=new T.CanvasTexture(can)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  let floor=new T.Mesh(new T.PlaneGeometry(1536,1536),new T.MeshBasicMaterial({map}))
  floor.rotation.x=-pi/2;floor.position.y=-12.69;scene.add(floor);desk=floor
}
board()
const fov=29,scale=2*Math.tan(fov*pi/360),V=T.Vector3
const camera3=new T.PerspectiveCamera(fov,W/H,.4,6600),camera2=new T.OrthographicCamera(-1,1,1,-1,.5,4300)
let camera=camera3,flat=false,controls,flight=null,ticking=false,selected='',showTags=true,measuring=false,auto=false,atHome=true
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const modAngle=a=>atan2(sin(a),cos(a))
function newControls(){
  controls?.dispose()
  controls=new OrbitControls(camera,canvas)
  controls.screenSpacePanning=false
  controls.enableRotate=!flat
  controls.enableDamping=false
  controls.maxPolarAngle=pi*.475
  controls.minPolarAngle=flat?0:.017
  controls.panSpeed=1.04;controls.rotateSpeed=.59;controls.zoomSpeed=1.1
  controls.minDistance=12;controls.maxDistance=5700
  if(flat){controls.mouseButtons.LEFT=T.MOUSE.PAN;controls.touches.ONE=T.TOUCH.PAN;controls.touches.TWO=T.TOUCH.DOLLY_PAN}
  controls.addEventListener('start',()=>{flight=null;orbit(false);atHome=false;catalog(false)})
  controls.addEventListener('change',redraw)
}
function state(){
  let d=camera.position.clone().sub(controls.target)
  return {t:controls.target.clone(),yaw:atan2(d.x,d.z),el:Math.asin(d.y/d.length()),span:flat?(camera.top-camera.bottom)/camera.zoom:d.length()*scale}
}
function apply({t,yaw,el,span}){
  if(flat){el=pi/2-.00001;yaw=0}
  const dist=flat?1500:span/scale
  controls.target.copy(t)
  camera.position.set(dist*cos(el)*sin(yaw),dist*sin(el),dist*cos(el)*cos(yaw)).add(t)
  if(flat){
    Object.assign(camera,{left:-span*W/H/2,right:span*W/H/2,top:span/2,bottom:-span/2,zoom:1})
    controls.minZoom=span/2850;controls.maxZoom=span/7
  }else{
    camera.near=max(aerialNear(camera.position.y,.24),dist-900)
    camera.far=dist+1900
  }
  camera.updateProjectionMatrix();camera.lookAt(t);camera.updateMatrixWorld()
  controls.update()
  camera.updateMatrixWorld()
  redraw()
}
let homeViewSpan=900
function homeView(){
  let el=flat?pi/2:small?1.02:.85,yaw=flat?0:small?1.34:homeYaw
  const target=new V((bounds.x0+bounds.x1)*.5,1,(bounds.z0+bounds.z1)*.5)
  const coords=boundary.map(([x,z])=>new V(x,0,z)).concat(sites.map(({x,y,z})=>new V(x,y,z)))
  let span=1100
  const top=H<570?57:small?124:75,bottom=H<570?70:small?115:116
  let centerY=(top-bottom)*.5
  for(let k=0;k<6;k++){
    let d=span/scale,ax=new V(cos(yaw),0,-sin(yaw)),up=new V(-sin(yaw)*sin(el),cos(el),-cos(yaw)*sin(el))
    let normal=new V(sin(yaw)*cos(el),sin(el),cos(yaw)*cos(el))
    let xs=[],ys=[]
    for(let p of coords){
      let r=p.clone().sub(target),s=flat?1:d/(d-r.dot(normal))
      xs.push(r.dot(ax)*s);ys.push(r.dot(up)*s)
    }
    let w=max(...xs)-min(...xs),h=max(...ys)-min(...ys)
    span=max(w*H/max(1,W-(small?32:W*.14)),h*H/max(H*.54,H-bottom-top))
    target.addScaledVector(ax,(max(...xs)+min(...xs))*.5)
    const shift=(max(...ys)+min(...ys))*.5+centerY*span/H
    target.addScaledVector(new V(-sin(yaw),0,-cos(yaw)),shift/sin(el))
  }
  homeViewSpan=span;return {t:target,yaw,el,span}
}
function glide(dest,ms=920){
  orbit(false)
  let from=state()
  let delta=modAngle(dest.yaw-from.yaw)
  if(reduce||ms===0){flight=null;apply(dest);return}
  flight={from,dest,delta,start:performance.now(),ms}
  redraw()
}
function orbit(v){
  auto=v;set('#orbit',v)
  if(v){
    if(measuring)measure(false)
    if(flat)mode(false)
    flight=null;atHome=false
    auto=true;set('#orbit',true)
    redraw()
  }
}
function mode(v){
  if(flat===v)return
  orbit(false)
  const s=state()
  flight=null;flat=v;camera=flat?camera2:camera3
  set('#plan',v);set('#persp',!v);set('#orbit',false)
  newControls()
  if(atHome)apply(homeView())
  else {
    let site=sites.find(i=>i.id===selected)
    apply({...s,el:flat?pi/2:site?.el??.86,yaw:flat?0:site?.yaw??.31})
  }
}
let focusRect
function highlight(id){
  focusRect=null
  selected=id;atHome=!id
  let site=sites.find(i=>i.id===id)
  $$('footer button[data-go]').forEach(b=>b.classList.toggle('active',b.dataset.go===(id||'home')))
  $('#focus').hidden=!site
  $('#startRowing').hidden=site?.ico!=='boat'&&id!=='lake'
  $('#walk').title=site?'从'+site.title+'开始漫游':'从正门开始漫游'
  if(site){$('#focus h2').textContent=site.title;$('#focus p').textContent=site.desc}
  for(let s of sites)s.tag.classList.toggle('on',s.id===id)
}
function go(id,ms){
  if(measuring)measure(false)
  catalog(false)
  if(!id||id==='home'){
    highlight('');glide(homeView(),ms)
    return
  }
  const s=sites.find(s=>s.id===id)
  highlight(id)
  let span=s.span*max(1,H/W*(small?1.12:.91))
  glide({t:new V(s.x,s.y*.39,s.z),yaw:s.yaw,el:s.el,span},ms)
}
function zoom(f){
  const s=state()
  atHome=false
  glide({...s,span:max(7,min(2870,s.span*f))},255)
}
// Keep a mix of west, central and east landmarks on the overview.
const firstLabels=['gate','library','teaching','rowing','lake','stadium','dorm','west','east','office','lab','food']
const labelOrder=[...firstLabels.map(id=>sites.find(s=>s.id===id)),...sites.filter(s=>!firstLabels.includes(s.id))]
function layout(s){
  document.body.classList.toggle('zoomed',!!selected||s.span<homeViewSpan*.85||(!atHome&&s.span<homeViewSpan*1.1))
  let units=s.span/H
  let step=[.5,1,2,5,10,20,25,50,100,200,250,500,1000].filter(d=>d/units<=(small?69:105)).pop()||.5
  $('#distance').textContent=step+' m'
  $('#ruler').style.width=step/units+'px'
  $('#comp').setAttribute('transform','rotate('+(-s.yaw*180/pi)+' 32 32)')
  if(measuring)paintDistance()
  if(!showTags||measuring)return
  const maxCount=small?5:10
  const rects=[]
  // Measure the card once per selection or resize so it doesn't mask nearby piers.
  if(selected&&!focusRect)focusRect=$('#focus').getBoundingClientRect()
  const panelWidth=focusRect?focusRect.right+8:(small?157:253)
  const panelHeight=focusRect?focusRect.bottom+8:(small?122:150)
  const gap=small?4:9
  for(let site of labelOrder){
    let {tag,id,x,y,z}=site
    let v=new V(x,y+1,z).project(camera)
    let X=(v.x*.5+.5)*W,Y=(-v.y*.5+.5)*H
    let h=small||H<=400?16:26
    let w=site.title.length*(small?11:13)+(small?17:24),hh=small?24:30
    let top=Y-h-hh,left=X-w/2,right=left+w
    let hidden=v.z< -1||v.z>1||left<9||right>W-9||top<14||Y>H-(H<=580?75:94)||
      (left<panelWidth&&top<panelHeight)||(right>W-(small?190:320)&&top<(W<=900?74:93))||
      (right>W-(small?60:101)&&Y>H*.25&&top<(small?H-80:H*.77))||
      id===selected||(selected&&s.span<230&&!(selected==='lake'&&site.ico==='boat'))||
      (rects.length>=maxCount&&s.span>homeViewSpan*.77)||rects.some(([l,r,t,b])=>left<r+gap&&right>l-gap&&top<b+6&&Y>t-6)
    tag.hidden=!!hidden
    if(hidden)continue
    rects.push([left,right,top,Y])
    tag.style.transform='translate('+Math.round(X)+'px,'+Math.round(Y)+'px)'
    tag.style.setProperty('--h',h+'px')
  }
}
const game=atlasGame({campusId:'jieyang',scene,sun,sky,fill,camp,redraw})
const {tip}=game
const walker=walking({...game.hooks,tip,scene,renderer,sun,canvas,camp,redraw,sites,touchLight,openPlaces:catalog,
  close:()=>{
    desk.visible=true;controls.enabled=true;highlight('')
    apply(homeView())
  },snapshot:name=>snapshot(walker.camera,name)})
game.attach(walker,{enterWalk,home:()=>go('home'),locate(p){
  if(measuring)measure(false)
  catalog(false);orbit(false);highlight('');atHome=false
  glide({t:new V(p.x,p.y,p.z),yaw:p.yaw,el:1.05,span:90*max(1,H/W)},450)
}})
function enterWalk(place='gate',saved){
  if(measuring)measure(false)
  flight=null;orbit(false);catalog(false)
  if(flat)mode(false)
  controls.enabled=false;desk.visible=false
  walker.enter(place,saved)
  game.arrive()
}
on('#walk',()=>enterWalk(selected||'gate'))
on('#startRowing',()=>{
  enterWalk(selected==='lake'?'rowing':selected)
  walker.transport('boat')
})
let last=0
function redraw(){if(!ticking){ticking=true;requestAnimationFrame(draw)}}
function draw(now){
  if(game.opening){
    ticking=false;desk.visible=false
    game.opening.step(now)
    return
  }
  if(walker.active){
    const more=walker.draw(now)
    ticking=false;if(more)redraw()
    return
  }
  if(flight){
    let {from:a,dest:b,ms,start,delta}=flight,t=max(0,min(1,(now-start)/ms))
    let u=t*t*(3-2*t)
    let span=Math.exp(Math.log(a.span)*(1-u)+Math.log(b.span)*u)+sin(u*pi)*a.t.distanceTo(b.t)*.31
    apply({t:a.t.clone().lerp(b.t,u),yaw:a.yaw+delta*u,el:a.el+(b.el-a.el)*u,span})
    if(t>=1)flight=null
  }else if(auto){
    let s=state();s.yaw+=min(50,now-last)*.000091;apply(s)
  }
  last=now
  let center=controls.target
  let clamped=new V(max(bounds.x0-30,min(bounds.x1+30,center.x)),max(0,min(center.y,38)),max(bounds.z0-30,min(bounds.z1+30,center.z)))
  if(clamped.distanceTo(center)>.0001){camera.position.add(clamped.clone().sub(center));center.copy(clamped)}
  if(!flat){
    const d=camera.position.distanceTo(center)
    camera.near=max(aerialNear(camera.position.y,.25),d-900);camera.far=d+1400;camera.updateProjectionMatrix()
  }
  camera.updateMatrixWorld()
  renderer.render(scene,camera)
  layout(state())
  ticking=false
  if(flight||auto)redraw()
}
function catalog(open){
  $('#list').hidden=!open;$('#catalog').setAttribute('aria-expanded',String(open));$('#catalog').classList.toggle('active',open)
}
on('#plan',()=>mode(true));on('#persp',()=>mode(false))
on('#home',()=>go('home'));on('#back',()=>go('home'))
on('#north',()=>{atHome=false;glide({...state(),yaw:0},430)})
on('#in',()=>zoom(.74));on('#out',()=>zoom(1.36))
on('#labels',()=>{if(measuring)measure(false);showTags=!showTags;set('#labels',showTags);$('#tags').hidden=!showTags;redraw()})
on('#orbit',()=>orbit(!auto))
on('#info',()=>{orbit(false);catalog(false);$('#about').showModal()})
on('#quit',()=>$('#about').close())
on('#catalog',()=>catalog($('#list').hidden));on('#dismiss',()=>catalog(false))
on('#shot',()=>snapshot(camera,sites.find(s=>s.id===selected)?.title||'全景'))
function snapshot(cam,name){
  renderer.render(scene,cam)
  canvas.toBlob(b=>{
    if(!b){tip('图片保存失败');return}
    const a=document.createElement('a');a.href=URL.createObjectURL(b)
    a.download=nameOfCampus+'-'+name+'.png';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  })
}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>{
  if(walker.active)walker.arrival(b.dataset.go)
  else go(b.dataset.go)
}))
let points=[],down=null
const gauge=$('#gauge'),stretch=$('#stretch'),note=$('#note')
let priorView
function measure(v){
  if(v)priorView=flat
  measuring=v;set('#tape',v)
  canvas.classList.toggle('distance',v)
  catalog(false);orbit(false)
  points=[];gauge.hidden=!v;$('#tags').hidden=v||!showTags
  if(v){
    flight=null
    if(!flat)mode(true)
    if(selected){highlight('');atHome=false}
    note.textContent='在模型上点选起点'
  }else if(priorView===false&&flat)mode(false)
  redraw()
}
function paintDistance(){
  const pts=points.map(p=>p.clone().project(camera)).map(p=>[W*(p.x+1)/2,H*(1-p.y)/2])
  for(let i=0;i<2;i++){
    const el=$('#point'+i)
    el.hidden=!pts[i]
    if(pts[i])el.style.transform='translate('+pts[i][0]+'px,'+pts[i][1]+'px)'
  }
  stretch.hidden=pts.length!==2
  if(pts.length===2){
    const [[x,z],[u,v]]=pts
    stretch.style.width=Math.hypot(u-x,v-z)+'px'
    stretch.style.transform='translate('+x+'px,'+z+'px) rotate('+atan2(v-z,u-x)+'rad)'
  }
}
on('#tape',()=>measure(!measuring));on('#endMeasure',()=>measure(false))
canvas.addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null})
canvas.addEventListener('pointermove',e=>{
  if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)down=null
})
canvas.addEventListener('pointerup',e=>{
  if(!measuring||!down||!e.isPrimary)return
  down=null
  camera.updateMatrixWorld()
  const ray=new T.Raycaster()
  ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},camera)
  let hit=ray.intersectObjects(camp.children.filter(m=>m.visible),false)[0]
  if(!hit){tip('请在校区范围内选点');return}
  if(points.length>=2)points=[]
  points.push(hit.point)
  note.textContent=points.length<2?'已选起点，再点选终点':'水平距离约 '+Math.hypot(points[0].x-points[1].x,points[0].z-points[1].z).toFixed(1)+' 米 · 点击重测'
  redraw()
})
canvas.addEventListener('dblclick',e=>{
  if(measuring||walker.active)return
  let ray=new T.Raycaster()
  ray.setFromCamera({x:e.clientX/W*2-1,y:1-2*e.clientY/H},camera)
  let hit=ray.intersectObjects(camp.children.filter(m=>m.visible),false)[0]
  if(!hit)return
  let t=hit.point.clone();t.y=max(0,t.y*.53)
  let s=state()
  highlight('');atHome=false
  glide({...s,t,span:max(22,s.span*.37)},620)
})
window.addEventListener('keydown',e=>{
  if(walker.active||$('#about').open)return
  if(e.key==='Escape'){if(measuring)measure(false);else if(!$('#list').hidden)catalog(false);else go('home')}
  if(e.key.toLowerCase()==='h')go('home')
  if(e.key==='='||e.key==='+')zoom(.74)
  if(e.key==='-')zoom(1.36)
})
window.addEventListener('resize',()=>{
  let s=state()
  W=innerWidth;H=innerHeight;small=W<690
  renderer.setSize(W,H,false)
  camera3.aspect=W/H
  if(walker.active){walker.resize();redraw();return}
  flight=null
  if(atHome)apply(homeView())
  else if(selected)go(selected,0)
  else apply(s)
})
newControls()
apply(homeView())
const connected=game.connect(sites,enterWalk,()=>{
  mode(false)
  go('home',0)
})
if(!connected&&(document.body.hasAttribute('data-walk')||location.hash==='#walk'||location.hash.startsWith('#ring-race')))enterWalk(document.body.dataset.walk||'gate')
requestAnimationFrame(()=>$('#splash').hidden=true)
