import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {build} from 'esbuild'
import {inlineAssets} from '../packages/events/inlineAssets.mjs'
import {campus} from '../campuses/longdong/src/campus.mjs'
import {makeNavigation, stops} from '../campuses/longdong/src/navigation.mjs'
import {createEvents, spots} from '../campuses/longdong/src/events.mjs'
import {showDuration} from '../campuses/university-town/src/fireworks.js'
import {headlightBeam} from '../campuses/university-town/src/headlightBeam.js'

const nav = makeNavigation(campus())

function setup(beam) {
  const scene = new T.Scene(), camp = new T.Group(), day = new T.Group()
  scene.background = new T.Color('#dfeae9')
  scene.fog = new T.FogExp2(0xd7e6e6, .0042)
  const camera = new T.PerspectiveCamera(65, 1.5, .08, 1850)
  const sun = new T.DirectionalLight(), fill = new T.DirectionalLight()
  const sky = new T.HemisphereLight()
  scene.add(day, camp, sky, sun, fill)
  camp.add(new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial()))
  const found = []
  const events = createEvents({scene, camp, sun, sky, fill, getBeam:() => beam,
    onCollect:id => found.push(id), redraw() {}, onChange() {}})
  function frame(p, dt = 1/60) {
    camera.position.set(p.x, p.y + 1.63, p.z)
    camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ')
    return events.update(dt, p, camera, day)
  }
  return {events, frame, found, scene, camera, day, sun, sky, camp}
}

test('a daytime beam follows the car across weather changes and disappears outside the drive', () => {
  const beam = headlightBeam(), car = new T.Group()
  const {events, frame, day, camp} = setup(beam)
  const p = {...nav.spawn(stops.gate), driving:true}
  const material = camp.children[0].material
  frame(p)
  assert.equal(material.onBeforeCompile, T.Material.prototype.onBeforeCompile)
  beam.update(car, 'ae86', null, true)
  frame(p)
  const shader = {...T.ShaderLib.standard, uniforms:{}}
  material.onBeforeCompile(shader)
  const u = shader.uniforms
  assert.ok(day.visible && !events.night)
  assert.equal(u.beamOrigin.value, beam.origin)
  assert.equal(u.beamHigh.value, 1)
  assert.ok(u.headlights.value)
  car.rotation.y = Math.PI / 2
  beam.update(car, 'ae86', null, false)
  events.setWeather('rain')
  frame(p)
  assert.equal(u.campusCover.value, 1)
  assert.ok(u.beamDirection.value.x < -.99)
  assert.equal(u.beamHigh.value, 0)
  events.setWeather('clear')
  frame(p)
  assert.equal(u.campusCover.value, 0)
  events.exit()
  assert.equal(u.headlights.value, false)
  frame(p)
  assert.equal(u.headlights.value, true)
  frame({...p, driving:false})
  assert.equal(u.headlights.value, false)
})

test('each Longdong medal has a walkable approach and only its own floor counts', () => {
  const {frame, found, scene} = setup()
  assert.equal(new Set(spots.map(s => s.id)).size, 6)
  for (const spot of spots) {
    const p = nav.spawn(stops[spot.place])
    const dx = spot.x - p.x, dz = spot.z - p.z
    const distance = Math.hypot(dx, dz)
    assert.ok(distance > 1.35)
    frame(p)
    assert.equal(found.includes(spot.id), false)
    // move() tests collision and height changes in increments of at most 12 cm.
    assert.ok(Math.abs(nav.move(p, dx, dz) - distance) < .001, spot.id)
    assert.ok(Math.abs(p.y - spot.ground) < .001, spot.id)
    frame({...p, driving:true, y:p.y - 3.85})
    frame({...p, y:p.y + 3.85})
    assert.equal(found.includes(spot.id), false)
    assert.equal(frame({...p, driving:spot === spots[0]}), true)
    assert.ok(found.includes(spot.id))
    assert.equal(scene.getObjectByName('金色校徽 · ' + spot.id).visible, false)
    frame(p)
    assert.equal(found.filter(id => id === spot.id).length, 1)
  }
  const restored = setup()
  restored.events.setCollected(found)
  for (const spot of spots) restored.frame({...spot, y:spot.ground, pitch:0, yaw:0})
  assert.deepEqual(restored.found, [])
})

test('outdoor fireworks tilt only the camera, light the scene, and return to night or the daytime map', () => {
  const {events, frame, scene, camera, day, sun, sky} = setup()
  const p = nav.spawn(stops.gate), indoors = nav.spawn(stops.atrium)
  const original = [scene.background, scene.fog.color, sun.color, sky.color].map(c => c.clone())
  frame(indoors)
  assert.match(events.toggleFireworks(), /室外/)
  assert.equal(events.night, false)
  // The chase camera can see a narrower strip of sky than the standing player.
  camera.fov = 61
  frame({...p, driving:true, pitch:-.28})
  assert.equal(events.toggleFireworks(), '')
  assert.ok(events.playing)
  events.stop()
  frame(p)
  assert.equal(events.toggleFireworks(), '')
  assert.ok(events.playing && events.night)
  const pitch = p.pitch
  assert.equal(frame(p, 3.5), true)
  assert.ok(camera.rotation.x > pitch)
  assert.equal(p.pitch, pitch)
  assert.equal(day.visible, false)
  const flash = scene.getObjectByName('烟花 · 校园照明')
  assert.ok(flash.intensity > 0)
  frame(p, showDuration)
  assert.equal(events.playing, false)
  assert.equal(events.night, true)
  assert.equal(flash.intensity, 0)
  events.toggleFireworks()
  frame(p, 3.5)
  events.toggleFireworks()
  frame(p)
  assert.equal(events.playing, false)
  assert.equal(flash.intensity, 0)
  assert.equal(camera.rotation.x, p.pitch)
  events.toggleFireworks()
  frame(indoors)
  assert.equal(events.playing, false)
  frame(p)
  events.toggleFireworks()
  events.exit()
  assert.ok(!events.playing && events.night && day.visible)
  assert.deepEqual([scene.background, scene.fog.color, sun.color, sky.color], original)
  frame(p)
  assert.equal(day.visible, false)
  events.toggleFireworks()
  events.setNight(false)
  assert.ok(!events.playing && !events.night && day.visible)
  assert.equal(scene.fog.density, .0042)
})

test('offline event bundle embeds both the university seal and the lunar texture', async () => {
  const {outputFiles, warnings} = await build({
    entryPoints:['campuses/longdong/src/events.mjs'], bundle:true,
    format:'iife', globalName:'events', minify:true, write:false, plugins:[inlineAssets],
  })
  assert.deepEqual(warnings, [])
  assert.equal(outputFiles.length, 1)
  const script = outputFiles[0].text
  assert.ok(script.includes('data:image/png;base64,'))
  assert.ok(script.includes('data:image/jpeg;base64,'))
  assert.ok(!script.includes('import.meta'))
})
