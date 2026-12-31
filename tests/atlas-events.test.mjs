import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createEvents} from '../packages/events/atlas.mjs'
import {campusSpots} from '../packages/profile/landmarks.js'
import {where as dongfengInterior} from '../campuses/dongfeng-road/src/indoor-plan.mjs'

for (const campusId of ['dongfeng-road', 'shahe', 'panyu', 'jieyang']) {
  test(campusId + ' medals, night and fireworks use the local walking model', async () => {
    const src = '../campuses/' + campusId + '/src/'
    const {campus} = await import(src + 'campus.mjs')
    const {makeNavigation, stops} = await import(src + 'navigation.mjs')
    const camp = campus(), nav = makeNavigation(camp), spots = campusSpots[campusId]
    const scene = new T.Scene(), day = new T.Group()
    const sun = new T.DirectionalLight(), fill = new T.DirectionalLight()
    const sky = new T.HemisphereLight()
    scene.add(day, camp, sun, sky, fill)
    scene.background = new T.Color('#dfeae9')
    scene.fog = new T.FogExp2(0xd7e6e6, .0042)
    const camera = new T.PerspectiveCamera(65, 1.5, .08, 1850)
    const found = []
    const events = createEvents({campusId, spots, scene, camp, sun, sky, fill,
      where:campusId === 'dongfeng-road' ? dongfengInterior : undefined,
      onCollect:id => found.push(id), redraw() {}, onChange() {}})
    function frame(p, dt = 1/60) {
      camera.position.set(p.x, p.y + 1.63, p.z)
      camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ')
      return events.update(dt, p, camera, day)
    }

    // A fresh gate view must stay still, with every distant emblem hidden.
    const gate = nav.spawn(stops.gate)
    assert.equal(frame(gate), false)
    assert.deepEqual(found, [])
    assert.equal(spots.length, 6)
    assert.equal(new Set(spots.map(s => s.id)).size, 6)
    for (const spot of spots) {
      const p = nav.spawn(stops[spot.place])
      const dx = spot.x - p.x, dz = spot.z - p.z
      const distance = Math.hypot(dx, dz)
      assert.ok(distance > 1.35 && distance < 20, spot.id)
      frame(p)
      const emblem = scene.getObjectByName('金色校徽 · ' + spot.id)
      assert.equal(emblem.visible, true, spot.id)
      // First clue must work by holding W at the original heading. Subsequent
      // clues allow turning or strafing. move() checks collisions every 12 cm.
      const moved = spot === spots[0]
        ? nav.move(p, -8 * Math.sin(p.yaw), -8 * Math.cos(p.yaw))
        : nav.move(p, dx, dz)
      assert.ok(Math.abs(moved - distance) < .001, spot.id)
      assert.ok(Math.hypot(p.x - spot.x, p.z - spot.z) < .001, spot.id)
      assert.ok(Math.abs(p.y - spot.ground) < .001, spot.id)
      frame({...p, driving:true, ground:p.y - 3.8})
      frame({...p, ground:p.y + 3.8})
      assert.ok(!found.includes(spot.id))
      frame({...p, driving:spot === spots[0]})
      assert.ok(found.includes(spot.id))
      frame(p)
      assert.equal(emblem.visible, false)
    }
    assert.deepEqual(found, spots.map(s => s.id))

    // At the north gate the optical axis differs from the centre of the
    // image. Reproduce the narrowest supported gate lens on a wide screen.
    if (campusId === 'jieyang') {
      camera.fov = 31
      const shift = -450 * Math.tan(gate.pitch) / Math.tan(camera.fov * Math.PI / 360)
      camera.setViewOffset(1800, 900, 0, shift, 1800, 900)
      gate.pitch = 0
    }
    frame(gate)
    assert.equal(events.toggleFireworks(), '')
    assert.equal(frame(gate, 3.5), true)
    assert.ok(events.night && events.playing)
    assert.equal(day.visible, false)
    assert.ok(scene.getObjectByName('烟花 · 校园照明').intensity > 0)
    assert.ok(camera.rotation.x > gate.pitch)
    if (campusId === 'jieyang') {
      const center = scene.getObjectByName('夜空 · 烟花秀').position.clone().project(camera)
      assert.ok(Math.abs(center.y) < .2, 'the shifted lens keeps the show centred')
      const nightFog = scene.fog.density
      scene.fog.density = .0012
      frame(gate)
      assert.equal(scene.fog.density, nightFog)
    }
    if (stops.class808 || stops.atrium) {
      frame(nav.spawn(stops.class808 ?? stops.atrium))
      assert.equal(events.playing, false)
      assert.match(events.toggleFireworks(), /室外/)
    }
    events.setNight(false)
    assert.ok(day.visible && !events.night && !events.playing)
    assert.equal(scene.fog.density, .0042)
    events.exit()
  })
}
