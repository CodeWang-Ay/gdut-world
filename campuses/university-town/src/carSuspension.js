const {sin,cos,atan2,abs}=Math

// Cache each hub in chassis coordinates before the first suspension update.
// Axle offsets, track widths and front/rear tyre sizes vary between models.
export function carSuspension(root){
  const wheels=[]
  root.traverse(axle=>{
    if(!axle.userData.tyre)return
    const {x,z}=axle.position
    wheels.push({axle,x,z,...axle.userData.tyre,height:0})
  })
  const [fl,fr,rl,rr]=wheels.sort((a,b)=>a.z-b.z||a.x-b.x)
  const centreZ=(fl.z+rl.z)/2,radius=(fl.radius+rl.radius)/2
  return (p,surface)=>{
    const sx=sin(p.yaw),sz=cos(p.yaw)
    for(const w of wheels){
      const x=p.x+w.x*sz+w.z*sx,z=p.z-w.x*sx+w.z*sz
      const angle=p.yaw+w.axle.rotation.y
      const y=surface(x,z,p.ground,sin(angle),cos(angle),w.radius,w.halfTread)
      // At a bridge edge a probe can fall through to the street below.
      w.height=abs(y-p.ground)>.5?p.ground:y
    }
    const front=(fl.height+fr.height)/2,rear=(rl.height+rr.height)/2
    const pitch=atan2(front-rear,rl.z-fl.z)
    const bank=(fr.height-fl.height)/(fr.x-fl.x)+(rr.height-rl.height)/(rr.x-rl.x)
    const roll=atan2(bank,2)
    const sp=sin(pitch),cp=cos(pitch),sr=sin(roll),cr=cos(roll)
    // Rotate around hub height, keeping the axle centres over the probes.
    const dx=radius*sr,dz=-radius*cr*sp
    const y=(front+rear)/2+centreZ*sp+radius*(1-cr*cp)
    root.position.set(p.x+dx*sz+dz*sx,y,p.z-dx*sx+dz*sz)
    root.rotation.set(pitch,p.yaw,roll,'YXZ')
    // A single wheel on the kerb leaves four non-coplanar contacts. Solve
    // the remaining vertical travel in each hub's local frame (YXZ order).
    for(const w of wheels){
      const localY=(w.height+w.radius-y-w.x*sr*cp+w.z*sp)/(cr*cp)
      w.axle.position.y=Math.max(w.radius-.055,Math.min(w.radius+.055,localY))
    }
  }
}
