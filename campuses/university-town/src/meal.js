import * as T from 'three'
import {boxKit,randomSource} from './materials.js'
import {first} from './canteenPlan.js'

// Model dimensions are in millimetres. Keep the crockery on the tray and
// switch only the contents, even when picking up the same dish twice.
export function buildMeal(camera){
  const tray=new T.Group()
  tray.name='一饭餐盘'
  const {box,line,done}=boxKit(tray)
  const random=randomSource(1208)
  const mint='#90beb6',china='#fffefa',jade='#3e8351'
  box(mint,0,0,0,421,12,287)
  for(const side of [-1,1]){
    box(mint,0,12,side*140,422,19,9)
    box(mint,side*206,12,0,9,19,282)
  }
  for(const x of [174,188]){
    line('#6f3922',[x,25,-112],[x-5,25,116],3.8)
    line('#ad3024',[x,25,-112],[x-1,25,-68],4.1)
    line('#e7ba5d',[x-1,25,-70],[x-1,25,-66],4.3)
  }
  done()
  tray.traverse(o=>{o.castShadow=o.receiveShadow=false})

  const oval=new T.SphereGeometry(1,16,10)
  const loop=new T.TorusGeometry(1,.055,6,32).rotateX(Math.PI/2)
  const ceramic=new T.CylinderGeometry(1,.59,1,48)
  const material=new T.MeshLambertMaterial()
  function dish(name,draw){
    const group=new T.Group()
    group.name=name
    const batches=new Map(),part=new T.Object3D()
    function add(color,x,y,z,w,h,d,yaw=0,tilt=0,geo=oval){
      part.position.set(x,y,z)
      part.scale.set(w,h,d)
      part.rotation.set(tilt,yaw,0,'YXZ')
      part.updateMatrix()
      if(!batches.has(geo))batches.set(geo,[])
      batches.get(geo).push([part.matrix.clone(),new T.Color(color)])
    }
    draw(add)
    for(const [geo,parts] of batches){
      const mesh=new T.InstancedMesh(geo,material,parts.length)
      parts.forEach(([matrix,color],i)=>{
        mesh.setMatrixAt(i,matrix)
        mesh.setColorAt(i,color)
      })
      group.add(mesh)
    }
    tray.add(group)
    return group
  }
  function greens(add,x,y,z){
    for(let i=-2;i<=2;i++){
      const a=i*.51
      add(i%2?jade:'#6ba334',x+Math.sin(a)*25,y+3,z+Math.cos(a)*19,12,7,23,a)
      add('#afd866',x+Math.sin(a)*8,y+7,z+Math.cos(a)*4,5,4,15,a)
    }
  }
  const rice=dish('米饭和时蔬',add=>{
    for(const [x,w] of [[-96,100],[82,82]]){
      add(china,x,19,0,w,25,109,0,0,ceramic)
      add('#5f9992',x,30,0,w*.96,48,105,0,0,loop)
    }
    add('#fff6de',-96,31,0,74,46,75)
    for(let i=0;i<115;i++){
      const a=random()*Math.PI*2,r=Math.sqrt(random())
      add(i%4?'#fffdf2':'#f3deb1',-96+Math.cos(a)*r*74,31+46*Math.sqrt(1-r*r),Math.sin(a)*r*75,2,2,4,a*3)
    }
    greens(add,80,41,47)
    greens(add,54,40,43)
  })
  const pork=dish('蜜汁叉烧饭',add=>{
    add('#a33818',81,33,-22,59,6,57)
    for(let i=0;i<6;i++){
      const x=71+i*4,z=-66+i*17,y=48+i*1.5
      add('#a22e16',x,y,z,45,11,19,-.22,.38)
      add('#f18b66',x,y+5,z-3,38,9,15,-.22,.38)
      add('#ffcc95',x+4,y+13,z-5,25,1.8,2.5,-.25,.38)
    }
    add('#fffde9',-98,76,-14,49,8,40)
    add('#ffb520',-98,84,-14,21,13,21)
  })
  const tomato=dish('番茄炒蛋饭',add=>{
    add('#e55b1f',81,33,-17,59,7,59)
    for(let i=0;i<9;i++){
      const x=47+(i%3)*32,z=-55+Math.floor(i/3)*32
      const a=random()*Math.PI
      add('#f3381e',x,48,z,23,15,15,a)
      add('#ff7650',x,57,z,19,8,10,a)
      for(let j=0;j<3;j++){
        add(j===0?'#ffbd18':'#ffdf51',x+random()*18-2,56+j*3,z+14,13,9,8,random()*Math.PI)
      }
      add(jade,x-4,65,z+6,2,2,5,a)
    }
  })
  const sausage=dish('腊味煲仔饭',add=>{
    add('#623821',80,33,-18,69,9,61)
    for(let i=0;i<9;i++){
      const x=36+12*i,z=-32+15*Math.sin(i*.65)
      add('#782718',x,54,z,21,10,40,-.31,.23)
      add('#cb5240',x,59,z,18,9,36,-.31,.23)
      for(let j=0;j<4;j++)add('#ffbd88',x+random()*9-5,68,z+random()*29-14,3,2,4)
    }
    add('#fffbee',-94,82,0,48,10,47)
    add('#ffae28',-92,91,-2,22,13,20)
  })
  const chicken=dish('黑椒鸡扒饭',add=>{
    add('#714124',84,36,-14,71,13,65)
    for(let i=0;i<5;i++){
      const x=40+i*22
      add('#b55922',x,52,-18,21,15,52,-.21,.04)
      add('#dd8d46',x,59,-17,17,13,47,-.21,.04)
      for(let j=-2;j<=2;j++)add('#472d21',x-j*3+random()*11-6,71,-16+j*13,2,2,2)
    }
  })
  const braised=dish('鸡公煲饭',add=>{
    add('#511f11',82,35,-18,69,12,56)
    for(let i=0;i<10;i++){
      const a=i*2.4,r=14+i*4,x=82+Math.cos(a)*r,z=-18+Math.sin(a)*r
      add('#96441d',x,52,z,24,17,19,a)
      add('#cc6a30',x,63,z,19,11,15,a)
      add(i%2?'#c41e11':jade,x-4,74,z,4,3,12,a)
    }
  })
  const roast=dish('烤肉拌饭',add=>{
    add('#803b20',82,36,-18,67,9,57)
    for(let i=0;i<17;i++){
      const a=2.4*i,r=48*Math.sqrt(i/17)
      add(i%3?'#b95322':'#ed9756',82+Math.cos(a)*r,56-i*.55,-18+Math.sin(a)*r,13,9,22,a,.18)
    }
    for(let i=-1;i<=1;i++)add('#fff2ca',82+i*22,65,-18,3,3,40,.26)
  })
  const noodles=dish('鲜肉云吞面',add=>{
    add('#4784ac',-5,44,0,121,76,121,0,0,ceramic)
    add(china,-5,82,0,116,99,116,0,0,loop)
    add('#cf8234',-5,82,0,111,3,111)
    for(let i=0;i<20;i++){
      const a=i*2.4
      add(i%2?'#f5be42':'#ffda76',Math.sin(a)*31,86+i*.5,Math.cos(a)*27,44+i,42,17+i,a)
    }
    greens(add,-66,90,26)
    // Porcelain soup spoon beside the blue bowl.
    add(china,-159,20,52,26,13,41)
    add(china,-159,24,-32,10,6,82,0,.11)
    add('#b8d9e5',-159,32,52,17,2,27)
  })
  const wonton=dish('鲜肉云吞',add=>{
    for(const [x,z] of [[-71,-19],[31,-53],[53,26],[-27,57]]){
      add('#e9b867',x,93,z,26,17,24)
      add('#fff0b6',x,102,z,21,15,20)
      for(let i=0;i<4;i++){
        const a=i*Math.PI*.5
        add('#ffe298',x+Math.sin(a)*14,107,z+Math.cos(a)*14,15,11,8,a,.65)
      }
    }
  })
  const beef=dish('牛腩河粉',add=>{
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,x=52*Math.cos(a)-8,z=58*Math.sin(a)-7
      add('#79381c',x,98,z,31,14,22,a)
      add('#ad5732',x-3,104,z,25,14,21,a)
      add('#da965b',x-6,115,z+2,18,3,4,a)
    }
  })
  camera.add(tray)
  tray.visible=false
  return (carrying,seated,aerial,view)=>{
    tray.visible=!!carrying&&!aerial
    if(!tray.visible)return
    wonton.visible=carrying===noodles.name
    beef.visible=carrying===beef.name
    noodles.visible=wonton.visible||beef.visible
    rice.visible=!noodles.visible
    for(const dish of [tomato,pork,sausage,chicken,braised,roast])dish.visible=carrying===dish.name

    // Put the tray on the physical tabletop, independent of head turns.
    if(seated){
      if(tray.parent!==camera.parent)camera.parent.add(tray)
      tray.scale.setScalar(.001)
      tray.rotation.set(0,view.tableYaw,0)
      tray.position.set(view.x,(view.ground??first)+.77,view.z-.605*Math.cos(view.tableYaw))
      return
    }
    if(tray.parent!==camera)camera.add(tray)
    // Size from the camera frustum so the use button and movement hints
    // stay accessible across field-of-view and aspect-ratio changes.
    const distance=.23, height=2*distance*Math.tan(camera.fov*Math.PI/360)
    const width=height*camera.aspect
    const narrow=camera.aspect<1.15 || globalThis.innerWidth<=820
    const x=narrow ? .735 : .755
    const y=narrow ? .57 : .723
    const scale=Math.min(width*(narrow ? .36 : .25)/422,
      height*(narrow ? .16 : .215)/300)
    tray.scale.setScalar(scale)
    tray.position.set((x-.5)*width,(.5-y)*height,-distance)
    tray.rotation.set(.5,.16,0)
  }
}
