import {MathUtils,Raycaster,Vector2} from 'three'

const {clamp,radToDeg,degToRad}=MathUtils
const {sin,cos,atan,tan,PI}=Math
const turn=2*PI
const wrap=angle=>Math.atan2(sin(angle),cos(angle))

// The reference photograph covers a horizontal field of about 100 degrees.
// Pull back in portrait to frame the instrument binnacle and passenger screen.
export function e300View(camera,seat='driver'){
  const a=camera.aspect
  if(seat==='rear'){
    camera.position.set(0,1.153,1.062)
    // Put the vent controls above the toolbar even on wide screens.
    camera.fov=clamp(radToDeg(2*atan(1.32/a)),72,96)
    camera.rotation.set(-.399-.12*clamp((a-1.31)/.5,0,1),0,0,'YXZ')
    return
  }
  const narrow=clamp((1.18-a)/.72,0,1)
  const extra=clamp((2.223-a)/.91,0,1)
  const tall=clamp(.5/a-1,0,.47)
  const side=seat==='driver'?-1:1
  camera.fov=clamp(radToDeg(2*atan(1.194/a)),55,90)
  camera.position.set(side*(.447-.096*narrow),1.065+.034*extra,.465+.37*narrow+.66*tall)
  camera.rotation.set(-.387-.072*extra+.033*narrow,side*(.203+.009*narrow-.114*tall),0,'YXZ')
}

// Retain each dashboard's original driver framing. On the other side,
// turn slightly farther inwards to include the wheel and the centre stack.
function saloonView(camera,seat,id){
  const a=camera.aspect
  if(seat==='rear'){
    camera.position.set(0,1.145,1.054)
    // Include the rear air vents above the view controls on wide displays.
    camera.fov=clamp(radToDeg(2*atan(1.32/a)),81,94)
    camera.rotation.set(-.401-.09*clamp((a-1.29)/.32,0,1),0,0,'YXZ')
    return
  }
  const side=seat==='driver'?-1:1
  if(id==='su7'){
    // Leave room for the entire steering rim beside the floating display.
    const narrow=clamp((.7-a)/.24,0,1)
    camera.fov=clamp(radToDeg(2*atan(.79/a)),70,88)
    camera.position.set(side*.205,1.08,.224+.13*Math.max(0,1-a)+.4*narrow)
    camera.rotation.set(-.493+.114*narrow,side<0?-.149+.075*narrow:.23,0,'YXZ')
    return
  }
  const m4=id==='m4'
  const narrow=Math.max(0,(m4?.54:.62)/a-1)
  const retreat=.16*Math.max(0,1-a)+(m4?.87:1.05)*narrow
  camera.fov=clamp(radToDeg(2*atan((m4?.74:.78)/a)),m4?59.4:59.47,86)
  const z=Math.min(.92,(m4?.206:.30)+retreat)
  camera.position.set(side*(m4?.338:.30),m4?1.09:1.078,z)
  const yaw=side>0?.28:m4?-.10:-.12-.065*narrow
  camera.rotation.set(m4?-.384:-.396+.12*narrow,yaw,0,'YXZ')
}

function ae86View(camera,seat){
  const a=camera.aspect
  if(seat==='rear'){
    camera.position.set(0,1.078,.971)
    camera.fov=clamp(radToDeg(2*atan(1.26/a)),77,94)
    camera.rotation.set(-.38,0,0,'YXZ')
    return
  }
  // Right-hand drive. Move closer to the dial axis in portrait.
  const narrow=clamp((1.15-a)/.72,0,1),driver=seat==='driver'
  camera.fov=clamp(radToDeg(2*atan(.88/a)),68,87)
  camera.position.set(driver?.21+.068*narrow:-.25,1.1,.369+.25*narrow)
  camera.rotation.set(-.421+.086*narrow,driver?.103-.046*narrow:-.17,0,'YXZ')
}

function mx5View(camera,seat){
  // Both trims now share an eye point inside the door and ahead of the
  // folded roof, so changing upholstery doesn't move the viewer.
  const a=camera.aspect,narrow=clamp((1.2-a)/.74,0,1)
  const driver=seat==='driver'
  camera.fov=clamp(radToDeg(2*atan(.81/a)),65,86)
  camera.position.set((driver?-1:1)*.315,1.066,.46+.09*narrow)
  camera.rotation.set(-.45,driver?-.18+.086*narrow:.28,0,'YXZ')
}

function fsaeView(camera){
  camera.fov=clamp(radToDeg(2*atan(.7/camera.aspect)),70,88)
  camera.position.set(0,1.012,.094)
  camera.rotation.set(-.61,0,0,'YXZ')
}

// Free travel limits in model coordinates. Hide a seat back only when
// the eye crosses it, using the correct side of the car for the driver.
const rows=['driver','passenger','rear']
const saloon={view:saloonView,seats:rows,width:.573,low:.684,high:1.215,front:-.087,back:1.056,frontStart:.52,
  backrest:{start:.09,end:.625,gap:.074}}
const cabins={
  e300:{...saloon,view:e300View},
  a5:saloon,m4:saloon,su7:saloon,
  ae86:{view:ae86View,seats:rows,rightHand:true,width:.535,low:.699,high:1.18,front:.14,back:.976,frontStart:.57,
    backrest:{start:.19,end:.644,gap:.034}},
  mx5:{view:mx5View,seats:['driver','passenger'],width:.515,low:.64,high:1.215,front:.11,back:.60,
    backrest:{start:.29,end:.71,gap:.084}},
  fsae:{view:fsaeView,seats:['driver'],width:.145,low:.735,high:1.13,front:-.124,back:.185}
}

function constrain(eye,cabin){
  eye.x=clamp(eye.x,-cabin.width,cabin.width)
  eye.y=clamp(eye.y,cabin.low,cabin.high)
  eye.z=clamp(eye.z,cabin.front,cabin.back)
}

export function cabinTour(camera,model,invalidate,id='e300'){
  if(!Object.hasOwn(cabins,id))return null
  const cabin=cabins[id]
  const frontSeat=x=>(cabin.rightHand?x>0:x<0)?'driver':'passenger'
  let seat='driver',free=false,baseFov,yaw,pitch,magnification
  let remaining=0,initialYaw,initialPitch,lift,occluded,looked
  const ray=new Raycaster(),pointer=new Vector2()
  function startTravel(){
    // Portrait cameras may have backed up past the occupied seat.
    if(seat!=='rear'&&cabin.frontStart)camera.position.z=Math.min(camera.position.z,cabin.frontStart)
  }
  function apply(){
    if(free)constrain(camera.position,cabin)
    const {x,z}=camera.position
    let hidden=seat
    if(free){
      const b=cabin.backrest
      hidden=b&&z>b.start&&z<b.end&&Math.abs(x)>b.gap?frontSeat(x):'none'
    }
    if(occluded!==hidden){
      model.cockpit(true,hidden)
      occluded=hidden
    }
    camera.rotation.set(pitch,yaw,0,'YXZ')
    camera.fov=clamp(radToDeg(2*atan(tan(degToRad(baseFov)/2)/magnification)),21,101)
    camera.updateProjectionMatrix()
    invalidate()
  }
  function reset(){
    remaining=0;looked=false
    cabin.view(camera,seat,id)
    yaw=camera.rotation.y
    pitch=camera.rotation.x
    baseFov=camera.fov
    magnification=1
    if(free)startTravel()
    apply()
  }
  reset()
  return {
    seats:cabin.seats,
    get seat(){return seat},
    get free(){return free},
    get spinning(){return remaining>0},
    reset,
    select(next){
      if(!cabin.seats.includes(next))return
      seat=next;free=false
      reset()
    },
    explore(on){
      if(free===on)return
      free=on
      if(!free)return reset()
      remaining=0
      startTravel()
      apply()
    },
    resize(){
      // Preserve the user's direction and zoom when expanding the gallery.
      const pos=camera.position.clone()
      cabin.view(camera,seat,id)
      baseFov=camera.fov
      if(free)camera.position.copy(pos)
      if(!looked&&!remaining){
        yaw=camera.rotation.y
        pitch=camera.rotation.x
      }
      apply()
    },
    look(dx,dy){
      remaining=0;looked=true
      const scale=degToRad(camera.fov)/1.2
      yaw=wrap(yaw+dx*scale)
      pitch=clamp(pitch+dy*scale,-1.5,1.5)
      apply()
    },
    zoom(factor){
      remaining=0
      magnification=clamp(magnification*factor,
        tan(degToRad(baseFov)/2)/tan(degToRad(101)/2),tan(degToRad(baseFov)/2)/tan(degToRad(21)/2))
      apply()
    },
    move(right,up,forward){
      if(!free)return
      remaining=0
      const eye=camera.position
      eye.x+=cos(yaw)*right-sin(yaw)*forward
      eye.y+=up
      eye.z-=sin(yaw)*right+cos(yaw)*forward
      apply()
    },
    spin(on){
      if(remaining&&!on)looked=true
      initialYaw=yaw
      initialPitch=pitch
      // Lift the view from the dashboard as the camera turns past the
      // headrests or roll hoop. Keep manually chosen pitches fixed.
      const rearPitch=id==='fsae'?.15:id==='mx5'?-.27:-.21
      lift=id!=='e300'&&!looked&&!free&&seat!=='rear'?Math.max(0,rearPitch-pitch):0
      remaining=on?turn:0
    },
    tick(dt){
      if(!remaining)return
      remaining-=dt*turn/24
      if(remaining<1e-9)remaining=0
      yaw=remaining?wrap(initialYaw+remaining):initialYaw
      const towardRear=(1-cos(remaining))*.5
      // Stay low enough to see past the cockpit rim and over the sidepods
      // before looking up through the formula car's roll hoop.
      pitch=initialPitch+lift*(id==='fsae'?towardRear**4:towardRear)
      apply()
    },
    pick(x,y){
      // Hit only the first visible surface. The hidden headrests, exterior
      // paint and virtual light halos must not intercept a tap on the seat.
      const meshes=[]
      model.root.updateMatrixWorld(true)
      model.root.traverseVisible(m=>{if(m.isMesh)meshes.push(m)})
      camera.updateMatrixWorld(true)
      ray.setFromCamera(pointer.set(x,y),camera)
      const [hit]=ray.intersectObjects(meshes,false)
      if(!hit)return
      const {object,point}=hit
      const zone=object.userData.seat
      if(zone==='cushion')return point.z>.55&&cabin.seats.includes('rear')?'rear':frontSeat(point.x)
      if(cabin.seats.includes(zone))return zone
    }
  }
}
