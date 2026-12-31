// Keep a short press long enough to take one visible step, even if both
// keyboard events arrived between two animation frames. Held keys use dt.
const directions={
  KeyW:'KeyW',KeyA:'KeyA',KeyS:'KeyS',KeyD:'KeyD',
  ArrowUp:'KeyW',ArrowLeft:'KeyA',ArrowDown:'KeyS',ArrowRight:'KeyD'
}
export function keyCode(e){
  if(e.code&&e.code!=='Unidentified')return e.code
  return /^[a-z]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key
}

export function movementInput() {
  const held=new Map(),taps=new Map(),down=new Set()
  const active=key=>taps.has(key)||down.has(key)
  return {
    direction:code=>directions[code],
    press(source,dir){
      if(held.has(source))return
      held.set(source,dir)
      down.add(dir)
      taps.set(dir,.155)
    },
    release(source,cancel=false){
      if(!held.has(source))return
      const dir=held.get(source)
      if(cancel)taps.delete(dir)
      held.delete(source)
      // An arrow, a letter key and a HUD button can hold the same direction.
      for(const other of held.values())if(other===dir)return
      down.delete(dir)
    },
    clear(){held.clear();taps.clear();down.clear()},
    active,
    sample(dt,tapLimit=Infinity){
      // A quick tap can begin and end between frames. For fast vehicles
      // cap that pulse even on a slow frame, without limiting held input.
      function strength(dir){
        if(down.has(dir))return 1
        if(!taps.has(dir))return 0
        return tapLimit===Infinity?1:Math.min(1,Math.min(tapLimit,taps.get(dir))/dt)
      }
      const x=strength('KeyD')-strength('KeyA')
      const z=strength('KeyS')-strength('KeyW')
      for(const [dir,left] of taps){
        const remaining=Math.min(tapLimit,left)-dt
        if(remaining<=0)taps.delete(dir)
        else taps.set(dir,remaining)
      }
      return {x,z}
    }
  }
}

export function movePlayer(p,x,z,travel,canWalk) {
  const dist=travel/Math.max(1,Math.hypot(x,z))
  const n=Math.max(1,Math.ceil(travel/.18))
  const vx=(x*Math.cos(p.yaw)+z*Math.sin(p.yaw))*dist/n
  const vz=(z*Math.cos(p.yaw)-x*Math.sin(p.yaw))*dist/n
  const x0=p.x,z0=p.z
  for(let i=0;i<n;i++) {
    if(vx&&canWalk(p.x+vx,p.z))p.x+=vx
    if(vz&&canWalk(p.x,p.z+vz))p.z+=vz
  }
  return Math.hypot(p.x-x0,p.z-z0)
}

// Pitch controls the view only. Fly in the horizontal plane at any look angle.
const townBounds={x0:-80,x1:1940,z0:-140,z1:1320,ceiling:1800}
export function moveFreeFlight(pose,x,z,vertical,travel,minY,resolve,lift=0,bounds=townBounds){
  const yaw=pose.yaw??0,c=Math.cos(yaw),s=Math.sin(yaw)
  const px=Math.max(bounds.x0,Math.min(bounds.x1,pose.x+(x*c+z*s)*travel))
  const pz=Math.max(bounds.z0,Math.min(bounds.z1,pose.z+(z*c-x*s)*travel))
  const py=Math.max(minY,Math.min(bounds.ceiling,pose.y+vertical*travel*1.08+lift))
  if(resolve)return resolve(pose,px-pose.x,py-pose.y,pz-pose.z)
  pose.x=px;pose.y=py;pose.z=pz
}
