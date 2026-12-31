import * as THREE from 'three'

const TAU = Math.PI * 2
const up = new THREE.Vector3(0, 1, 0)
const v = p => new THREE.Vector3(...p)
const rot = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))

// Build each prop once. The parts share an indexed, vertex-coloured mesh
// so the number of draw calls stays independent of the number of bicycles.
function model() {
  const position = [], normal = [], color = [], indices = []
  const col = new THREE.Color()
  function add(geo, at, tint, orientation, size) {
    const offset = position.length / 3
    if (size) geo.scale(...size)
    if (orientation) geo.applyQuaternion(orientation)
    geo.translate(...at)
    col.setHex(tint)
    const { position: p, normal: n } = geo.attributes
    for (let i = 0; i < p.count; i++) {
      position.push(p.getX(i), p.getY(i), p.getZ(i))
      normal.push(n.getX(i), n.getY(i), n.getZ(i))
      color.push(col.r, col.g, col.b)
    }
    for (const index of geo.index.array) indices.push(index + offset)
  }
  function box(at, size, tint, orientation) {
    add(new THREE.BoxGeometry(...size), at, tint, orientation)
  }
  function tube(start, end, radius, tint, n = 7, open = false, topRadius = radius) {
    const a = v(start), b = v(end), d = b.clone().sub(a)
    const q = new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize())
    add(new THREE.CylinderGeometry(topRadius, radius, d.length(), n, 1, open), a.lerp(b, .5).toArray(), tint, q)
  }
  function path(points, r, tint, n = 6) {
    for (let i = 1; i < points.length; i++) tube(points[i - 1], points[i], r, tint, n, true)
  }
  function oval(at, size, tint) {
    add(new THREE.SphereGeometry(1, 10, 6), at, tint, undefined, size)
  }
  function finish() {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(color, 3))
    geo.setIndex(indices)
    geo.computeBoundingSphere()
    return geo
  }
  return { add, box, tube, path, oval, finish }
}

// Meshes are per rack, but every rack can share the frame and spoke geometry.
const frames = new Map()
export const bikeBatches = new WeakMap()
function bicycle(blue, green = false) {
  const enamel = green ? 0x15847d : blue ? 0x099ce5 : 0xffb908
  if (frames.has(enamel)) return frames.get(enamel)
  const { add, box, tube, path, oval, finish } = model()
  const accent = green ? 0x0c534d : blue ? 0x075db1 : 0xef8100
  const dark = 0x24292f, rubber = 0x191c21, alloy = 0xabb4b9, gunmetal = 0x464e54
  const frame = blue ? 0xf1f1eb : enamel
  for (const x of [-.54, .54]) {
    const centre = [x, .32, 0]
    add(new THREE.TorusGeometry(.294, .026, 7, 32), centre, rubber)
    add(new THREE.TorusGeometry(.264, .012, 4, 28), centre, gunmetal)
    tube([x,.32,-.056], [x,.32,.056], .039, alloy, 8)
    for (let j = 0; j < 18; j++) {
      const a = TAU * j / 18
      tube([x,.32, j % 2 ? .028 : -.028], [x + .264 * Math.cos(a), .32 + .264 * Math.sin(a), 0],
        .0025, 0x94a2ac, 3, true)
    }
    for (const s of [-1, 1]) {
      const spoke = s * .235
      box([x + spoke, .32, 0], [.019, .054, .013], 0xff9610)
      tube([x,.32,.05*s], [x,.32,.066*s], .02, dark, 6)
    }
    // Each fender is an arc of a wide, thin strip, separate from the tyre.
    const rear = x < 0
    add(new THREE.TorusGeometry(.345, .013, 6, 18, rear ? 2.86 : 1.91),
      centre, rear ? enamel : gunmetal, rot(0, 0, rear ? .15 : .72), [1, 1, 3.2])
  }
  const crank = [-.075, .302, 0]
  for (const s of [-1, 1]) {
    const z = s * .046
    tube([-.54,.32,z], [-.075,.302,s*.026], .015, frame, 6, true)
    tube([-.54,.32,z], [-.174,.677,s*.024], .014, frame, 6, true)
    tube([.54,.32,z], [.431,.69,s*.037], .019, enamel, 6, true, .027)
    tube([.431,.69,s*.037], [.422,.716,0], .026, enamel, 6, true)
  }
  tube(crank, [-.18,.712,0], .033, frame, 9)
  path([crank, [.061,.321,0], [.17,.407,0], [.416,.78,0]], .042, frame, 9)
  for (const joint of [[.061,.321,0], [.17,.407,0]]) {
    add(new THREE.SphereGeometry(.042, 8, 5), joint, frame)
  }
  tube([-.145,.543,0], [.181,.433,0], .017, frame, 6, true)
  tube([.43,.695,0], [.37,.918,0], .041, enamel, 9)
  tube([.376,.893,0], [.368,.92,0], .043, accent, 9)
  tube([.372,.917,0], [.339,1.04,0], .023, dark)
  tube([.352,1.022,0], [.402,1.045,0], .02, dark)
  // Narrow curved handlebars, levers, bell and brake cables.
  for (const s of [-1, 1]) {
    path([[.402,1.045,0], [.395,1.045,s*.099], [.36,1.088,s*.166], [.30,1.088,s*.285]], .014, gunmetal)
    tube([.359,1.088,s*.169], [.297,1.088,s*.29], .021, rubber, 8)
    path([[.36,1.088,s*.166], [.417,1.07,s*.192], [.363,1.063,s*.272]], .007, alloy)
    path([[.381,1.049,s*.169],[.396,.934,s*.182],[.379,.845,s*.12],[.381,.813,s*.016]], .004, dark, 4)
  }
  oval([.372,1.092,.14], [.028,.025,.028], alloy)
  box([.361,1.069,0], [.064,.019,.059], dark)
  box([.361,1.079,0], [.039,.003,.038], 0xeaece7)

  // Saddle, seat clamp, rear-wheel lock, taillight and side stand.
  tube([-.177,.70,0], [-.223,.886,0], .018, alloy)
  tube([-.174,.69,0], [-.18,.717,0], .035, dark)
  oval([-.239,.899,0], [.105,.042,.096], rubber)
  oval([-.145,.902,0], [.105,.032,.042], rubber)
  box([-.407,.624,0],[.088,.104,.126],gunmetal,rot(0,0,.42))
  box([-.407,.651,0],[.096,.057,.129],dark,rot(0,0,.42))
  box([-.879,.374,0],[.023,.061,.06],0xd63824,rot(0,0,-.19))
  tube([-.442,.318,.039],[-.516,.027,.21],.011,dark)
  box([-.516,.024,.21],[.056,.025,.032],rubber)

  // Crank, chain guard, pedals.
  tube([-.075,.302,-.076],[-.075,.302,.076],.091,gunmetal,12)
  box([-.307,.32,-.064],[.469,.102,.038],enamel)
  for (const s of [-1, 1]) {
    tube([-.075,.302,.074*s],[-.075,.302,.085*s],.069,s < 0 ? enamel : dark,12)
    const p = [-.075 + s*.116,.302 + s*.082,s*.09]
    tube([-.075,.302,.084*s], p, .013, alloy, 6)
    box([p[0],p[1],s*.135],[.092,.025,.108],rubber)
    box([p[0],p[1],s*.19],[.06,.015,.006],accent)
  }
  // Real openings in the front crate keep the wheels visible through it.
  const basket = blue ? 0x28455a : enamel
  box([.515,.741,0],[.197,.029,.062],gunmetal)
  box([.61,.759,0],[.268,.021,.314],basket)
  for (let i = 0; i < 3; i++) {
    const y = .776 + i * .089, d = .134 + i * .013, w = .154 + i * .012
    for (const s of [-1, 1]) {
      box([.61 + s*d, y, 0],[.014,.019,2*w],basket)
      box([.61,y,s*w],[2*d,.019,.014],basket)
    }
  }
  for (const s of [-1,1]) {
    for (let j = -2; j <= 2; j++) {
      tube([.61+.067*j,.766,s*.154], [.61+.08*j,.954,s*.178], .008, basket, 4, true)
      if (Math.abs(j) < 2) tube([.61+s*.134,.766,.077*j], [.61+s*.16,.954,.089*j], .008, basket, 4, true)
    }
  }
  box([.776,.889,0],[.014,.097,.141],basket)
  box([.785,.89,0],[.006,.032,.083],0xfff8df)
  const frameGeometry = finish().rotateX(.083)
  frames.set(enamel, frameGeometry)
  return frameGeometry
}

function bench() {
  const { box, tube, path, finish } = model()
  const metal = 0x343d42
  const wood = [0xb77342,0xb46b38,0xab6130,0xba7040,0xb96734]
  for (let i = 0; i < 5; i++) {
    box([0,.441,.231-i*.102],[1.92,.047,.092],wood[i])
    box([0,.531+i*.097,-.218-i*.019],[1.92,.089,.038],wood[4-i],rot(-.193))
  }
  for (const x of [-.735,.735]) {
    for (const z of [-.163,.196]) {
      box([x,.202,z],[.063,.404,.067],metal)
      box([x,.016,z],[.111,.031,.143],metal)
    }
    box([x,.381,.026],[.067,.073,.496],metal)
    box([x,.659,-.28],[.063,.578,.049],metal,rot(-.193))
    path([[x,.401,.195],[x,.601,.195],[x,.656,.134],[x,.656,-.262]],.021,metal,8)
    for (let i = 0; i < 5; i++) {
      const y = .531+i*.097, z = -.218-i*.019
      tube([x,.464,.231-i*.102],[x,.468,.231-i*.102],.009,metal,7)
      tube([x,y,z],[x,y+.004,z+.023],.009,metal,7)
    }
  }
  return finish()
}

function streetlight() {
  const { box, tube, path, finish } = model()
  const metal = 0x445056
  tube([0,0,0],[0,.055,0],.224,metal,12)
  tube([0,.055,0],[0,.514,0],.153,metal,12,false,.114)
  tube([0,.51,0],[0,4.684,0],.091,metal,10,false,.048)
  for (const y of [.54,.62,4.41]) {
    const r = y > 4 ? .062 : .098
    tube([0,y,0],[0,y+.033,0],r,0xbac4bf,10)
  }
  path([[0,4.65,0],[0,4.811,.054],[0,4.92,.177],[0,4.96,.341],[0,4.96,1.06]],.05,metal,9)
  box([0,4.964,1.08],[.354,.095,.82],metal)
  box([0,4.911,1.08],[.307,.035,.747],0xfff6d9)
  return finish()
}

function shadowMap() {
  const n = 64, pixels = new Uint8Array(n*n*4)
  for (let i = 0; i < n*n; i++) {
    const x = 2 * ((i % n) + .5) / n - 1
    const z = 2 * (Math.floor(i / n) + .5) / n - 1
    pixels.set([255, 255, 255, Math.round(255 * Math.max(0, 1-x*x-z*z) ** 3)], i * 4)
  }
  const map = new THREE.DataTexture(pixels, n, n)
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  return map
}

const contactPlane = new THREE.PlaneGeometry(1,1).rotateX(-Math.PI / 2)
const contactTexture = shadowMap()
export function buildProps(group, { bikes = [], benches = [], lamps = [], relocated = false } = {}) {
  const surface = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.64, metalness:.12 })
  const shadows = []
  function place(name, list, make, footprints) {
    if (!list.length) return
    const mesh = new THREE.InstancedMesh(make(), surface, list.length)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    list.forEach(({ x, y = 0, z, yaw = 0, pitch = 0 }, i) => {
      const base = new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z)
      if (pitch) base.multiply(new THREE.Matrix4().makeRotationZ(pitch))
      mesh.setMatrixAt(i,base)
      for (const [dx,dz,w,d] of footprints) {
        const offset = new THREE.Matrix4().makeScale(w,1,d).setPosition(dx,.012,dz)
        shadows.push(base.clone().multiply(offset))
      }
    })
    group.add(mesh)
    return mesh
  }
  const bikeAO = [[0,.048,2.57,1.02],[-.54,0,.51,.26],[.54,0,.51,.26]]
  const yellow = place('共享单车 · 黄',bikes.filter(b => !b.blue && !b.green),() => bicycle(false),bikeAO)
  const blue = place('共享单车 · 蓝',bikes.filter(b => b.blue),() => bicycle(true),bikeAO)
  if (relocated) place('共享单车 · 绿',bikes.filter(b => b.green),() => bicycle(false,true),bikeAO)
  place('长椅',benches,bench,[[0,0,3.15,1.48],[-.735,0,.52,1.05],[.735,0,.52,1.05]])
  place('路灯',lamps,streetlight,[[0,0,1.57,1.57],[0,0,.87,.87]])
  if (!shadows.length) return
  const ao = new THREE.InstancedMesh(
    contactPlane,
    new THREE.MeshBasicMaterial({map:contactTexture,color:0x21282e,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
    shadows.length
  )
  ao.name = '接触阴影'
  shadows.forEach((m,i) => ao.setMatrixAt(i,m))
  group.add(ao)
  if (!relocated) {
    const size = bikeAO.length
    if (yellow) bikeBatches.set(yellow,{ blue:false, ao, size, start:0 })
    if (blue) bikeBatches.set(blue,{ blue:true, ao, size, start:(yellow?.count ?? 0)*size })
  }
}
