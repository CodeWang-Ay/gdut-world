import * as T from 'three'

export function raidModels(scene,run,streetHeight){
  const group=new T.Group(),materials=new Map()
  scene.add(group)
  const cube=new T.BoxGeometry(),ring=new T.RingGeometry(.94,1,48).rotateX(-Math.PI/2)
  function part(parent,color,x,y,z,w,h,d,geometry=cube,glow=false){
    const key=color+':'+glow
    if(!materials.has(key))materials.set(key,glow?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
    const mesh=new T.Mesh(geometry,materials.get(key))
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh)
    return mesh
  }
  function anchor(at){
    const obj=new T.Group()
    obj.position.set(at.x,at.ground!==undefined?at.ground+.045:.075+streetHeight(at.x,at.z),at.z)
    group.add(obj)
    return obj
  }
  const boxes=run.boxes.map(b=>{
    const obj=anchor(b),accent=b.hot?0xff6749:0xffc543
    obj.rotation.y=b.yaw
    if(b.kind)obj.scale.setScalar(.62)
    part(obj,0x1d3441,0,.34,0,1.08,.66,.75)
    part(obj,accent,0,.7,0,1.12,.14,.8,cube,true)
    for(const s of [-1,1])part(obj,accent,s*.35,.34,0,.085,.65,.77)
    part(obj,0xe5efe8,0,.55,.39,.22,.22,.04)
    const marker=part(obj,accent,0,1.6,0,.25,.25,.25,cube,true)
    marker.rotation.z=Math.PI/4
    return {obj,marker}
  })
  for(const e of run.exits){
    const obj=anchor(e)
    for(const r of [4.96,4.4])part(obj,0x53ffc0,0,.04,0,r,1,r,ring,true)
    for(const s of [-1,1]){
      part(obj,0x53ffc0,4.6*s,1.6,0,.09,3.2,.09,cube,true)
      part(obj,0x53ffc0,0,1.6,4.6*s,.09,3.2,.09,cube,true)
    }
  }
  const guards=run.guards.map(g=>{
    const obj=anchor(g),shirt=g.director?0xf2f1e7:0x27619b,ink=0x192938
    part(obj,shirt,0,1.16,0,.47,.63,.27)
    part(obj,0xe7ad82,0,1.66,0,.31,.35,.29)
    part(obj,ink,0,1.84,0,.34,.13,g.director?.32:.47)
    part(obj,ink,0,1.68,-.152,.29,.055,.02)
    part(obj,g.director?0xb83736:0xffce4b,0,1.29,-.144,.077,.32,.024)
    const limbs=[]
    for(const s of [-1,1]){
      for(const leg of [true,false]){
        const joint=new T.Group()
        joint.position.set((leg?.123:.32)*s,leg?.9:1.4,0);obj.add(joint)
        part(joint,leg?ink:shirt,0,leg?-.42:-.32,0,.155,leg?.83:.65,.19)
        if(leg)part(joint,ink,0,-.82,-.05,.17,.14,.27)
        else part(joint,0xe7ad82,0,-.68,0,.13,.14,.14)
        limbs.push(joint)
      }
    }
    const alert=part(obj,0xff3929,0,2.25,0,.125,.42,.125,cube,true)
    part(alert,0xff3929,0,-.86,0,1,.3,1,cube,true)
    return {obj,limbs,alert}
  })
  return {
    update(player){
      boxes.forEach(({obj,marker},i)=>{
        const b=run.boxes[i]
        obj.visible=!b.open&&(!player||!b.kind||Math.abs(player.ground-b.ground)<1&&
          Math.hypot(player.x-b.x,player.z-b.z)<42)
        marker.position.y=1.55+.13*Math.sin(run.elapsed*3+i)
        marker.rotation.y=run.elapsed*2
      })
      guards.forEach(({obj,limbs,alert},i)=>{
        const g=run.guards[i]
        obj.position.set(g.x,.055+(g.ground??streetHeight(g.x,g.z)),g.z)
        obj.rotation.y=g.yaw;alert.visible=g.chasing
        const swing=Math.sin(run.elapsed*(g.chasing?12:7))*(g.chasing?.78:.42)
        limbs.forEach((l,j)=>l.rotation.x=j===0||j===3?swing:-swing)
      })
    },
    dispose(){
      group.removeFromParent()
      cube.dispose();ring.dispose()
      for(const mat of materials.values())mat.dispose()
    }
  }
}
