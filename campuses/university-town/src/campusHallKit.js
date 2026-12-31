import * as T from 'three'
import {sharedPaint,grain,randomSource,InstanceBatch} from './materials.js'

export const PI=Math.PI
const white=0xfff8e8,steel=0x506a71
// A standalone building supplies its own parked-vehicle obstacles. The full
// campus replaces those with movable footprints when it collects the fleet.
export function parkingObstacles(group,kind,walls){
  const key=kind==='car'?'releaseCarSolids':'releaseBikeSolids'
  const previous=group.userData[key],parked=new Set()
  group.userData[key]=()=>{
    previous?.()
    for(let i=walls.length-1;i>=0;i--)if(parked.has(walls[i]))walls.splice(i,1)
    delete group.userData[key]
  }
  return wall=>{walls.push(wall);parked.add(wall)}
}

// The halls use independent local coordinates so frustum culling can omit
// an entire building. Batch by geometry, with one small sign atlas per site.
export function hallKit(parent,name,cx,cz,signScale=1,floorGrain=12){
  const group=new T.Group()
  group.position.set(cx,0,cz)
  group.name=name
  parent.add(group)
  const batches=new Map(),walls=[],tmp=new T.Object3D()
  const sun=new T.MeshLambertMaterial()
  const baked=new T.MeshBasicMaterial({vertexColors:true})
  const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,14)
  const ball=new T.SphereGeometry(.5,8,6)
  const shade=g=>{
    const n=g.attributes.normal,rgb=[]
    for(let i=0;i<n.count;i++){
      const k=.8+.19*n.getY(i)+.1*n.getX(i)+.063*n.getZ(i)
      rgb.push(k,k*.986,k*.956)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    return g
  }
  const block=shade(cube.clone()),tube=shade(new T.CylinderGeometry(.5,.5,1,8)),oval=shade(ball)
  const add=(geometry,material)=>(color,x,y,z,w,h,d,yaw=0,tilt=0,skewX=0,skewY=0)=>{
    tmp.position.set(x,y,z)
    tmp.scale.set(w,h,d)
    if(yaw?.isQuaternion)tmp.quaternion.copy(yaw)
    else tmp.rotation.set(tilt,yaw,0,'YXZ')
    tmp.updateMatrix()
    // Offset the Z faces sideways for skewed treads or vertically for
    // sloping slabs and stair walls with plumb ends at each landing.
    if(skewX)tmp.matrix.elements[8]=skewX
    if(skewY)tmp.matrix.elements[9]=skewY
    if(!batches.has(geometry))batches.set(geometry,new InstanceBatch(geometry,material))
    batches.get(geometry).add(tmp.matrix,color)
  }
  const out=add(cube,sun),column=add(pole,sun),box=add(block,baked),cyl=add(tube,baked),ell=add(oval,baked)
  // Only glazed boxes need room coordinates. Keep them in their own
  // small batch instead of shading every table, stair and wall as glass.
  function glazing(geometry,material){
    let place,ranges
    return (row,start,span,...args)=>{
      if(!place){
        const g=geometry.clone(),m=material.clone()
        m.userData.campusWindows='shop'
        place=add(g,m)
        const batch=new InstanceBatch(g,m)
        ranges=batch.ranges=[]
        batches.set(g,batch)
      }
      ranges.push(row,start,span)
      place(...args)
    }
  }
  const windowBox=glazing(block,baked),windowWall=glazing(cube,sun)
  function line(color,from,to,r){
    const v=new T.Vector3(...from),end=new T.Vector3(...to),dir=end.clone().sub(v)
    const len=dir.length(),rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
    cyl(color,...v.lerp(end,.5).toArray(),2*r,len,2*r,rot)
  }
  function solid(x,z,w,d,floor=-1){
    walls.push([x-w/2,x+w/2,z-d/2,z+d/2,floor])
  }
  const parking={}
  function parkedSolid(kind,x,z,w,d,floor=-1){
    const add=parking[kind]??=parkingObstacles(group,kind,walls)
    add([x-w/2,x+w/2,z-d/2,z+d/2,floor])
  }
  function blocked(x,z,r,level){
    for(const [x1,x2,z1,z2,f] of walls){
      if(f>=0&&level!==f)continue
      if(x>=x1-r&&x<=x2+r&&z>=z1-r&&z<=z2+r)return true
    }
    return false
  }
  const signs=[],labels=new Map(),shadows=[]
  const shadow=(x,y,z,w,d)=>shadows.push([x,y,z,w,d])
  function printShadows(){
    if(!shadows.length||typeof document==='undefined')return
    const map=sharedPaint('hall-shadow',96,96,c=>{
      const g=c.createRadialGradient(48,48,0,48,48,47)
      g.addColorStop(0,'#3829177d');g.addColorStop(.49,'#3429233a');g.addColorStop(1,'#30262600')
      c.fillStyle=g;c.fillRect(0,0,96,96)
    })
    const mesh=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-PI/2),
      new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),shadows.length)
    shadows.forEach(([x,y,z,w,d],i)=>{
      tmp.position.set(x,y,z);tmp.scale.set(w,1,d);tmp.rotation.set(0,0,0);tmp.updateMatrix()
      mesh.setMatrixAt(i,tmp.matrix)
    })
    mesh.name=name+' · 接触阴影';group.add(mesh)
  }
  function sign(x,y,z,w,h,yaw,title,sub='',bg='#184d53',fg='#fff7d3',crop=1){
    const id=[title,sub,bg,fg].join('|')
    if(!labels.has(id))labels.set(id,{i:labels.size,title,sub,bg,fg})
    signs.push({x,y,z,w,h,yaw,i:labels.get(id).i,crop})
  }
  function printSigns(){
    const rows=Math.ceil(labels.size/2),height=rows*156
    const map=sharedPaint(['hall-signs',signScale,...labels.values()],1536*signScale,height*signScale,c=>{
      c.scale(signScale,signScale)
      for(const {i,title,sub,bg,fg} of labels.values()){
        c.save();c.translate(i%2*768,Math.floor(i/2)*156)
        c.fillStyle=bg;c.fillRect(0,0,768,156)
        c.fillStyle=fg
        c.textBaseline='middle';c.textAlign='center'
        c.font='bold '+(sub?76:96)+'px "PingFang SC","Microsoft YaHei",sans-serif'
        c.fillText(title,384,sub?54:81,714)
        if(sub){
          c.font='600 36px "PingFang SC","Microsoft YaHei",sans-serif'
          c.fillText(sub,384,121,714)
        }
        c.restore()
      }
    })
    const xyz=[],uv=[],indices=[]
    for(const {x,y,z,w,h,yaw,i,crop} of signs){
      const start=xyz.length/3
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        xyz.push(x+(u-.5)*w*Math.cos(yaw),y+(v-.5)*h,z-(u-.5)*w*Math.sin(yaw))
        // Small square plaques can sample the centre of a wide atlas cell.
        uv.push((i%2*768+384+760*crop*(u-.5))/1536,1-(Math.floor(i/2)*156+152-v*148)/height)
      }
      indices.push(start,start+1,start+2,start,start+2,start+3)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices);g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map}))
    mesh.name=name+' · 标识与菜单'
    group.add(mesh)
  }
  function floor(points,y,color='#ded9c9',holes=[]){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    for(const loop of holes)shape.holes.push(new T.Path(loop.map(([x,z])=>new T.Vector2(x,-z))))
    return paveShapes(shape,y,color)
  }
  function paveShapes(shapes,y,color){
    const g=new T.ShapeGeometry(shapes).rotateX(-PI/2)
    const rnd=randomSource(221)
    const map=sharedPaint(['hall-floor',color,floorGrain],512,512,(c,w,h)=>{
      c.fillStyle='#9e9b91';c.fillRect(0,0,w,h)
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        c.fillStyle=color;c.fillRect(i*64,j*64,63,63)
        c.fillStyle='rgba(92,84,72,'+(rnd()*.105)+')';c.fillRect(i*64,j*64,63,63)
      }
      grain(c,w,h,rnd,floorGrain)
    })
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/8,uv.getY(i)/8)
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map}))
    mesh.name=name+' · 地砖'
    mesh.position.y=y;mesh.receiveShadow=true
    group.add(mesh)
    return mesh
  }
  function person(x,y,z,yaw,shirt,job='',seated=false){
    const sc=Math.sin(yaw),co=Math.cos(yaw),skin=0xf1ba93,hair=0x362c2b,denim=0x354451
    const xyz=(dx,dy,dz)=>[x+dx*co+dz*sc,y+dy,z-dx*sc+dz*co]
    const shift=seated ? -.43 : 0
    if(!seated)shadow(x,y+.006,z,.944,.782)
    const at=(dx,dy,dz)=>xyz(dx,dy+shift,dz)
    for(const d of [-1,1]){
      const dx=.107*d,foot=seated?.37:0
      line(denim,at(dx,.94,0),xyz(dx,.49,foot),.089)
      line(denim,xyz(dx,.49,foot),xyz(dx,.12,foot+.015*d),.076)
      ell(white,...xyz(dx,.088,foot+.06),.154,.157,.291,yaw)
      box(denim,...xyz(dx,.032,foot+.05),.166,.045,.282,yaw)
      const elbow=at(d*.254,1.04,.084),palm=at(d*.178,1.07,.285)
      line(shirt,at(d*.151,1.294,0),elbow,.081)
      line(skin,elbow,palm,.054);ell(skin,...palm,.116,.135,.115)
    }
    ell(shirt,...at(0,1.15,0),.49,.61,.317,yaw)
    cyl(shirt,...at(0,1.031,0),.425,.293,.287,yaw)
    cyl(skin,...at(0,1.416,0),.158,.16,.158)
    ell(skin,...at(0,1.591,.017),.304,.372,.304,yaw)
    ell(hair,...at(0,1.675,-.031),.336,.272,.336,yaw)
    for(const d of [-1,1]){
      ell(hair,...at(d*.057,1.603,.158),.026,.033,.015,yaw)
      ell(skin,...at(d*.145,1.575,.007),.042,.078,.051,yaw)
    }
    ell(0xa65543,...at(0,1.503,.146),.055,.014,.014,yaw)
    if(job==='cook'){
      cyl(white,...at(0,1.774,0),.35,.13,.35)
      ell(white,...at(0,1.855,0),.383,.168,.377)
      box(0x23635a,...at(0,1.133,.153),.312,.436,.039,yaw)
    }else{
      for(const d of [-1,1])line(steel,at(.12*d,1.373,.093),at(0,1.157,.172),.012)
      box(white,...at(0,1.107,.165),.104,.12,.028,yaw)
    }
  }
  function finish(){
    if(signs.length)printSigns()
    printShadows()
    for(const batch of batches.values()){
      const {material}=batch,mesh=batch.mesh()
      if(batch.ranges)mesh.geometry.setAttribute('roomRange',new T.InstancedBufferAttribute(new Float32Array(batch.ranges),3))
      mesh.name=name+(batch.ranges?' · 玻璃窗':material===sun?' · 建筑':' · 家具与人物')
      mesh.receiveShadow=mesh.castShadow=material.isMeshLambertMaterial
      group.add(mesh)
    }
    batches.clear()
  }
  return {group,box,out,windowBox,windowWall,column,cyl,ell,line,solid,parkedSolid,blocked,sign,floor,paveShapes,person,shadow,finish}
}
