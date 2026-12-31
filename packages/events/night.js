import * as T from 'three'
import {precipitation,climates} from '../../campuses/university-town/src/campusWeather.js'
import {skyDome} from '../../campuses/university-town/src/campusSky.js'
import {fireworkShow} from '../../campuses/university-town/src/fireworks.js'
import {noiseTexture} from '../../campuses/university-town/src/materials.js'

// Share the show, world-space burst centres and moon with University Town.
// Each atlas keeps its own daytime sky, lighting, fog and indoor materials.
export function nightStage({scene, sun, sky, fill, redraw, onChange}) {
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const noise = noiseTexture()
  const dome = skyDome(scene, noise)
  let spray
  const show = fireworkShow(scene, noise)
  const {light} = show
  const uniforms = dome.material.uniforms
  uniforms.night.value = 1
  uniforms.burstCenters.value = light.bands.map(b => b.position)
  uniforms.burstColors.value = light.bands.map(b => b.color)
  uniforms.fireworkColor.value = light.color
  uniforms.fireworkPosition.value = light.position
  // Keep the same light count for every volley, avoiding shader recompilation.
  const flash = new T.PointLight(0, 0, 680)
  flash.name = '烟花 · 校园照明'
  scene.add(flash)
  dome.visible = false
  const horizon = new T.Color('#253959'), ambient = new T.Color('#afccf8')
  const ground = new T.Color('#9da9cc'), bounce = new T.Color()
  const daylight = [sun, sky, fill].map(lamp => ({
    lamp, color:lamp.color.clone(), intensity:lamp.intensity,
  }))
  const dayGround = sky.groundColor.clone(), background = scene.background.clone()
  let original, fog, timer

  function enable(daySky) {
    if (original === daySky) return
    original = daySky
    original.visible = false
    dome.visible = true
    fog = scene.fog?.clone()
    sun.color.set('#afc8ff')
    sun.intensity = .237
    fill.intensity = .08
    if (scene.fog) scene.fog.density = .0056
  }
  function illuminate(indoors) {
    const color = light.color
    flash.position.copy(light.position)
    flash.color.copy(color)
    flash.intensity = color.r || color.g || color.b ? 280000 : 0
    sky.intensity = indoors ? 1.35 : .65
    sky.color.copy(ambient).add(bounce.copy(color).multiplyScalar(2.32))
    sky.groundColor.copy(ground).add(bounce.copy(color).multiplyScalar(.58))
    const edge = uniforms.horizon.value
    edge.copy(horizon).add(bounce.copy(color).multiplyScalar(.082))
    scene.background.copy(edge)
    scene.fog?.color.copy(edge)
  }
  function disable() {
    clearTimeout(timer)
    timer = null
    show.stop()
    if (!original) return
    original.visible = true
    original = null
    dome.visible = false
    if(spray)spray.visible=false
    for (const {lamp, color, intensity} of daylight) {
      lamp.color.copy(color)
      lamp.intensity = intensity
    }
    sky.groundColor.copy(dayGround)
    flash.intensity = 0
    scene.background.copy(background)
    if (scene.fog && fog) {
      scene.fog.color.copy(fog.color)
      scene.fog.density = fog.density
    }
  }
  function start(camera) {
    show.start(camera, reduced?.matches, () => {
      onChange()
      redraw()
    })
  }
  function update(dt, camera, daySky, indoors,weather='clear',night=true) {
    enable(daySky)
    if (indoors) show.stop()
    const climate=climates[weather]
    uniforms.night.value=night?1:0
    uniforms.cover.value=climate.cover
    uniforms.sunset.value=weather==='sunset'?1:0
    if(climate.flakes&&!spray)spray=precipitation(scene,dome,{value:null,useTerrain:false})
    if(spray){
      spray.visible=!!climate.flakes&&!indoors
      spray.geometry.instanceCount=climate.flakes??0
    }
    if (!reduced?.matches||spray?.visible) uniforms.time.value += dt
    if(!night){
      sun.color.set(climate.beam)
      sun.intensity=climate.sun
      sky.intensity=climate.ambient
      sky.color.set(climate.shade)
      sky.groundColor.set(climate.sand)
      fill.intensity=daylight[2].intensity
      uniforms.horizon.value.set(climate.fog)
      scene.background.copy(uniforms.horizon.value)
      if(scene.fog){
        scene.fog.color.copy(scene.background)
        scene.fog.density=(fog?.density??.004)*climate.mist
      }
      return !!spray?.visible
    }
    const animate = show.update(dt)
    if (show.playing) {
      // The walker rebuilds the camera each frame. Its saved pitch stays intact.
      camera.rotation.x = show.pitch(camera.rotation.x)
      camera.updateMatrixWorld()
    }
    illuminate(indoors)
    // The atlas sleeps at rest. Tick clouds at low frequency between shows.
    if (!indoors && !animate && !reduced?.matches && !timer && typeof window !== 'undefined') {
      timer = setTimeout(() => { timer = null; redraw() }, 100)
    }
    return animate||!!spray?.visible
  }
  return {start, update, disable, stop:show.stop, get playing() { return show.playing }, uniforms}
}
