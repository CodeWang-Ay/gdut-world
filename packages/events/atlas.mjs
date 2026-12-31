import {nightStage} from './night.js'
import {emblemInReach} from './emblemPickup.js'
import {goldEmblems} from '../../campuses/university-town/src/goldEmblems.js'
import {sunsetWater} from '../../campuses/university-town/src/sunsetWater.js'
import {headlightUniforms,headlightDeclarations,projectHeadlights} from '../../campuses/university-town/src/headlightBeam.js'

// Match each campus's water shader by mesh height and vertex colour. Other
// campuses have dry paving at these elevations and must not reflect bursts.
const water = {
  longdong:'fieldPos.y < -.5 && fieldPos.y > -.7 && ink.b > ink.r * 1.6',
  jieyang:'abs(fieldPos.y-.031) < .0006 && ink.b > ink.r*1.8 && ink.g > ink.r*1.9',
}

// Walk tiles share the exterior material. Extend its existing AO and surface
// hooks so the board and the daytime walk retain their original appearance.
function nightSurfaces(material, sky, campusId, beam) {
  const compile = material.onBeforeCompile
  const key = material.customProgramCacheKey()
  const night = {value:0}, headlights = {value:false}
  const lamps = headlightUniforms(beam)
  material.customProgramCacheKey = () => key + ':' + campusId + '-night'
  material.onBeforeCompile = function(shader, renderer) {
    compile.call(this, shader, renderer)
    Object.assign(shader.uniforms, {
      night, sunset:sky.sunset, sunsetDir:sky.sunsetDir, lakeTime:sky.time,
      fireworkColor:sky.fireworkColor, fireworkPosition:sky.fireworkPosition,
      ...lamps, headlights, campusNoise:sky.mist, campusCover:sky.cover,
    })
    shader.fragmentShader = `uniform float night,lakeTime,campusCover;
      uniform bool headlights;
      uniform sampler2D campusNoise;
      ${headlightDeclarations}
    ` + sunsetWater +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        if(night > .5) {
          vec3 ink = vColor.rgb;
          if(${water[campusId] ?? 'false'}) {
            vec2 wave = sin(fieldPos.xz * vec2(1.35,3.67) + lakeTime * vec2(.9,-1.3));
            outgoingLight = skyWater(outgoingLight, cameraPosition-fieldPos, wave,
              .5 + .5*sin(fieldPos.z*6.4 + wave.x + lakeTime));
          } else if(fieldPos.y > 2. && ink.b > ink.r*1.38 && ink.g > ink.r*1.24 &&
                    ink.r < .31 && ink.b > ink.g*.91 && abs(inverseTransformDirection(normal,viewMatrix).y) < .93) {
            // Cluster warm lights by window bay and storey, fixed in world space.
            vec2 bay = floor(vec2(dot(fieldPos.xz,vec2(.77,.63))/3.6,fieldPos.y/3.8));
            float lamp = grain(bay);
            if(lamp > .61) outgoingLight += vec3(.50,.293,.106)*lamp;
          }
        }
        if(headlights) {
          vec3 campusPos = fieldPos;
          float campusNight = night;
          ${projectHeadlights}
        }
        #include <opaque_fragment>
      `)
  }
  material.needsUpdate = true
  return {night,headlights}
}

// Jieyang's circular reading room has no indoor-plan module. Use the
// bounding volume of the actual roof, excluding the open entrance stairs.
function libraryInterior(camp) {
  const roof = camp.getObjectByName('图书馆 · 六层环形阅览室与屋面')?.geometry.boundingSphere
  if (!roof) return
  const {center, radius} = roof
  return (x, y, z) => (y >= 7.7 || (y >= .54 && y <= .56)) &&
    y < center.y && Math.hypot(x - center.x, z - center.z) < radius
}

// The architectural view at Jieyang's gate uses a shifted lens. Start the
// show from the optical centre of that frame, leaving the walker's view intact.
function showView(camera) {
  if (!camera.view?.enabled || !camera.view.offsetY) return camera
  const m = camera.projectionMatrix.elements
  // Keep the corrected aim but follow the real lens when the phone rotates.
  const rotation = camera.rotation.clone()
  rotation.x += Math.atan2(m[9], m[5])
  return {
    position:camera.position, rotation,
    get aspect(){ return camera.aspect },
    get fov(){ return camera.fov },
  }
}

export function createEvents({scene, sun, sky, fill, camp, redraw, onCollect, onChange, campusId, spots, where, getBeam}) {
  const inside = where ?? (campusId === 'jieyang' ? libraryInterior(camp) : undefined)
  const medals = goldEmblems(scene, spots)
  let found = new Set()
  let stage, surface, camera, driving = false, indoors = false, night = false

  function setCollected(ids) {
    found = new Set(ids)
    medals.sync(found)
    redraw()
  }
  function collect(dt, player, rideStart) {
    for (const spot of spots) {
      if (found.has(spot.id) || !emblemInReach(spot, player, rideStart)) continue
      found.add(spot.id)
      medals.collect(spot.id)
      onCollect(spot.id)
    }
    return medals.update(dt, {x:player.x, z:player.z, ground:player.ground ?? player.y})
  }
  function daylight() {
    if (surface) {
      surface.night.value = 0
      stage.uniforms.cover.value = 0
    }
    stage?.disable()
  }
  let weather='clear'
  function setWeather(value){
    if(!['clear','sunset','rain','snow','heavySnow'].includes(value))return
    if(!night)daylight()
    weather=value
    redraw()
  }
  function setNight(value) {
    if (night === value) return
    night = value
    daylight()
    onChange()
    redraw()
  }
  function prepareNight() {
    if (stage) return
    stage = nightStage({scene, sun, sky, fill, redraw, onChange})
    surface = nightSurfaces(camp.children[0].material, stage.uniforms, campusId, getBeam?.())
  }
  function toggleFireworks() {
    if (stage?.playing) {
      stage.stop()
      return ''
    }
    if (!camera || indoors) return '请到室外看烟花'
    // The chase camera looks down at the road. The show raises it automatically.
    const view = showView(camera)
    if (view.rotation.x + view.fov * Math.PI / 360 < (driving ? 0 : .33)) return '请抬头看向夜空再放烟花'
    if(!night)daylight()
    prepareNight()
    night = true
    stage.start(view)
    onChange()
    redraw()
    return ''
  }
  function update(dt, player, lens, daySky, skipCollection=false, rideStart) {
    camera = lens
    driving = !!player.driving
    indoors = !!inside?.(player.x, player.ground ?? player.y, player.z)
    const active = !skipCollection && collect(dt, player, rideStart)
    // Vehicles are created on the first walk. A manual daytime switch may
    // need the projection before the sky has ever changed.
    const clearDay = !night && weather === 'clear'
    if (!stage && clearDay) {
      const beam = driving ? getBeam?.() : null
      if (!beam?.direction.lengthSq()) return active
    }
    prepareNight()
    surface.headlights.value = driving
    if (clearDay) return active
    surface.night.value = night?1:0
    const animate = stage.update(dt, camera, daySky, indoors,weather,night)
    // Jieyang's walker updates its long-range daytime fog on every frame.
    if (night && campusId === 'jieyang' && scene.fog) scene.fog.density = .0028
    return animate || active
  }
  function exit() {
    camera = null
    if (surface) surface.headlights.value = false
    medals.update(0, null)
    daylight()
  }
  return {
    update, exit, setWeather, get weather(){return weather}, setNight, setCollected, toggleFireworks, stop:() => stage?.stop(),
    get night() { return night }, get playing() { return !!stage?.playing },
  }
}
