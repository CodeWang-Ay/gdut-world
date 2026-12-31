import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {skyDome} from '../src/campusSky.js'
import {buildWeather} from '../src/campusWeather.js'
import {sunsetWaterUniforms} from '../src/sunsetWater.js'
import {fireworkShow,showDuration} from '../src/fireworks.js'
import {cascadeAt,cascadeStretch,fireworkCascade} from '../src/fireworkCascade.js'
import {emblemSparks} from '../src/fireworkEmblem.js'
import {baseline,wordShells} from '../src/fireworkWords.js'
import {roster,coach} from '../src/basketballTeam.js'
import {southGate} from '../src/campusGates.js'
import {thirdPersonCamera} from '../src/playerCamera.js'

function setup(build){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1.6)
  scene.add(new T.HemisphereLight(),new T.DirectionalLight())
  scene.fog=new T.FogExp2()
  scene.background=new T.Color()
  const sky=skyDome(scene)
  build?.(scene)
  const weather=buildWeather(scene,sky)
  function look(pitch,yaw=0,inside=false){
    camera.rotation.set(pitch,yaw,0,'YXZ')
    camera.updateMatrixWorld()
    weather.prepare({pitch,yaw},camera,inside)
  }
  return {scene,camera,weather,look,sky}
}

test('爆点照亮云层、南门贴图和水面，转头不移动光源，余辉消散后完全恢复夜色',()=>{
  const sign=new T.Mesh(new T.PlaneGeometry(5,1),new T.MeshBasicMaterial({color:0xffecd0}))
  const {scene,camera,weather,look,sky}=setup(scene=>scene.add(sign))
  const water=sunsetWaterUniforms(scene),u=sky.material.uniforms
  const hemi=scene.children.find(o=>o.isHemisphereLight),flash=scene.getObjectByName('烟花 · 校园照明')
  const sample=()=>[scene.fog.color,scene.background,u.horizon.value,sign.material.color,hemi.color,hemi.groundColor]
    .map(c=>c.toArray())
  weather.set('clear',true)
  camera.position.set(1248,2,1218)
  look(.3)
  const dark=sample()
  weather.toggleFireworks(camera)
  weather.update(3.35)
  assert.deepEqual(sample(),dark)
  assert.equal(flash.intensity,0)
  weather.update(.15)
  const peak=sample()
  for(const [i,[r,g,b]] of peak.entries()){
    const [r0,g0,b0]=dark[i]
    assert(r-r0>g-g0&&g-g0>b-b0&&b>b0)
  }
  assert(flash.intensity>0&&!flash.castShadow)
  const center=scene.getObjectByName('夜空 · 烟花秀').position.clone()
  assert(flash.position.distanceTo(center)<1e-6)
  assert(water.fireworkPosition.value.distanceTo(center)<1e-6)
  assert(water.fireworkColor.value.equals(flash.color))
  assert(u.burstColors.value[1].r>.9)
  camera.position.x+=5
  look(.4,1)
  weather.update(0)
  assert.deepEqual(sample(),peak)
  assert(flash.position.distanceTo(center)<1e-6)
  look(.4,1,true)
  assert.deepEqual(sample(),dark)
  assert.equal(water.fireworkColor.value.getHex(),0)
  look(.4,1)
  assert.deepEqual(sample(),peak)
  weather.update(.9)
  assert(sample()[0][0]<peak[0][0]&&sample()[0][0]>dark[0][0])
  weather.update(4.25)
  assert.deepEqual(sample(),dark)
  assert.equal(flash.intensity,0)
})

test('红金、彩虹、冰蓝各自映照夜景，间奏、手动停止和白天不残留亮光',()=>{
  const {scene,camera,weather,look,sky}=setup()
  const {fireworkColor,burstCenters,burstColors}=sky.material.uniforms
  const light=fireworkColor.value
  const day=scene.fog.color.clone()
  weather.set('clear',true)
  const dark=scene.fog.color.clone()
  look(.25)
  const toggle=()=>weather.toggleFireworks(camera)
  toggle()
  const clock=scene.getObjectByName('夜空 · 烟花秀').material.uniforms.clock
  const sampleAt=time=>weather.update(time-clock.value)
  sampleAt(10.33)
  assert(light.r>.2&&light.r<.5&&light.g>light.b)
  sampleAt(11.93)
  assert(light.r>2*light.g&&light.g>light.b)
  sampleAt(16)
  assert(scene.fog.color.equals(dark))
  sampleAt(18.3)
  const [left,middle,right]=burstColors.value
  assert(left.r>left.b&&middle.g>middle.b&&right.b>right.r)
  assert(burstCenters.value[0].x<burstCenters.value[2].x)
  sampleAt(22.4)
  assert(scene.fog.color.equals(dark))
  sampleAt(24.47)
  assert(light.b>light.g&&light.g>light.r)
  toggle()
  assert(scene.fog.color.equals(dark))
  assert.equal(light.getHex(),0)
  assert(burstColors.value.every(c=>c.getHex()===0))
  toggle()
  weather.update(3.5)
  assert(light.r>.9)
  weather.set('clear',false)
  assert(scene.fog.color.equals(day))
  assert.equal(light.getHex(),0)
})

test('减少动态效果时降低峰值，跳帧不补闪，跨年谢幕和重放时没有余光',()=>{
  const camera=new T.PerspectiveCamera(63,1.6),show=fireworkShow(new T.Scene())
  const {color}=show.light
  show.start(camera,true)
  show.update(3.5)
  const onset=color.r
  show.update(.22)
  assert(onset>0&&onset<color.r&&color.r<=.281)
  const rainbowAt=18.3,yearGlow=showDuration-8.5
  show.update(rainbowAt-3.72)
  const rainbow=color.clone()
  for(let time=rainbowAt;time<yearGlow;time+=.5){
    show.update(Math.min(.5,yearGlow-time))
    assert(color.toArray().every(v=>v>=0&&v<=.281))
  }
  assert(color.b>0)
  show.update(showDuration-yearGlow)
  assert(!show.playing&&color.equals(new T.Color(0)))
  show.start(camera,true)
  show.update(rainbowAt)
  assert(color.equals(rainbow))
  show.stop()
})

test('烟花只在室外、能看到足够夜空时启动',()=>{
  const {weather,camera,look}=setup()
  look(.5)
  weather.toggleFireworks(camera)
  assert(!weather.showingFireworks)
  weather.set('clear',true)
  for(const [pitch,inside] of [[.5,true],[-.4,false],[-1,false]]){
    look(pitch,0,inside)
    assert(weather.toggleFireworks(camera))
    assert(!weather.showingFireworks)
  }
})

test('烟花固定在起放方向，逐帧更新，结束时重绘一次清空画面',()=>{
  const {scene,camera,weather,look}=setup()
  weather.set('clear',true)
  camera.position.set(820,2,460)
  look(.5,1)
  let ends=0
  weather.toggleFireworks(camera,()=>ends++)
  const show=scene.getObjectByName('夜空 · 烟花秀')
  assert(show.visible&&weather.showingFireworks)
  const anchor=show.getWorldPosition(new T.Vector3())
  assert(anchor.clone().project(camera).toArray().every(v=>Math.abs(v)<1))
  camera.position.x+=10
  look(.5,-1)
  for(let i=0;i<64;i++)assert(weather.update(1/64))
  assert(show.getWorldPosition(new T.Vector3()).equals(anchor))
  // Look down so the sky cannot request the final redraw on its own.
  look(-1)
  weather.update(showDuration-1-1/64)
  assert(weather.showingFireworks)
  assert(weather.update(1/64))
  assert(!show.visible&&!weather.showingFireworks)
  assert(!weather.update(1/64))
  assert.equal(ends,1)
})

function gateShow(aspect){
  const {scene,camera,weather,look}=setup()
  const [x,z]=southGate.world(0,13)
  const view=thirdPersonCamera({x,z,yaw:southGate.yaw,pitch:.117})
  camera.position.set(view.x,view.y,view.z)
  camera.aspect=aspect
  camera.fov=aspect>1?63:91
  camera.updateProjectionMatrix()
  look(view.pitch,view.yaw)
  weather.set('clear',true)
  weather.toggleFireworks(camera)
  return {view,camera,weather,show:scene.getObjectByName('夜空 · 烟花秀')}
}

test('南门默认视角跟随升空，谢幕后复位，不改写漫游或航拍视角',()=>{
  const {view,camera,weather,show}=gateShow(16/9)
  const pitch=()=>weather.fireworkPitch(view.pitch,view)
  const original=camera.matrixWorld.clone()
  const offset=show.position.clone().sub(camera.position)
  assert(offset.y>150&&offset.normalize().y>Math.sin(.68))
  assert.equal(pitch(),view.pitch)
  weather.update(1.5)
  const rising=pitch()
  weather.update(2)
  const high=pitch()
  assert(view.pitch<rising&&rising<high&&high>.6)
  for(const mode of [{flight:true},{aerial:true},{showcase:true}]){
    assert.equal(weather.fireworkPitch(view.pitch,mode),view.pitch)
  }
  weather.update(showDuration-4.5)
  assert(view.pitch<pitch()&&pitch()<high)
  weather.update(1)
  assert.equal(pitch(),view.pitch)
  camera.updateMatrixWorld()
  assert(camera.matrixWorld.equals(original))
})

const finales=[
  [2,'GDUT · 凤凰展翅',149.4,5.8],
  [5,'2027 · 跨年花冠',157,8]
]

test('手机旋转时按新镜头重新取景，保持烟花方向、照明与演出进度',()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,844/390)
  const show=fireworkShow(scene,undefined,true)
  const pitch=.117
  camera.rotation.set(pitch,.3,0,'YXZ')
  let ends=0
  show.start(camera,false,()=>ends++)
  const stage=scene.getObjectByName('夜空 · 烟花秀'),clock=stage.material.uniforms.clock
  const anchor=stage.position.clone(),rotation=stage.quaternion.clone(),wide=stage.scale.x
  show.update(18.3)
  const left=show.light.bands[0],glow=left.color.clone(),source=left.position.clone()
  assert(glow.r>0)
  camera.rotation.set(show.pitch(pitch),1,0,'YXZ')
  camera.aspect=390/844
  // The town renderer applies the new FOV one frame after the resize.
  show.update(0)
  camera.fov=91
  show.update(0)
  assert.equal(clock.value,18.3)
  assert(left.color.equals(glow)&&!left.position.equals(source))
  assert(stage.position.equals(anchor)&&stage.quaternion.equals(rotation))
  const narrow=stage.scale.x
  assert(narrow<wide)
  const [,name,at]=finales[0]
  show.update(at+2-clock.value)
  const wings=stage.getObjectByName(name)
  for(const [aspect,fov,scale] of [[844/390,63,wide],[390/844,91,narrow]]){
    camera.aspect=aspect
    camera.fov=fov
    show.update(0)
    camera.rotation.set(show.pitch(pitch),.3,0,'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    stage.updateMatrixWorld()
    assert.equal(stage.scale.x,scale)
    assert(wings.visible&&clock.value===at+2)
    const {target}=wings.getObjectByName('图案火星').geometry.attributes
    for(let i=0;i<target.count;i++){
      const point=new T.Vector3().fromBufferAttribute(target,i).applyMatrix4(wings.matrixWorld).project(camera)
      assert(Math.abs(point.x)<1&&Math.abs(point.y)<1)
    }
  }
  assert.equal(ends,0)
  show.update(showDuration-clock.value)
  assert.equal(ends,1)
  assert(!show.playing)
})

for(const [screen,aspect] of [['横屏',16/9],['竖屏',9/16]])
test(screen+'三尺玉、中场文字、凤凰展翅与跨年花冠完整入镜',()=>{
  const {view,camera,weather,show}=gateShow(aspect)
  weather.update(4)
  camera.rotation.x=weather.fireworkPitch(view.pitch,view)
  camera.updateMatrixWorld()
  show.updateMatrixWorld()
  const {profile,params,source,path}=show.geometry.attributes
  const opener=new T.Box3()
  let openingTime=Infinity,nextBurst=Infinity
  // Project the full spread, excluding ascent trails and the central flash.
  for(let i=0;i<profile.count;i++){
    if(params.getW(i)<=0)continue
    const at=params.getX(i)
    if(!profile.getX(i)){nextBurst=Math.min(nextBurst,at);continue}
    const point=new T.Vector3().fromBufferAttribute(path,i)
    const opening=profile.getX(i)===1
    if(opening)point.multiplyScalar(show.material.uniforms.crown.value)
    point.add(new T.Vector3().fromBufferAttribute(source,i))
    if(!opening){
      const u=show.material.uniforms
      point.multiplyScalar(profile.getX(i)===6?u.mottoScale.value:u.finaleScale.value)
    }
    point.applyMatrix4(show.matrixWorld).project(camera)
    assert(point.toArray().every(v=>Math.abs(v)<1))
    if(opening){
      openingTime=Math.min(openingTime,at)
      opener.expandByPoint(point)
    }
  }
  assert(openingTime>2&&nextBurst-openingTime>3)
  assert(opener.max.x-opener.min.x>1.4/Math.max(1,aspect))
  for(const [,name,at] of finales){
    weather.update(at+2-show.material.uniforms.clock.value)
    camera.rotation.x=weather.fireworkPitch(view.pitch,view)
    camera.updateMatrixWorld()
    show.updateMatrixWorld()
    const group=show.getObjectByName(name)
    assert(group.visible)
    const {target}=group.getObjectByName('图案火星').geometry.attributes
    const bounds=new T.Box3()
    for(let i=0;i<target.count;i++){
      const point=new T.Vector3().fromBufferAttribute(target,i).applyMatrix4(group.matrixWorld).project(camera)
      assert(point.toArray().every(v=>Math.abs(v)<1),name)
      bounds.expandByPoint(point)
    }
    assert(bounds.max.x-bounds.min.x>.85/Math.max(1,aspect),name)
  }
})

test('两枚压轴烟花各升空、开花一次，上一枚落尽再起，停止和重播均清空图案',()=>{
  const {show,weather,camera}=gateShow(16/9)
  const {profile,params}=show.geometry.attributes
  let previousEnd=0
  for(const [type,name,at,life] of finales){
    const group=show.getObjectByName(name)
    let rises=0,flashes=0
    for(let i=0;i<profile.count;i++){
      if(profile.getX(i)!==type)continue
      const start=params.getX(i)
      if(params.getW(i)<0){
        assert(start>=previousEnd&&Math.abs(start+params.getY(i)-at)<.001)
        rises++
      }else{
        assert(params.getW(i)===0&&Math.abs(start-at)<.001)
        flashes++
      }
    }
    assert.equal(rises,1)
    assert.equal(flashes,1)
    weather.update(at-.1-show.material.uniforms.clock.value)
    assert(!group.visible)
    weather.update(.2)
    assert(group.visible)
    weather.toggleFireworks(camera)
    assert(!group.visible)
    weather.toggleFireworks(camera)
    assert(!group.visible)
    previousEnd=at+life
    weather.update(previousEnd-.1)
    assert(group.visible)
    weather.update(.2)
    assert(!group.visible)
  }
  assert.equal(showDuration,167)
})

test('凤凰双翼由蓝渐青、尾羽下垂，金色 GDUT 居中，跨年花冠内的弧形祝词高于 2027',()=>{
  const {show}=gateShow(16/9)
  for(const [type,name,,life] of finales){
    const {target,grain,tint}=show.getObjectByName(name).getObjectByName('图案火星').geometry.attributes
    const roles=[[],[],[]]
    let gold=0,blueRoots=0,jadeTips=0
    assert(target.count>1000&&target.count===grain.count)
    for(let i=0;i<target.count;i++){
      assert(grain.getZ(i)<life)
      roles[grain.getY(i)].push(new T.Vector3().fromBufferAttribute(target,i))
      if(type!==2)continue
      const r=tint.getX(i),g=tint.getY(i),b=tint.getZ(i),x=Math.abs(target.getX(i))
      if(grain.getY(i)===1){
        if(r>g&&g>1.5*b)gold++
      }else if(target.getY(i)>0){
        if(x>13&&x<32&&b>g&&g>r)blueRoots++
        if(x>55&&g>b&&b>r)jadeTips++
      }
    }
    const [rim,title,year]=roles
    const frame=new T.Box3().setFromPoints(rim),text=new T.Box3().setFromPoints(title)
    assert(rim.length>200&&title.length>200)
    assert(frame.min.x<text.min.x&&frame.max.x>text.max.x)
    assert(frame.min.y<text.min.y&&frame.max.y>text.max.y)
    assert(text.min.x<-15&&text.max.x>15)
    if(type===2){
      for(const side of [-1,1])assert(rim.filter(p=>side*p.x>35&&p.y>15).length>20)
      assert(rim.some(p=>Math.abs(p.x)<10&&p.y>15),'头冠')
      assert(rim.some(p=>Math.abs(p.x)<8&&p.y<-28),'尾羽')
      assert(blueRoots>200&&jadeTips>200,'蓝色羽根和青绿色羽尖')
      const center=text.getCenter(new T.Vector3())
      assert(Math.abs(center.x)<4&&center.y<-5&&center.y>-20)
      assert(gold>title.length*.5&&text.max.z>text.min.z)
    }else{
      const digits=new T.Box3().setFromPoints(year)
      assert(year.length>100&&digits.min.x<-10&&digits.max.x>10)
      assert(digits.getCenter(new T.Vector3()).y<text.getCenter(new T.Vector3()).y-10)
      const ends=title.filter(p=>Math.abs(p.x)>text.max.x*.8)
      assert(ends.length&&Math.max(...ends.map(p=>p.y))<text.max.y-3)
      assert(rim.filter(p=>Math.hypot(p.x,p.y)>30).length>rim.length*.5)
    }
  }
})

const chaseAt=65.1,chaseEnd=70.49
const victoryAt=128.4,victoryEnd=victoryAt+13

test('三轮瀑布、祥云树与四个大花球间隔 0.5～0.7 秒，文字前后的常规烟花间隔 0.2～0.4 秒',()=>{
  const {show}=gateShow(16/9)
  const {params,profile}=show.geometry.attributes
  const spans=[]
  let openerEnd=0
  for(let i=0;i<params.count;i++){
    const at=params.getX(i),end=at+params.getY(i),type=profile.getX(i)
    if(type===1)openerEnd=Math.max(openerEnd,end)
    else if(type===0||type===4||type===6||type===7||type===8)spans.push([at,end])
  }
  // The chase and championship particles have their own local clocks.
  spans.push([chaseAt,chaseEnd],[victoryAt,victoryEnd])
  // Include ascending rockets, smoke and delayed crackles in each act's span.
  for(const name of ['九组扇花与垂柳','七彩祥云树','三重花芯与金色子母花']){
    for(const mesh of show.getObjectByName(name).children){
      const {origin,style}=mesh.geometry.attributes
      for(let i=0;i<origin.count;i++){
        const start=cascadeAt+origin.getW(i)*cascadeStretch
        spans.push([start,start+style.getX(i)*cascadeStretch])
      }
    }
  }
  let end=openerEnd
  const gaps=[]
  for(const [start,finish] of spans.sort((a,b)=>a[0]-b[0])){
    if(start>end+.001)gaps.push(start-end)
    end=Math.max(end,finish)
  }
  // Three sweeps, one tree, four solos, then the classic show.
  const rounds=3+1+4
  assert.equal(gaps.length,rounds+5+2+4+2)
  for(const [i,gap] of gaps.entries()){
    const [min,max]=i<=rounds?[.5,.7]:[.2,.4]
    assert(gap>=min&&gap<=max,`第 ${i+1} 处间隔为 ${gap} 秒，应在 ${min}～${max} 秒之间`)
  }
})

test('三尺玉后九组扇花齐射，彩色瀑布转为冰蓝，停止后重播复位',()=>{
  const {weather,show,camera}=gateShow(16/9)
  const curtain=show.getObjectByName('九组扇花与垂柳')
  assert(!curtain.parent.visible)
  function colorsAt(time){
    weather.update(time-show.material.uniforms.clock.value)
    const colors=new Set(),banks=new Set()
    for(const mesh of curtain.children){
      if(!mesh.visible||!mesh.material.defines.THREAD)continue
      const {origin,tint,style,travel}=mesh.geometry.attributes
      for(let i=0;i<origin.count;i++){
        const age=mesh.material.uniforms.age.value-origin.getW(i)
        if(age<0||age>=style.getX(i)||style.getZ(i)<=0)continue
        if(origin.getY(i)===-46)banks.add(Math.round(origin.getX(i)/30))
        if(travel.getW(i)<10)continue
        const r=tint.getX(i),g=tint.getY(i),b=tint.getZ(i)
        if(b>r&&b>g)colors.add('blue')
        if(r>g*2&&r>b*2)colors.add('red')
      }
    }
    return {colors,banks}
  }
  const warm=colorsAt(11.73)
  assert(curtain.parent.visible)
  assert.equal(warm.banks.size,9)
  assert.deepEqual(warm.colors,new Set(['red']))
  assert.deepEqual(colorsAt(18.8).colors,new Set(['red','blue']))
  assert.deepEqual(colorsAt(24.47).colors,new Set(['blue']))
  weather.update(4.1)
  assert(!curtain.parent.visible&&curtain.children.every(mesh=>!mesh.visible))
  weather.toggleFireworks(camera)
  assert(!curtain.parent.visible)
  weather.toggleFireworks(camera)
  assert(!curtain.parent.visible)
  assert.deepEqual(colorsAt(11.73),warm)
  assert.equal(show.getObjectByName(curtain.name),curtain)
})

test('红金、彩虹、冰蓝各齐射一次，三轮的声响、轨迹、闪光和彩烟均留在各自时段',()=>{
  const {curtain,reports}=fireworkCascade({strength:{value:1},mist:{value:null}})
  const rounds=[[8.8,15.6],[16.2,22],[22.5,28.4]]
  const reportsBeforeTree=reports.filter(({at})=>at<28.8)
  assert.equal(reportsBeforeTree.length,rounds.length)
  const layers=rounds.map(()=>new Set())
  for(const mesh of curtain.children){
    const {origin,style}=mesh.geometry.attributes
    const [kind]=Object.keys(mesh.material.defines)
    for(let i=0;i<origin.count;i++){
      const at=cascadeAt+origin.getW(i)*cascadeStretch
      const end=at+style.getX(i)*cascadeStretch
      const round=rounds.findIndex(([lo,hi])=>at>=lo&&end<=hi)
      assert(round>=0,`${kind} 在 ${at} 至 ${end} 秒重复或残留`)
      layers[round].add(kind)
    }
  }
  for(const [i,[lo,hi]] of rounds.entries()){
    assert.equal(reportsBeforeTree.filter(({at})=>at>=lo&&at<hi).length,1)
    assert.deepEqual(layers[i],new Set(['THREAD','LIGHT','SMOKE']))
  }
})

test('彩虹烟花只放一轮，彩烟随长丝垂下，长丝落过 50 个舞台单位仍在发光',()=>{
  const {show}=gateShow(16/9)
  const curtain=show.getObjectByName('九组扇花与垂柳')
  const peak=17.8
  let count=0,long=0,red=0,blue=0,lowSmoke=0
  for(const mesh of curtain.children){
    const {THREAD,SMOKE}=mesh.material.defines
    if(!THREAD&&!SMOKE)continue
    const {origin,travel,style,tint}=mesh.geometry.attributes
    for(let i=0;i<origin.count;i++){
      const at=cascadeAt+origin.getW(i)*cascadeStretch
      const r=tint.getX(i),g=tint.getY(i),b=tint.getZ(i)
      if(SMOKE){
        if(at>=peak-2&&at<=peak+4&&origin.getY(i)<-32&&(r>2*g||b>r))lowSmoke++
        continue
      }
      if(style.getZ(i)<=2.4)continue
      assert(Math.abs(at-peak)<2,`彩虹长丝在 ${at}s 额外出现`)
      count++
      if(r>2*g)red++
      if(b>r)blue++
      // Sample the crest and falling tip in the shader's local time.
      const y=t=>travel.getY(i)*(1-Math.exp(-2.6*t))-travel.getW(i)*t*t
      if(style.getX(i)>2&&y(.5)-y(2)>=50)long++
    }
  }
  assert(count>100&&long>=count*.9,`${peak}s: ${long}/${count}`)
  assert(red>count*.15&&blue>count*.15,`${peak}s: red=${red}, blue=${blue}`)
  assert(lowSmoke>20,`${peak}s: lowSmoke=${lowSmoke}`)
})

for(const [screen,aspect,height] of [['横屏',16/9,99.23],['竖屏',9/16,67.96]])
test(screen+'七彩祥云树保持原有高度和仰角，从画面下方升到半空后才分叉',()=>{
  const {weather,show,camera,view}=gateShow(aspect)
  const tree=show.getObjectByName('七彩祥云树')
  const anchor=()=>tree.localToWorld(new T.Vector3(0,-64,0))
  function pitchAt(time){
    weather.update(time-show.material.uniforms.clock.value)
    return weather.fireworkPitch(view.pitch,view)
  }
  const pitch=pitchAt(24.5),base=anchor()
  assert(Math.abs(base.y-height)<.1)
  assert.equal(pitchAt(28.88),pitch)
  camera.rotation.x=pitch
  camera.updateMatrixWorld()
  const {origin,travel,style}=tree.children.find(m=>m.material.defines.THREAD).geometry.attributes
  let lift=-1,opening=Infinity
  for(let i=0;i<origin.count;i++){
    if(style.getZ(i)>=0)continue
    if(travel.getW(i)===0&&origin.getY(i)<-90){
      if(lift<0||origin.getW(i)<origin.getW(lift))lift=i
    }else if(travel.getW(i)>0&&origin.getY(i)===-35)opening=Math.min(opening,origin.getW(i))
  }
  assert(lift>=0&&Number.isFinite(opening))
  const start=new T.Vector3().fromBufferAttribute(origin,lift)
  const fork=start.clone().add(new T.Vector3().fromBufferAttribute(travel,lift))
  assert(tree.localToWorld(start).project(camera).y<-1)
  assert(Math.abs(fork.y+35)<.01)
  assert(tree.localToWorld(fork).project(camera).toArray().every(v=>Math.abs(v)<1))
  const arrival=origin.getW(lift)+style.getX(lift)
  assert(arrival<=opening+.001&&opening-arrival<.3)
  const silverPaths=new Set()
  for(let i=0;i<origin.count;i++){
    if(travel.getW(i)>0&&style.getZ(i)<0&&origin.getW(i)<arrival+1){
      silverPaths.add(style.getW(i))
    }
  }
  assert(silverPaths.size>30,'分叉后的银白火束需要有不同的弯折轨迹')
  const smoke=tree.children.find(m=>m.material.defines.SMOKE).geometry.attributes
  let firstColor=Infinity
  for(let i=0;i<smoke.origin.count;i++){
    const {tint}=smoke
    if(Math.max(tint.getY(i),tint.getZ(i))>1.4*tint.getX(i)){
      firstColor=Math.min(firstColor,smoke.origin.getW(i))
    }
  }
  assert(firstColor>arrival+1&&firstColor<arrival+2.5,'先有银白火束，随后才有蓝绿彩烟')
  camera.rotation.y+=.6
  camera.updateMatrixWorld()
  weather.prepare({...view,yaw:camera.rotation.y},camera)
  for(const at of [34.3,41.18,45.2])assert.equal(pitchAt(at),pitch)
  assert.equal(weather.fireworkPitch(view.pitch,{flight:true}),view.pitch)
  assert(anchor().distanceTo(base)<1e-6)
})

test('冰蓝与大花球之间只放一幕七彩祥云树，彩烟与银白碎闪可重播',()=>{
  const {weather,show,camera}=gateShow(16/9)
  const tree=show.getObjectByName('七彩祥云树')
  const batches=()=>tree.children.map(m=>m.geometry.id)
  const original=batches()
  const hues=new Set(),color=new T.Color(),hsl={}
  let first=Infinity,last=0,silver=0
  for(const mesh of tree.children){
    const {SMOKE,LIGHT}=mesh.material.defines
    const {origin,style,tint}=mesh.geometry.attributes
    for(let i=0;i<origin.count;i++){
      const at=cascadeAt+origin.getW(i)*cascadeStretch
      first=Math.min(first,at)
      last=Math.max(last,at+style.getX(i)*cascadeStretch)
      const r=tint.getX(i),g=tint.getY(i),b=tint.getZ(i)
      const max=Math.max(r,g,b),min=Math.min(r,g,b)
      if(SMOKE&&min<.7*max){
        color.setRGB(r,g,b).getHSL(hsl)
        hues.add(Math.round(hsl.h*12)%12)
      }
      if(LIGHT&&style.getY(i)<3&&min>.75*max)silver++
    }
  }
  assert(first>=28.8&&first<29&&last>41&&last<41.3)
  assert(hues.size>=5&&silver>20)
  const visible=()=>tree.parent.visible&&tree.visible&&tree.children.some(m=>m.visible)
  weather.update(34.3)
  assert(visible())
  const anchor=tree.localToWorld(new T.Vector3(0,-64,0))
  weather.toggleFireworks(camera)
  weather.toggleFireworks(camera)
  assert(!visible())
  weather.update(34.3)
  assert(visible())
  assert(tree.localToWorld(new T.Vector3(0,-64,0)).distanceTo(anchor)<1e-6)
  assert.deepEqual(batches(),original)
  weather.update(45.2-34.3)
  assert(!visible())
})

test('多层花球和二次开花在横竖屏均入镜，散尽后接回原有烟花',()=>{
  for(const aspect of [16/9,9/16]){
    const {weather,show,camera,view}=gateShow(aspect)
    const shells=show.getObjectByName('三重花芯与金色子母花')
    weather.update(45.2)
    assert(shells.parent.visible&&shells.children.every(m=>m.visible))
    camera.rotation.x=weather.fireworkPitch(view.pitch,view)
    camera.updateMatrixWorld()
    show.updateMatrixWorld()
    const {origin,travel,style}=shells.children.find(m=>m.material.defines.THREAD).geometry.attributes
    const breaks=new Set(),flowers=new Set()
    for(let i=0;i<origin.count;i++){
      if(style.getZ(i)<0)continue
      const p=new T.Vector3().fromBufferAttribute(origin,i)
      if(p.length()>0)flowers.add(origin.getW(i))
      else breaks.add(Math.round(origin.getW(i)*cascadeStretch+cascadeAt))
      p.add(new T.Vector3().fromBufferAttribute(travel,i)).applyMatrix4(shells.matrixWorld).project(camera)
      assert(Math.abs(p.x)<1&&Math.abs(p.y)<1)
    }
    assert.deepEqual([...breaks],[44,51,58])
    assert.equal(flowers.size,39)
    weather.update(62.8-45.2)
    assert(!shells.parent.visible&&weather.showingFireworks)
  }
})

test('跑马灯花球只升空一次，追光后在外围多处二次开花，停止、重放和谢幕时清空',()=>{
  const {show,weather,camera}=gateShow(16/9)
  const {profile,params}=show.geometry.attributes
  let rises=0,flashes=0
  for(let i=0;i<profile.count;i++){
    if(profile.getX(i)!==7)continue
    const at=params.getX(i)
    if(params.getW(i)<0){
      assert(Math.abs(at-63.07)<.001&&Math.abs(at+params.getY(i)-chaseAt)<.001)
      rises++
    }else{
      assert(params.getW(i)===0&&Math.abs(at-chaseAt)<.001)
      flashes++
    }
  }
  assert.equal(rises,1)
  assert.equal(flashes,1)
  const group=show.getObjectByName('跑马灯 · 流光花球')
  const stars=group.getObjectByName('追光星群')
  const trails=group.children.find(m=>m.material.defines.THREAD)
  const sampleAt=time=>weather.update(time-show.material.uniforms.clock.value)
  const {age}=stars.material.uniforms
  assert.equal(trails.material.uniforms.age,age)
  sampleAt(chaseAt-.01)
  assert(!group.visible)
  sampleAt(chaseAt+.01)
  assert(group.visible&&stars.visible&&!trails.visible)
  sampleAt(chaseAt+3.09)
  assert(!trails.visible)
  sampleAt(chaseAt+3.5)
  assert(group.visible&&trails.visible&&Math.abs(age.value-3.5)<.001)
  weather.toggleFireworks(camera)
  assert(!group.visible)
  weather.toggleFireworks(camera)
  assert(!group.visible)
  sampleAt(chaseAt+1)
  assert(group.visible&&!trails.visible&&Math.abs(age.value-1)<.001)
  sampleAt(chaseEnd-.01)
  assert(group.visible)
  sampleAt(chaseEnd+.01)
  assert(!group.visible&&weather.showingFireworks)
})

test('追光按方向分布，蓝金花在载星末端绽放时下方仍有金色柳丝',()=>{
  const {show}=gateShow(16/9)
  const group=show.getObjectByName('跑马灯 · 流光花球')
  const stars=group.getObjectByName('追光星群')
  const {target,style}=stars.geometry.attributes
  const {drag,drop}=stars.material.uniforms
  const tips=[],angles=new Set()
  let tails=0
  for(let i=0;i<target.count;i++){
    const p=new T.Vector3().fromBufferAttribute(target,i)
    const life=style.getZ(i),willow=style.getW(i)
    if(willow){
      assert(p.y<0)
      if(life>3.45)tails++
    }else{
      assert(Math.abs(style.getX(i)-Math.atan2(p.y,p.x))<.001)
      angles.add(Math.round(style.getX(i)*4))
    }
    p.multiplyScalar(1-Math.exp(-drag.value*life))
    p.y-=drop.value*life*life
    tips.push({p,life,willow})
  }
  assert(angles.size>=16&&tails>15)
  const {origin,tint,style:petals}=group.children.find(m=>m.material.defines.THREAD).geometry.attributes
  const breaks=new Map()
  for(let i=0;i<origin.count;i++){
    const at=origin.getW(i)
    assert(at>=3.099&&at<=3.451&&at+petals.getX(i)<=chaseEnd-chaseAt+.001)
    if(!breaks.has(at)){
      const point=new T.Vector3().fromBufferAttribute(origin,i)
      const carrier=tips.find(({p,life})=>Math.abs(life-at)<.001&&p.distanceTo(point)<.001)
      assert(carrier,'二次爆点应跟随载星下落')
      breaks.set(at,{carrier,blue:0,gold:0})
    }
    const burst=breaks.get(at)
    if(tint.getZ(i)>tint.getX(i))burst.blue++
    if(tint.getX(i)>tint.getZ(i))burst.gold++
  }
  assert.equal(breaks.size,7)
  assert.equal([...breaks.values()].filter(b=>b.carrier.willow).length,2)
  for(const {blue,gold} of breaks.values())assert(blue>40&&gold>5)
})

const wordOffset=76.4

test('红金两行字之后只升空一枚烟花，三行字从同一爆点同时展开、一起散落',()=>{
  const shells=wordShells()
  const motto=shells.filter(s=>s.motto)
  assert.equal(motto.map(s=>s.word).join(''),'好用，耐用，实用听话，出活')
  const replies=shells.filter(s=>!s.motto)
  assert.equal(replies.length,1)
  const [reply]=replies
  assert.deepEqual(reply.lines.map(l=>l.word),['广工呀','我经常去','我还是那里的会员呢'])
  const {show}=gateShow(16/9)
  const {profile,params,source,path}=show.geometry.attributes
  const at=wordOffset+reply.at,end=wordOffset+reply.end
  const bounds=reply.lines.map(()=>new T.Box3())
  let rises=0,flashes=0
  for(let i=0;i<profile.count;i++){
    const start=params.getX(i),life=params.getY(i),trail=params.getW(i)
    if(profile.getX(i)!==4){
      assert(start<at-1.14||start>end,'文字期间不再加放其他烟花')
      continue
    }
    assert.equal(source.getX(i),0)
    assert.equal(source.getY(i),0)
    if(trail<0){
      assert(Math.abs(start+life-at)<.001)
      rises++
      continue
    }
    assert(Math.abs(start-at)<.001)
    if(trail===0){flashes++;continue}
    assert(start+life>=end-.321&&start+life<=end+.001)
    const point=new T.Vector3().fromBufferAttribute(path,i)
    const row=reply.lines.findIndex(l=>Math.abs(point.y-baseline(l,point.x))<12*l.scale)
    assert(row>=0)
    point.y-=baseline(reply.lines[row],point.x)
    bounds[row].expandByPoint(point)
  }
  assert.equal(rises,1)
  assert.equal(flashes,1)
  for(const [i,box] of bounds.entries()){
    const {word,scale}=reply.lines[i]
    assert(box.max.x-box.min.x>word.length*20*scale,word)
    assert(box.min.y<-7&&box.max.y>7,word)
  }
  assert(end-at-.32-.8-1.15>3.9,'三行文字留足阅读时间')
})

test('三色字焰的花冠和笔画共用一个爆点，横竖屏可读，重播时清空',()=>{
  const reply=wordShells().find(s=>s.lines)
  for(const aspect of [16/9,9/16]){
    const {weather,show,camera,view}=gateShow(aspect)
    const group=show.getObjectByName('广工 · 三色字焰')
    weather.update(wordOffset+reply.at-.05)
    assert(!group.visible)
    weather.update(2)
    assert(group.visible)
    camera.rotation.x=weather.fireworkPitch(view.pitch,view)
    camera.updateMatrixWorld()
    show.updateMatrixWorld()
    const sparks=group.getObjectByName('笔画火星')
    const {hub,target,grain}=sparks.geometry.attributes
    const point=new T.Vector3()
    let embers=0
    for(let i=0;i<hub.count;i++){
      assert.equal(point.fromBufferAttribute(hub,i).lengthSq(),0)
      if(grain.getW(i)>0)embers++
      point.fromBufferAttribute(target,i).applyMatrix4(group.matrixWorld).project(camera)
      assert(Math.abs(point.x)<1&&Math.abs(point.y)<1)
    }
    assert(embers>1000&&target.count>10000)
    const trails=group.children.find(m=>m.material.defines.THREAD)
    const {origin}=trails.geometry.attributes
    let primary=0,secondary=0
    for(let i=0;i<origin.count;i++){
      if(origin.getW(i)<.2){
        assert.equal(Math.hypot(origin.getX(i),origin.getY(i)),0)
        primary++
      }else{
        assert(Math.hypot(origin.getX(i),origin.getY(i))>48)
        secondary++
      }
    }
    assert(primary>400&&secondary>400)
    weather.update(wordOffset+reply.end-show.material.uniforms.clock.value+.01)
    assert(!group.visible)
    weather.toggleFireworks(camera)
    weather.toggleFireworks(camera)
    assert(!group.visible)
    weather.update(wordOffset+reply.at+1)
    assert(group.visible)
    weather.toggleFireworks(camera)
    assert(!group.visible)
  }
})

test('红金两行字的字芯和余烬同步升空，散尽后隐藏，重播不残留',()=>{
  const words=wordShells().filter(cue=>cue.motto)
  assert.equal(words.length,5)
  for(const aspect of [16/9,9/16]){
    const {weather,show,camera,view}=gateShow(aspect)
    const group=show.getObjectByName('广工 · 红金字焰')
    weather.update(wordOffset+16.6)
    assert(!group.visible)
    weather.update(3.4)
    assert(group.visible)
    camera.rotation.x=weather.fireworkPitch(view.pitch,view)
    camera.updateMatrixWorld()
    show.updateMatrixWorld()
    assert.equal(group.scale.x,show.material.uniforms.mottoScale.value)
    const sparks=group.getObjectByName('笔画火星')
    const {hub,target,grain}=sparks.geometry.attributes
    const {age,life}=sparks.material.uniforms
    assert(Math.abs(age.value-3.35)<.001)
    for(const mesh of group.children){
      if(mesh!==sparks)assert(mesh.userData.start>=0&&mesh.userData.end<=life.value+.001)
    }
    const counts=words.map(()=>({face:0,embers:0}))
    const point=new T.Vector3()
    for(let i=0;i<hub.count;i++){
      const x=hub.getX(i),y=hub.getY(i)
      const index=words.findIndex(word=>Math.abs(word.x-x)<.001&&word.y===y)
      assert(index>=0)
      assert(Math.abs(hub.getZ(i)+words[0].at-words[index].at)<.001)
      if(grain.getW(i)>0)counts[index].embers++
      else counts[index].face++
      point.fromBufferAttribute(target,i)
      point.x+=x
      point.y+=y
      assert(Math.abs(point.y)>2&&Math.sign(point.y)===Math.sign(y))
      point.applyMatrix4(group.matrixWorld).project(camera)
      assert(Math.abs(point.x)<1&&Math.abs(point.y)<1)
    }
    assert(counts.every(({face,embers})=>face>1000&&embers>100&&face>embers))
    weather.update(2.7)
    assert(!group.visible&&weather.showingFireworks)
    weather.toggleFireworks(camera)
    weather.toggleFireworks(camera)
    assert(!group.visible)
    weather.update(wordOffset+20)
    assert(group.visible)
    weather.toggleFireworks(camera)
    assert(!group.visible)
  }
})

test('广工男篮只升空一次，回望、23 号转场和夺冠共用一段时间，停止后重播复位',()=>{
  const {show,weather,camera}=gateShow(16/9)
  const {profile,params}=show.geometry.attributes
  const group=show.getObjectByName('广工男篮 · 从遗憾到荣耀')
  const {age}=group.getObjectByName('23号 · 星火').material.uniforms
  let rises=0
  for(let i=0;i<profile.count;i++){
    if(profile.getX(i)!==8||params.getW(i)>=0)continue
    assert(Math.abs(params.getX(i)-(victoryAt-1.77))<.001)
    assert(Math.abs(params.getX(i)+params.getY(i)-victoryAt)<.001)
    rises++
  }
  assert.equal(rises,1)
  const sampleAt=time=>weather.update(time-show.material.uniforms.clock.value)
  sampleAt(victoryAt-.01)
  assert(!group.visible)
  for(const t of [.01,2,6,7.01,9,12.99]){
    sampleAt(victoryAt+t)
    assert(group.visible&&Math.abs(age.value-t)<.001)
  }
  sampleAt(victoryEnd+.01)
  assert(!group.visible&&weather.showingFireworks)
  weather.toggleFireworks(camera)
  weather.toggleFireworks(camera)
  sampleAt(victoryAt+9)
  assert(group.visible)
  weather.toggleFireworks(camera)
  assert(!group.visible)
  weather.toggleFireworks(camera)
  sampleAt(victoryAt+1)
  assert(group.visible&&Math.abs(age.value-1)<.001)
})

test('2022 年的回望背影以红色球衣为主，人物轮廓和年份保留暖金色',()=>{
  const {show}=gateShow(16/9)
  const {grain,tint}=show.getObjectByName('23号 · 星火').geometry.attributes
  let portrait=0,red=0,gold=0,year=0
  for(let i=0;i<grain.count;i++){
    const role=grain.getY(i),r=tint.getX(i),g=tint.getY(i),b=tint.getZ(i)
    if(role===0){
      portrait++
      if(r>4*g&&g>b)red++
      if(r>g&&g>.35*r&&g>1.3*b)gold++
    }else if(role===3){
      year++
      assert(r>g&&g>2*b)
    }
  }
  assert(red>portrait*.5&&gold>portrait*.1&&year>100)
})

test('男篮两幅人物、球衣号码、年份和冠军题字都有独立星点，横竖屏人物完整入镜',()=>{
  for(const aspect of [16/9,9/16]){
    const {show,weather,camera,view}=gateShow(aspect)
    weather.update(victoryAt+2)
    camera.rotation.x=weather.fireworkPitch(view.pitch,view)
    camera.updateMatrixWorld()
    show.updateMatrixWorld()
    const stars=show.getObjectByName('23号 · 星火')
    const {target,grain}=stars.geometry.attributes
    const bounds=Array.from({length:5},()=>new T.Box3())
    const count=[0,0,0,0,0],point=new T.Vector3()
    assert.equal(target.count,grain.count)
    for(let i=0;i<target.count;i++){
      const role=grain.getY(i)
      point.fromBufferAttribute(target,i)
      bounds[role].expandByPoint(point)
      count[role]++
      if(role>1)continue
      point.applyMatrix4(stars.matrixWorld).project(camera)
      assert(Math.abs(point.x)<1&&Math.abs(point.y)<1)
    }
    assert(count.every(n=>n>50))
    for(const frame of bounds.slice(0,2)){
      const size=frame.getSize(new T.Vector3())
      assert(size.x>20&&size.y>35)
    }
  }
})

test('男篮全队星火中十一组号码与彗尾环绕 23 号，姓名分批亮起，汇聚后退场',()=>{
  assert.deepEqual(roster,[
    [1,'郭枭灿'],[3,'黄宇财'],[5,'钟国兴'],[7,'邵炜昀'],[8,'曾煜成'],[9,'陈威慈'],
    [10,'高宇锋'],[11,'卢健豪'],[12,'周泽源'],[13,'崔俊超'],[14,'张济洲'],[23,'陈国豪']
  ])
  assert.equal(coach,'于广龙')
  const names=new Map([[0,coach],...roster])
  for(const aspect of [16/9,1,9/16]){
    const {show,weather}=gateShow(aspect)
    const stars=show.getObjectByName('男篮 · 全队星火')
    const sampleAt=t=>weather.update(victoryAt+t-show.material.uniforms.clock.value)
    sampleAt(2.99)
    assert(!stars.visible)
    sampleAt(5)
    assert(stars.visible)
    const {target,grain,orbit}=stars.geometry.attributes
    assert.equal(target.count,grain.count)
    assert.equal(target.count,orbit.count)
    const counts=new Map(),angles=new Map(),starts=new Map()
    for(const number of names.keys())counts.set(number,[0,0,0])
    for(let i=0;i<target.count;i++){
      const number=grain.getY(i),role=grain.getZ(i)
      if(number===-1)continue
      assert(names.has(number),`未知球衣号码 ${number}`)
      assert([0,1,2].includes(role))
      counts.get(number)[role]++
      if(number===0||number===23)continue
      const angle=orbit.getX(i)
      if(!angles.has(number))angles.set(number,angle)
      assert.equal(angle,angles.get(number))
      if(role===1){
        const start=orbit.getY(i)
        if(!starts.has(number))starts.set(number,start)
        assert.equal(start,starts.get(number))
      }
    }
    for(const [number,name] of names){
      const [digits,letters,tail]=counts.get(number)
      assert(letters>50,`${name}的姓名星点不足`)
      if(number===0||number===23)assert.equal(digits+tail,0,name)
      else assert(digits>0&&tail>0,`${name}缺少号码或彗尾`)
    }
    assert.equal(new Set(angles.values()).size,11)
    assert(new Set(starts.values()).size>1,'姓名应错开亮起')
    sampleAt(8.01)
    assert(!stars.visible)
  }
})

test('校徽只取红色图案，保留细笔画及中英文校名的方向',()=>{
  const side=100,pixels=new Uint8ClampedArray(4*side*side).fill(255)
  const mark=(x,y,green,alpha=255)=>pixels.set([192,green,32,alpha],4*(side*y+x))
  mark(50,4,0)       // petal
  mark(50,16,0)      // English
  mark(40,40,0)      // monogram
  mark(60,40,0,0)    // transparent
  mark(50,82,150)    // thin calligraphy
  const {targets,grains}=emblemSparks(pixels,side)
  assert.equal(targets.length,4*3)
  assert.deepEqual(grains.filter((_,i)=>i%3===2),[0,1,0,1])
  assert(targets[1]>.9&&targets[6]<0&&targets[10]<-.6)
  assert(grains[10]>0&&grains[10]<1)
})

test('南门横竖屏都能看全校徽，放完再接 GDUT，重播不会残留',()=>{
  for(const aspect of [16/9,9/16]){
    const {weather,show,camera,view}=gateShow(aspect)
    const badge=show.getObjectByName('广东工业大学 · 校徽烟花')
    const {profile,params}=show.geometry.attributes
    let finale=Infinity
    for(let i=0;i<profile.count;i++){
      if(profile.getX(i)===2&&params.getW(i)===0)finale=Math.min(finale,params.getX(i))
    }
    weather.update(finale-6.4)
    assert(!badge.visible)
    weather.update(2.5)
    assert(badge.visible&&badge.material.uniforms.age.value>1)
    camera.rotation.x=weather.fireworkPitch(view.pitch,view)
    camera.updateMatrixWorld()
    show.updateMatrixWorld()
    for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]]){
      const point=new T.Vector3(x,y,0).applyMatrix4(badge.matrixWorld).project(camera)
      assert(point.toArray().every(v=>Math.abs(v)<1))
      assert(Math.hypot(point.x*aspect,point.y)>.5*Math.min(1,aspect))
    }
    weather.update(finale-show.material.uniforms.clock.value+.01)
    assert(!badge.visible&&weather.showingFireworks)
    camera.rotation.x=view.pitch
    weather.toggleFireworks(camera)
    weather.toggleFireworks(camera)
    weather.update(finale-3.4)
    assert(badge.visible)
    weather.toggleFireworks(camera)
    assert(!badge.visible)
    weather.toggleFireworks(camera)
    assert(!badge.visible&&weather.showingFireworks)
    assert.equal(show.getObjectByName(badge.name),badge)
  }
})

test('雨夜能手动停止、重放烟花，切回白天自动停止',()=>{
  const {scene,camera,weather,look}=setup()
  weather.set('rain',true)
  look(.5)
  let ends=0
  const toggle=()=>weather.toggleFireworks(camera,()=>ends++)
  toggle()
  const count=scene.children.length
  assert(scene.getObjectByName('雨雪').visible&&weather.showingFireworks)
  weather.update(showDuration/2)
  assert(weather.fireworkPitch(.5)>.5)
  toggle()
  assert(!weather.showingFireworks)
  assert.equal(weather.fireworkPitch(.5),.5)
  assert.equal(ends,1)
  toggle()
  weather.update(showDuration/2)
  assert(weather.showingFireworks)
  weather.update(showDuration/2)
  assert(!weather.showingFireworks)
  assert.equal(ends,2)
  toggle()
  assert.equal(scene.children.length,count)
  weather.update(4)
  assert(weather.fireworkPitch(.5)>.5)
  weather.set('rain',false)
  assert(!weather.showingFireworks)
  assert.equal(weather.fireworkPitch(.5),.5)
  assert.equal(ends,3)
})
