import * as THREE from 'three'

const vec = (x, y, z) => new THREE.Vector3(x, y, z)
const tau = Math.PI * 2
const radial = (a, r, h) => vec(Math.cos(a) * r, h, Math.sin(a) * r)
function randomStream(seed) {
  let s = seed >>> 0
  return () => ((s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296)
}

// One texture shared by the trees and hedges. Each quadrant holds a whole
// branching spray, so the gaps between individual leaves also cast shadows.
function foliageAtlas() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')
  const random = randomStream(730)
  for (let type = 0; type < 4; type++) {
    c.setTransform(1, 0, 0, 1, (type % 2) * 512, Math.floor(type / 2) * 512)
    c.save()
    c.beginPath()
    c.rect(5, 5, 502, 502)
    c.clip()
    if (type === 3) {
      for (let i = 0; i < 44; i++) {
        const x = 100 + random() * 312
        const lean = (random() - 0.5) * 255, tip = 10 + random() * 350
        c.beginPath()
        c.moveTo(x, 510)
        c.quadraticCurveTo(x + lean * 0.35, tip + 50, x + lean, tip)
        c.quadraticCurveTo(x + lean * 0.35 + 25, tip + 45, x + 10, 510)
        c.fillStyle = 'hsl(71 25% ' + (58 + random() * 42) + '%)'
        c.fill()
      }
    } else {
      for (let branch = 0; branch < 11; branch++) {
        const angle = branch * 2.4 + random() * 0.45
        const length = 125 + random() * 85
        c.save()
        c.translate(256, 258)
        c.rotate(angle)
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(length * 0.55, 30, length, 0)
        c.lineWidth = 3.5
        c.strokeStyle = '#7f7569'
        c.stroke()
        for (let j = 0; j < 14; j++) {
          const t = 0.1 + 0.9 * j / 14
          const len = (type === 1 ? 36 : 26) + random() * 36
          const w = len * (type === 1 ? 0.14 : 0.28)
          c.save()
          c.translate(length * t, 60 * t * (1 - t))
          c.rotate((j % 2 ? 1 : -1) * (0.58 + random() * 0.95))
          c.beginPath()
          c.moveTo(0, 0)
          c.bezierCurveTo(0.22 * len, -w, 0.65 * len, -w, len, 0)
          c.bezierCurveTo(0.56 * len, w, 0.22 * len, w, 0, 0)
          c.fillStyle = 'hsl(72 22% ' + (60 + t * 12 + random() * 28) + '%)'
          c.fill()
          c.beginPath()
          c.moveTo(0, 0)
          c.lineTo(len * 0.8, 0)
          c.lineWidth = 1.2
          c.strokeStyle = '#fff7'
          c.stroke()
          c.restore()
        }
        if (type === 2 && branch % 2) {
          for (let j = 0; j < 11; j++) {
            c.beginPath()
            c.ellipse(length + random() * 65 - 42, random() * 50 - 25, 9, 14, random() * tau, 0, tau)
            c.fillStyle = ['#ff4571', '#ffb5b3', '#ff6a7d'][j % 3]
            c.fill()
          }
        }
        c.restore()
      }
    }
    c.restore()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function barkMap() {
  const random = randomStream(2786)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  c.fillStyle = '#c6c8be'
  c.fillRect(0, 0, 512, 512)
  for (let layer = 0; layer < 4; layer++) {
    for (let i = 0; i < 150 * 7 ** layer; i++) {
      const x = random() * 512, y = random() * 512
      const w = 32 * 0.27 ** layer * random()
      c.beginPath()
      c.ellipse(x, y, w, 2 + w * (0.5 + random() * 3), (random() - 0.5) * 0.3, 0, tau)
      c.fillStyle = random() > 0.6 ? '#544d483b' : '#fffff237'
      c.fill()
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

class Batch {
  position = []
  normal = []
  color = []
  uv = []
  indices = []
  vertex(p, n, color, gain, u, v) {
    this.position.push(p.x, p.y, p.z)
    this.normal.push(n.x, n.y, n.z)
    this.color.push(color.r * gain, color.g * gain, color.b * gain)
    if (u !== undefined) this.uv.push(u, v)
  }
  addTo(group, name, material) {
    if (!this.indices.length) return
    const geo = new THREE.BufferGeometry()
    for (const key of ['position', 'normal', 'color', 'uv']) {
      if (this[key].length) geo.setAttribute(key, new THREE.Float32BufferAttribute(this[key], key === 'uv' ? 2 : 3))
    }
    geo.setIndex(this.indices)
    const mesh = new THREE.Mesh(geo, material)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
}

// Sweep connected rings with a varying radius along a branch.
function stem(batch, points, widths, sides, color, random) {
  const grain = Array.from({ length: sides }, () => 0.65 + random() * 0.5)
  const side = vec(1, 0, 0)
  let length = 0
  for (let i = 0; i < points.length; i++) {
    if (i) length += points[i].distanceTo(points[i - 1])
    const axis = points[Math.min(points.length - 1, i + 1)].clone().sub(points[Math.max(0, i - 1)]).normalize()
    const cross = axis.clone().cross(side).normalize()
    side.crossVectors(cross, axis)
    const start = batch.position.length / 3
    for (let k = 0; k <= sides; k++) {
      const a = k * tau / sides
      const normal = side.clone().multiplyScalar(Math.cos(a)).addScaledVector(cross, Math.sin(a))
      const p = points[i].clone().addScaledVector(normal, widths[i] * (1 + 0.061 * Math.sin(a * 3 + i)))
      const baseShade = widths.length === 8 && i < 2 ? 0.44 + i * 0.4 : 1
      batch.vertex(p, normal, color, grain[k % sides] * (0.78 + random() * 0.35) * baseShade, k / sides, length / 2)
      if (!i || !k) continue
      const b0 = start + k, a0 = b0 - 1, stride = sides + 1
      batch.indices.push(a0 - stride, b0 - stride, b0, a0 - stride, b0, a0)
    }
  }
}

function spray(batch, p, size, yaw, tilt, tint, gain, type) {
  const u = (type % 2) / 2, v = type < 2 ? 0.5 : 0
  const half = size * 0.5
  const a = radial(yaw, half, 0)
  const b = radial(yaw + Math.PI / 2, half * Math.sin(tilt), half * Math.cos(tilt))
  const normal = a.clone().cross(b).normalize()
  const start = batch.position.length / 3
  batch.vertex(p.clone().sub(a).sub(b), normal, tint, gain * 0.62, u, v)
  batch.vertex(p.clone().add(a).sub(b), normal, tint, gain * 0.68, u + 0.5, v)
  batch.vertex(p.clone().add(a).add(b), normal, tint, gain, u + 0.5, v + 0.5)
  batch.vertex(p.clone().sub(a).add(b), normal, tint, gain, u, v + 0.5)
  batch.indices.push(start, start + 1, start + 2, start, start + 2, start + 3)
}

// Individual leaf cutouts shimmer when they cover less than a pixel.
// Preserve the ten branch tips as solid clusters in the distant crown.
const cluster=new THREE.IcosahedronGeometry(1).attributes.position
function crownCluster(batch,centre,radius,tint,gain){
  const n=vec()
  for(let i=0;i<cluster.count;i++){
    n.fromBufferAttribute(cluster,i)
    batch.indices.push(batch.position.length/3)
    batch.vertex(centre.clone().addScaledVector(n,radius),n,tint,gain*(.62+.18*n.y))
  }
}

function addTree(tree, index, wood, leaves, far) {
  const { x, y = 0, z, h, seed } = tree
  const random = randomStream(seed ?? index * 40507 + 835)
  const near = index < 5
  const colour = new THREE.Color().setHSL(0.227 + random() * 0.058, 0.58 + random() * 0.18, 0.27 + random() * 0.15)
  if(tree.leafColor)colour.setHex(tree.leafColor)
  if(tree.whitewash)colour.offsetHSL(.034,-.17,tree.pale?.061:-.083)
  const blossom=tree.blossom && new THREE.Color(tree.blossom)
  const bark = new THREE.Color().setHSL(0.087, 0.105, 0.27 + random() * 0.13)
  if(tree.bark)bark.setHex(tree.bark)
  const crown = 0.82 + random() * 0.38
  const narrow = random() < 0.35
  const phase = random() * tau
  const base = vec(x, y - 0.08, z)
  const trunk = [base]
  const radius = h * (0.015 + random() * 0.008)
  const levels = [0.032, 0.17 + random() * 0.086, 0.29 + random() * 0.09, 0.43, 0.55, 0.71, 0.88]
  for (const y of levels) {
    trunk.push(base.clone().add(radial(phase, y * h * 0.13, y * h)).add(radial(random() * tau, y * h * 0.074, 0)))
  }
  const widths=[1.65,1.1,1,.89,.74,.58,.33,.07].map(r=>r*radius)
  if(tree.whitewash){
    // Insert a ring where the white paint ends, following the actual trunk.
    const t=(1.18-trunk[1].y)/(trunk[2].y-trunk[1].y)
    const stop=trunk[1].clone().lerp(trunk[2],t)
    const r=THREE.MathUtils.lerp(widths[1],widths[2],t)
    const count=near?14:8
    stem(wood,[trunk[0],trunk[1],stop],[widths[0],widths[1],r],count,new THREE.Color(0xfffbee),random)
    stem(wood,[stop,...trunk.slice(2)],[r,...widths.slice(2)],count,bark,random)
  }else stem(wood,trunk,widths,near?14:7,bark,random)
  // Follow the same trunk and canopy at flight distance.
  // The coarser mesh must not advance the main tree's random stream.
  if(far)stem(far.wood,trunk,widths,4,bark,far.random)
  if (near) {
    for (let j = 0; j < 7; j++) {
      const a = phase + j * 0.898
      stem(wood, [trunk[1], base.clone().add(radial(a, radius * 1.6, radius * 0.52)), base.clone().add(radial(a, radius * (2.5 + random()), -0.05))],
        [radius * 0.66, radius * 0.5, 0.02], 6, bark, random)
    }
  }

  for (let j = 0; j < 10; j++) {
    const t = j / 9, a = phase + j * 2.4 + 0.28 * random()
    const start = trunk[2 + Math.floor(j / 2)]
    const reach = (tree.spread||1) * (0.305 + random() * 0.068) * crown * (1 - 0.72 * t * t)
    const level=0.47 + t * 0.4 + random() * 0.075
    const tip = base.clone().add(radial(a, reach * h, h * (level+(tree.crownLift||0)*(1-t))))
    const mid = start.clone().lerp(tip, 0.34).add(radial(a + 1.7, h * (random() - 0.5) * 0.149, h * (random() - 0.4) * 0.098))
    const elbow = start.clone().lerp(tip, 0.68).add(radial(a + 1, h * (random() - 0.5) * 0.128, -h * 0.012))
    const r = radius * (0.56 - 0.3 * t)
    stem(wood, [start, mid, elbow, tip], [r, r * 0.7, r * 0.42, r * 0.09], near ? 8 : 5, bark, random)
    if(far){
      stem(far.wood,[start,tip],[r,r*.12],3,bark,far.random)
      crownCluster(far.leaves,elbow.clone().lerp(tip,.38),h*(.192-.043*t),colour,.77+.4*t)
    }
    for (let k = 0; k < 4; k++) {
      const origin = [mid, mid, elbow, elbow][k]
      const end = (k === 3) ? tip : origin.clone().add(radial(a + (k % 2 ? 1 : -1) * (0.73 + random() * 0.85),
        h * (0.087 + 0.07 * random()), h * (0.02 + 0.096 * random())))
      if (k < 3) {
        const bend = origin.clone().lerp(end, 0.49).add(radial(a, h * 0.016, h * 0.018))
        stem(wood, [origin, bend, end], [r * 0.46, r * 0.31, r * 0.05], near ? 5 : 3, bark, random)
      }
      const tint = colour.clone().offsetHSL((random() - 0.48) * 0.035, 0, random() * 0.095 - 0.04)
      const gain = 0.63 + t * 0.64 + 0.27 * random()
      const count = near ? 44 : tree.distant ? 7 : 17
      const forks = []
      if (near) {
        for (let l = 0; l < 8; l++) {
          const offset = radial(l * 2.4 + a, h * (0.078 + random() * 0.042), h * (random() - 0.48) * 0.11)
          stem(wood, [end, end.clone().add(offset)], [radius * 0.074, radius * 0.012], 3, bark, random)
          forks.push(offset)
        }
      }
      for (let f = 0; f < count; f++) {
        const spread = near
          ? forks[f % forks.length].clone().multiplyScalar(0.05 + (Math.floor(f / 8) + random()) * 0.176)
          : radial(random() * tau, h * 0.09 * random() ** 0.54, h * (random() - 0.4) * 0.09)
        const p = end.clone().add(spread)
        const size = h * (near ? 0.064 : tree.distant ? .154 : 0.111) * (0.78 + random() * 0.52)
        const yaw=tau*random(),tilt=random()*Math.PI-1.57
        const light=gain*(0.81+spread.y/h*5+random()*0.52)
        if(blossom && spread.y>-.022*h && f%5) spray(leaves,p,size*1.19,yaw,tilt,blossom,light*1.98,2)
        else spray(leaves,p,size,yaw,tilt,tint,light,narrow?1:0)
      }
      if (near && random() < 0.29) {
        // Hanging tips along the edge of the canopy.
        const bend = end.clone().add(radial(a, h * 0.066, 0))
        const last = end.clone().add(radial(a, h * 0.096, -h * 0.09))
        stem(wood, [end, bend, last], [radius * 0.088, radius * 0.06, radius * 0.01], 3, bark, random)
        for (let i = 0; i < 6; i++) {
          const p = bend.clone().lerp(last, i / 5)
          spray(leaves, p, h * (0.065 - i * 0.006), tau * random(), random() - 0.5, tint, gain, 1)
        }
      }
    }
  }
}

function addShrub({x, y = 0, z, h, seed,tint:shade,bloom:flowering}, index, leaves) {
  const random = randomStream(seed ?? index * 3907 + 406)
  const tint = new THREE.Color().setHSL(0.208 + random() * 0.055, 0.68, 0.35 + random() * 0.12)
  if(shade)tint.setHex(shade)
  const flower = random() < 0.18
  const bloom = new THREE.Color(0xd5c986)
  for (let i = 0; i < 90; i++) {
    const r = Math.sqrt(random()), a = tau * random()
    const height = (0.79 + 0.11 * random()) * Math.sqrt(1 - r * r) - 0.055
    const p = radial(a, r * h * 0.76, y + h * height)
    p.x += x
    p.z += z
    const buds = flower && random() < 0.22
    spray(leaves, p, h * (0.34 + random() * 0.26), a + random() * 2, random() * Math.PI - 1.57, flowering?tint:buds ? bloom : tint,
      (flowering?2.3:1) * (0.42 + height * 0.95) * (0.72 + random() * 0.58), flowering||buds ? 2 : 0)
  }
  for (let i = 0; i < 14; i++) {
    const p = radial(random() * tau, h * (0.67 + random() * 0.22), y + h * 0.12)
    p.x += x
    p.z += z
    spray(leaves, p, h * 0.29, tau * random(), 0, tint, 0.96, 3)
  }
}

// Supply {x, z, h, y?, seed?} in metres, with the nearest trees listed first.
export function buildTrees(group, trees, shrubs = []) {
  const wood = new Batch(), leaves = new Batch()
  trees.forEach((t, i) => addTree(t, i, wood, leaves))
  shrubs.forEach((s, i) => addShrub(s, i, leaves))
  wood.addTo(group, '树干与枝杈', new THREE.MeshLambertMaterial({ map: barkMap(), vertexColors: true }))
  leaves.addTo(group, '树冠与花丛', new THREE.MeshLambertMaterial({
    map: foliageAtlas(), vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.4,
  }))
}

// The approach to the park has tight groups of tall, narrow evergreens.
// Stamp one tapered crown with the same foliage atlas as the broadleaf grove.
function parkPlanting(group,trunk,foliage,{spires,shrubs}){
  const wood=new Batch(),leaves=new Batch(),random=randomStream(409)
  stem(wood,[vec(0,-.12,0),vec(0,1,0),vec(0,10,0)],[.19,.14,.04],7,new THREE.Color(0x675642),random)
  const tint=new THREE.Color(0x8aaa50)
  for(let i=0;i<23;i++){
    const t=i/22,r=1.21*(1-t)**.72
    for(let j=0;j<8;j++){
      const a=j*tau/8+i*2.4+random()*.17
      const p=radial(a,r*(.62+.36*random()),.94+10.7*t+random()*.32)
      spray(leaves,p,.52+1.21*(1-t)**.55,a+Math.PI/2,.46+random()*.34,tint,.64+t*.7+random()*.4,1)
    }
  }
  const sample=new THREE.Group(),tmp=new THREE.Object3D()
  wood.addTo(sample,'塔形常绿树 · 树干',trunk)
  leaves.addTo(sample,'塔形常绿树 · 树冠',foliage)
  for(const part of sample.children){
    const mesh=new THREE.InstancedMesh(part.geometry,part.material,spires.length)
    mesh.name=part.name
    mesh.castShadow=mesh.receiveShadow=true
    spires.forEach(({x,y,z,h},i)=>{
      tmp.position.set(x,y,z)
      tmp.scale.set(.78+h*.017,h/12,.76+h*.016)
      tmp.rotation.y=i*2.4
      tmp.updateMatrix()
      mesh.setMatrixAt(i,tmp.matrix)
      if(part.material===foliage)mesh.setColorAt(i,new THREE.Color([0xbbc990,0xe0e8bd,0xc7d7c2,0xf6ee9a][i%4]))
    })
    group.add(mesh)
  }
  const bed=new Batch()
  shrubs.forEach((shrub,i)=>addShrub(shrub,i,bed))
  bed.addTo(group,'桥头 · 林缘灌木',foliage)
}

// Reuse crowns in the perimeter woodland. The detailed trees along the
// walkable streets stay unique, including their branches and trunk paint.
export function buildGrove(group,trees,{flightLod=false,planting}={}){
  const random=randomStream(938)
  const tiles=[]
  const distantLeaves=flightLod&&new THREE.MeshLambertMaterial({vertexColors:true})
  const trunk=new THREE.MeshLambertMaterial({map:barkMap(),vertexColors:true})
  const foliage=new THREE.MeshLambertMaterial({
    map:foliageAtlas(),vertexColors:true,side:THREE.DoubleSide,alphaTest:.4
  })
  if(planting)parkPlanting(group,trunk,foliage,planting)
  for(let kind=0;kind<4;kind++){
    const selected=trees.filter((_,i)=>i%4===kind)
    if(!selected.length)continue
    const sample=new THREE.Group(),wood=new Batch(),leaves=new Batch()
    const far=flightLod&&{wood:new Batch(),leaves:new Batch(),random:randomStream(82+kind)}
    addTree({x:0,z:0,h:12,seed:2505+kind*31,distant:true},9,wood,leaves,far)
    wood.addTo(sample,'远景树干',trunk)
    leaves.addTo(sample,'远景树冠',foliage)
    const coarse=new THREE.Group()
    if(far){
      far.wood.addTo(coarse,'远景树干',trunk)
      far.leaves.addTo(coarse,'远景树冠',distantLeaves)
    }
    // A single campus-wide bounding sphere used to submit every crown,
    // even from inside 532. Partition instances without duplicating meshes
    // or changing a tree's deterministic scale, colour and orientation.
    const patches=new Map(),tmp=new THREE.Object3D()
    for(const {x,z,h,y=0,tint} of selected){
      const key=trees.length<180?0:Math.floor(x/156)*100+Math.floor(z/156)
      if(!patches.has(key))patches.set(key,[])
      tmp.position.set(x,y,z)
      tmp.rotation.y=random()*tau
      const spread=h/12*(.95+random()*.27)
      tmp.scale.set(spread,h/12,spread)
      tmp.updateMatrix()
      const color=new THREE.Color().setRGB(.58+.48*random(),.64+.46*random(),.62+.53*random())
      if(tint)color.setHex(tint).multiplyScalar(1.55)
      patches.get(key).push([tmp.matrix.clone(),color])
    }
    for(const rows of patches.values()){
      for(const [j,part] of sample.children.entries()){
        const mesh=new THREE.InstancedMesh(part.geometry,part.material,rows.length)
        mesh.name=part.name;mesh.receiveShadow=mesh.castShadow=true
        rows.forEach(([matrix,color],i)=>{
          mesh.setMatrixAt(i,matrix)
          if(part.material===foliage)mesh.setColorAt(i,color)
        })
        group.add(mesh)
        if(far){
          mesh.computeBoundingSphere()
          const {x,z}=mesh.boundingSphere.center
          if(part.material===foliage)mesh.userData.flightMaterial=distantLeaves
          tiles.push({mesh,full:part,lite:coarse.children[j],x,z})
        }
      }
    }
  }
  // Reuse the instance matrices and tints. Restore full detail on foot.
  let simplified=false
  return view=>{
    const flight=view.flight||view.freeFlight
    if(!flight&&!simplified)return
    simplified=flight
    // Allow half a tile's diagonal in addition to the camera's zoom.
    const range=flight?110+70/Math.tan((view.fov??63)*Math.PI/360):Infinity
    for(const {mesh,full,lite,x,z} of tiles){
      const far=flight&&(view.x-x)**2+view.y**2+(view.z-z)**2>range*range
      const part=far?lite:full
      mesh.geometry=part.geometry
      mesh.material=part.material
    }
  }
}
