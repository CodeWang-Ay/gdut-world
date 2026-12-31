import {parkCar} from './parkedCars.js'
import {landmarkLights} from './landmarkLights.js'
import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {paint,grain,randomSource} from './materials.js'

const axis=531,top=2.4,base=.04,rise=(top-base)/2
const west=927,east=991,run=6.5,parking=947.4,edge=19.75
const clamp=t=>T.MathUtils.clamp(t,0,1)
const down=x=>top-rise*(clamp((x-951)/run)+clamp((x-963.5)/run))
const lawn=x=>top-2*rise*clamp((x-951)/19)
const verge=(_,d)=>top-2*rise*clamp((d-27)/12)
const courtTrees=[
  {x:979,z:555.8,h:7.5},{x:964.7,z:555,h:6.5},
  {x:964.7,z:564,h:6.9},{x:964.7,z:573,h:6.15}
]
export function heightAt(x,offset){
  if(offset< -62&&offset>=456.5-axis&&x>=parking&&x<=970)return base
  if(x<west||x>east||offset< -62||offset>70.5)return 0
  if(offset>62)return x>=951?base:0
  const d=Math.abs(offset)
  if(x<parking)return verge(x,d)
  if(d>=edge)return base
  return d<11.5?lawn(x):down(x)
}

function bays(k,x,start,side,colors){
  const {box,out}=k,white=0xfafcf8
  const step=2.72,length=colors.length*step
  box(white,x+side*2.5,.069,start+length/2,.1,.016,length)
  box(0xe5e4da,x-side*2.58,.107,start+length/2,.17,.15,length)
  for(let i=0;i<=colors.length;i++){
    const z=start+step*(i+.5),color=colors[i]
    box(white,x,.068,z-step/2,5.1,.014,.105)
    if(i===colors.length)break
    for(const s of [-1,1])out(0x777e81,x-side*1.85,.13,z+s*.68,.19,.16,.57)
    if(!color)continue
    parkCar(k.group,{x,y:base+.014,z,yaw:-side*Math.PI/2,color})
    k.parkedSolid('car',x,z,4.52,1.87)
  }
}

// The south parking aisle jogs east around the lawn before reaching the
// cross path. Both rows of cars face the aisle, clear of the curved corners.
function southCourt(k,road,turf,stone){
  const {out,box,shadow,solid}=k
  const drive=new T.Path()
  drive.moveTo(parking,550.75)
  drive.lineTo(961,550.75)
  drive.lineTo(961,573.75)
  drive.quadraticCurveTo(961,579.75,967,579.75)
  drive.lineTo(975,579.75)
  drive.lineTo(975,586.3)
  drive.quadraticCurveTo(971,586.3,971,590)
  drive.lineTo(971,601.5)
  drive.lineTo(951,601.5)
  drive.lineTo(951,589.8)
  drive.quadraticCurveTo(951,585,946.2,585)
  // Continue through the grass into the existing rear service court.
  drive.lineTo(932,585)
  drive.bezierCurveTo(917,585,912,579,896,579)
  drive.lineTo(896,574)
  drive.bezierCurveTo(912,574,917,580,932,580)
  drive.lineTo(949,580)
  drive.quadraticCurveTo(953,580,953,576)
  drive.lineTo(parking,576)
  const rim=drive.getPoints(10)
  road.polygon(rim,base+.014,0xc7cfd1)
  for(let i=1;i<rim.length;i++){
    const {x,y:z}=rim[i-1],{x:u,y:v}=rim[i]
    if(x===u||z===v)continue
    out(0xd8d8ce,(x+u)/2,.088,(z+v)/2,Math.hypot(u-x,v-z)+.02,.106,.18,Math.atan2(z-v,u-x))
  }
  turf.patch(parking,970,550.75,593,base,0x778a40)
  turf.patch(970,975,579.75,586.3,base,0x778a40)
  stone.patch(975,993.5,579.75,586.3,base,0xdde1df)
  stone.patch(970,983,549.5,579.75,base,0xe3e4e1)
  turf.patch(983,east,549.5,579.75,base,0x81983f)
  turf.patch(970,975,586.3,601.5,base,0x778a40)
  stone.patch(975,983,586.3,601.5,base,0xdbdfdf)
  turf.patch(983,east,586.3,601.5,base,0x81983f)
  for(const [x,z,length] of [[971.4,564.6,30.2],[981.6,590.7,21.6]]){
    box(0x99a3a6,x,.047,z,.25,.01,length)
    for(let d=-length/2+.5;d<length/2;d+=1)
      box(0x657174,x,.056,z+d,.21,.011,.39)
  }

  const white=0xfafcf8,ink=0x283440
  bays(k,950.3,551.32,1,[0,0xa7b2b9,white,0,ink,0x697684,0,0,white])
  bays(k,953.9,590,1,[white,0xc6ced3,white,0])
  bays(k,968.1,590,-1,[0,0,ink,0])

  // A single tree in the stone plaza, with alternating strips of planting,
  // golden seating and narrow reveals running towards the driveway.
  turf.patch(975.5,982.5,554,558.5,.061,0xa99b48)
  for(const {x,z} of courtTrees){
    shadow(x+.4,.076,z,5.2,4.1)
    solid(x,z,.34,.34)
  }
  for(const [x,len] of [[976,4.1],[977.5,5.45],[979,6.3],[980.5,4.9],[982,3.6]]){
    const z=558.5+len/2
    if(x===979||x===976||x===982){
      out(0x807b61,x,.235,z,.67,.37,len)
      for(const dx of [-.26,0,.26])box(0xffc62c,x+dx,.46,z,.245,.13,len+.08)
      solid(x,z,.79,len+.08)
    }else turf.patch(x-.46,x+.46,558.5,558.5+len,.058,0x75843b)
  }
  for(const [x,z] of [[968,558],[968,567],[968,574],[973,590],[973,594]]){
    out(0xadaea4,x,.18,z,1.48,.3,1.48)
    box(0x3c6272,x,.36,z,.96,.11,.96)
    for(const s of [-1,1]){
      k.line(0x2684a5,[x,.42,z],[x+s*.44,1,z+s*.18],.145)
      k.line(0x5bbad9,[x+s*.44,1,z+s*.18],[x,1.83,z],.115)
    }
    solid(x,z,1.48,1.48)
  }
}

// Each contour is drawn in a 100-unit square. Extruding the individual
// strokes leaves the grass and glass façade visible between the letters.
function letters(k){
  const shapes=[]
  function path(pts,i,hole=false){
    const contour=hole?new T.Path():new T.Shape()
    for(let j=0;j<pts.length;j+=2){
      const u=(i-2.5)*3.07+(pts[j]-50)*.022,v=(100-pts[j+1])*.024
      if(j===0)contour.moveTo(u,v)
      else contour.lineTo(u,v)
    }
    contour.closePath()
    if(hole)shapes.at(-1).holes.push(contour)
    else shapes.push(contour)
  }
  // 文
  path([42,5,56,1,62,15,48,19],0)
  path([5,21,95,21,95,34,79,34,73,47,66,57,59,67,71,75,84,80,98,84,92,97,74,91,60,84,49,76,39,84,21,92,7,97,1,84,19,79,32,73,40,67,32,56,25,45,19,34,5,34],0)
  path([33,34,65,34,61,44,56,52,50,58,44,52,38,44],0,true)
  // 化
  path([25,3,39,8,30,29,30,97,17,97,17,49,8,59,1,46,13,31,20,18],1)
  path([46,4,60,4,60,42,73,30,85,16,96,25,78,43,60,58,60,79,62,82,79,82,82,80,84,65,98,69,95,86,89,94,84,96,56,96,49,93,46,86,46,68,37,73,31,61,46,52],1)
  // 活
  path([12,3,32,15,23,26,4,13],2)
  path([9,29,29,41,21,52,1,40],2)
  path([20,56,32,63,17,96,4,89],2)
  path([34,11,58,9,86,3,93,14,71,19,71,32,98,32,98,44,71,44,71,56,92,56,92,97,79,97,79,92,50,92,50,97,37,97,37,56,57,56,57,44,31,44,31,32,57,32,57,21,38,23],2)
  path([50,68,79,68,79,80,50,80],2,true)
  // 动
  path([9,10,46,10,46,22,9,22],3)
  path([3,34,49,34,49,46,28,46,19,71,34,68,29,56,40,52,51,78,39,83,37,79,7,86,2,75,7,68,15,46,3,46],3)
  path([58,3,71,3,71,22,96,22,95,62,93,86,90,92,84,95,68,95,66,83,77,83,80,81,82,65,83,35,71,35,69,58,65,75,58,88,50,98,40,90,48,81,54,68,57,52,58,35,49,35,49,22,58,22],3)
  // 中
  path([43,3,57,3,57,20,94,20,94,74,80,74,80,67,57,67,57,98,43,98,43,67,20,67,20,74,6,74,6,20,43,20],4)
  for(const u of [20,57])path([u,33,u+23,33,u+23,54,u,54],4,true)
  // 心
  path([40,3,66,25,55,35,29,13],5)
  path([15,36,27,39,23,62,16,82,2,76,10,58],5)
  path([32,29,46,29,46,76,48,80,53,81,65,81,69,78,71,62,84,67,81,85,76,92,68,95,45,95,37,92,33,87,32,81],5)
  path([72,33,85,28,98,66,85,71],5)
  const geometry=new T.ExtrudeGeometry(shapes,{
    depth:.254,bevelEnabled:true,bevelThickness:.016,bevelSize:.014,bevelSegments:1
  }).rotateY(Math.PI/2)
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color:0xffffff,emissive:0x989da2}))
  const x=960.65,y=lawn(x)
  mesh.position.set(x,y+.17,axis)
  mesh.name='文化活动中心 · 草坡立体字'
  mesh.castShadow=mesh.receiveShadow=true
  k.group.add(mesh)
  for(let j=0;j<6;j++){
    const z=axis+(j-2.5)*3.07
    k.out(0x89928f,x+.09,y+.078,z,.25,.208,1.98)
    for(const dir of [-1,1])k.out(0x9a9b90,x+.106,y+.237,z+.57*dir,.148,.27,.061)
    k.solid(x+.14,z,.34,2.12)
  }
}

// A few shared textured buffers cover the grass banks, paved paths,
// parking pockets and both stepped approaches, including the sloped areas.
function surface(group,name,kind){
  const xyz=[],uv=[],colors=[],index=[],rnd=randomSource(6213)
  const map=typeof document==='undefined'?null:paint(512,512,(c,w,h)=>{
    c.fillStyle='#fff';c.fillRect(0,0,w,h)
    if(kind==='tile'){
      c.fillStyle='#999994';c.fillRect(0,0,w,h)
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        c.fillStyle='hsl(45 12% '+(94+rnd()*6)+'%)'
        c.fillRect(i*64+1,j*64+1,63,63)
      }
    }
    if(kind==='lawn')for(let j=0;j<25000;j++){
      c.fillStyle=j%2?'#8aa06572':'#4968255f'
      c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*3)
    }
    grain(c,w,h,rnd,kind==='tile'?18:36)
  })
  function patch(x1,x2,z1,z2,level,hex){
    const c=new T.Color(hex),i=xyz.length/3
    const a=Math.min(z1,z2),b=Math.max(z1,z2)
    for(const [x,z] of [[x1,a],[x1,b],[x2,b],[x2,a]]){
      const y=typeof level==='number'?level:level(x,Math.abs(z-axis))
      xyz.push(x,y,z)
      uv.push(z/8,x/8)
      colors.push(c.r,c.g,c.b)
    }
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  function polygon(points,level,hex){
    const c=new T.Color(hex),start=xyz.length/3
    const faces=T.ShapeUtils.triangulateShape(points.map(p=>new T.Vector2(p.x,-p.y)),[])
    for(const {x,y:z} of points){
      xyz.push(x,level,z)
      uv.push(z/8,x/8)
      colors.push(c.r,c.g,c.b)
    }
    for(const face of faces)for(const i of face)index.push(start+i)
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setIndex(index);geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map,vertexColors:true}))
    mesh.receiveShadow=true;mesh.name=name;group.add(mesh)
  }
  return {patch,polygon,finish}
}

export function buildCultureGarden(scene){
  const k=hallKit(scene,'文化活动中心 · 东广场',0,0)
  const {out,column,ell,line,shadow,solid}=k
  const stone=surface(k.group,'广场铺装','tile')
  const turf=surface(k.group,'迎宾草坪','lawn')
  const road=surface(k.group,'停车区','asphalt')
  const tile=0xdddcd8,vein=0x807671,lime=0x799d3e,granite=0xb9b4aa
  const rnd=randomSource(106)
  const trees=[...courtTrees]
  const lights=landmarkLights(k.group,'文化活动中心 · 广场夜灯')
  function lamp(x,z,y){
    lights.pool(x,y+.048,z,13,13,0xc4e6ff,.19)
    column(0xbebeb5,x,y+.24,z,.31,.5,.31)
    column(0xf4f5f0,x,y+3.8,z,.13,7.6,.13)
    for(const dir of [-1,1]){
      const end=z+dir*1.03
      line(0xe8eeee,[x,y+6.8,z],[x,y+7.62,end],.051)
      column(0xc2cbcb,x,y+7.64,end,.59,.13,.59)
      lights.head(x,y+7.58,end,2.3,0xe7faff)
      column(0xfff9ef,x,y+7.55,end,.45,.058,.45)
    }
    shadow(x,y+.014,z,1,1);solid(x,z,.34,.34)
  }
  function hedge(x,z,w,d){
    const n=Math.ceil(Math.max(w,d)/.49)
    out(0x47692c,x,.40,z,w,.58,d)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5
      ell([0x6d9437,0x759e40,0x608136,0x90aa4c][i%4],x+(w>d?w*t:0),.66+rnd()*.16,z+(d>w?d*t:0),.9,.48,.89)
    }
    solid(x,z,w,d)
  }
  function sapling(x,z){
    const h=3.45+rnd()
    const tilt=rnd()*Math.PI
    column(0x685348,x,base+h*.4,z,.143,h*.8,.143)
    column(0xddd9c7,x,.447,z,.155,.84,.155)
    shadow(x+.31,base+.015,z,4.9,3.73)
    for(let j=0;j<7;j++){
      const t=tilt+j*2.4,u=x+.76*Math.cos(t),v=z+.76*Math.sin(t)
      const y=h+.43*Math.sin(2.2*j)
      line(0x685348,[x,h*.53,z],[u,y,v],.048)
      ell([0x628231,0x92b452,0x628b3d,0x618e38][j%4],u,y,v,1.75,1.72,1.86,t)
    }
    ell(0x85ae45,x,h+.7,z,2.26,1.73,2.35)
    solid(x,z,.22,.22)
  }
  // The white title sits on a continuous bank. Twin stair flights and the
  // long landing on either side follow the same height function as walking.
  letters(k)
  for(let i=0;i<6;i++){
    const z=axis+(i-2.5)*3.07
    lights.head(960.99,lawn(960.65)+1.24,z,3.4,0xacd9ff)
  }
  lights.pool(937,top+.04,axis,13,17,0x57ba65,.055)
  stone.patch(west,930.9,504,558,top,tile)
  turf.patch(930.9,945.8,519.5,542.5,top,lime)
  stone.patch(945.8,950.3,519.5,542.5,top,tile)
  turf.patch(950.3,951,519.5,542.5,top,lime)
  turf.patch(951,970,519.5,542.5,lawn,lime)
  for(const [a,b] of [[469,475.7],[482.25,512.5],[519.5,542.5]]){
    stone.patch(970,978,a,b,base,0xd0b4a0)
    turf.patch(978,east,a,b,base,lime)
  }
  for(let j=-2;j<=2;j++){
    out(vein,948.05,top+.006,axis+j*4.36,4.5,.011,.21)
  }
  for(const dir of [-1,1]){
    const z=d=>axis+dir*d
    const lane=z(15)
    function grass(a,b,x,y,level=base){turf.patch(a,b,z(x),z(y),level,lime)}
    grass(west,parking,27,39,verge)
    grass(west,parking,39,62)
    grass(930.9,parking,18.5,27,top)
    grass(parking,951,18.5,edge,top)
    for(const [a,b] of [[951,957.5],[957.5,963.5],[963.5,970]])grass(a,b,18.5,edge,down)
    stone.patch(930.9,951,z(11.5),z(18.5),top,tile)
    stone.patch(957.5,963.5,z(11.5),z(18.5),down(960),tile)
    stone.patch(970,east,z(11.5),z(18.5),base,0xe2dfd8)
    for(const [a,b,y] of [[927,951,top],[957.5,963.5,down(960)],[970,991,base]]){
      out(vein,(a+b)*.5,y+.005,lane,b-a,.012,.31)
    }
    for(let i=0;i<2;i++){
      const count=9,a=i?963.5:951
      for(let j=0;j<count;j++){
        const u=a+j*run/count,v=a+(j+1)*run/count,y=down((u+v)*.5)
        out(0xc5c2ba,(u+v)/2,y-.16,lane,v-u+.001,.30,7)
        stone.patch(u,v,z(11.5),z(18.5),y,0xe4e2db)
        out(0xeae8df,v-.041,y-.013,lane,.082,.027,7)
        out(0x827c72,v-.105,y+.002,lane,.044,.006,6.98)
        for(const b of [11.5,18.5])out(granite,(u+v)/2,y-.05,z(b),v-u,.325,.13)
      }
      out(granite,a,down(a)-.09,lane,.09,.18,7)
    }
    // A curb on the inside of each staircase contains the grassy slope.
    for(let i=0;i<38;i++){
      const x=951+(i+.5)*.5,y1=lawn(x),y2=down(x)
      out(granite,x,(y1+y2)/2-.06,z(11.5),.5,Math.abs(y1-y2)+.24,.16)
    }
    const lampZ=z(dir<0?30.6:21.2)
    lamp(930.3,lampZ,heightAt(930.3,lampZ-axis))
    lamp(949.58,z(19.08),top)
    lamp(974.6,z(25),base)
    lamp(974.6,z(44),base)
    for(const x of [979.2,985.2])for(const d of [11.21,18.79])out(0xb8ad9e,x,.098,z(d),.26,.14,.26)
    // Retaining walls enclose the two recessed parking courts.
    function rail(x,z1,u,z2,y1,y2){
      const n=Math.ceil(Math.hypot(x-u,z1-z2)/1.85)
      for(const h of [.48,.95])line(0xf2f0e7,[x,y1+h,z1],[u,y2+h,z2],.038)
      for(let j=0;j<n;j++){
        const t=j/n,v=x+(u-x)*t,q=z1+(z2-z1)*t,y=y1+(y2-y1)*t
        column(0xe2e1da,v,y+.537,q,.073,.93,.073)
      }
      solid((x+u)/2,(z1+z2)/2,Math.abs(x-u)+.19,Math.abs(z2-z1)+.19)
    }
    for(let j=0;j<39;j++){
      const d=edge+(39-edge)*(j+.5)/39
      const y=heightAt(947,d)
      out(0xa29889,parking,y/2,z(d),.27,y+.19,(39-edge)/39)
    }
    for(const [a,b] of [[edge,27],[27,39]])rail(parking,z(a),parking,z(b),heightAt(947,a),heightAt(947,b))
    for(const [a,b] of [[parking,951],[951,957.5],[957.5,963.5],[963.5,970]]){
      const n=Math.ceil((b-a)*2)
      for(let j=0;j<n;j++){
        const x=a+(j+.5)*(b-a)/n,y=down(x)
        out(0xa79b8c,x,y/2,z(edge),.001+(b-a)/n,y+.19,.24)
      }
      rail(a,z(edge),b,z(edge),down(a),down(b))
    }
    if(dir>0){
      sapling(935.1,z(42.5))
      southCourt(k,road,turf,stone)
      continue
    }
    // The narrow entrance beside the western arm feeds the two rows of
    // parking spaces. Leave the cross aisle to 挑战路 open between them.
    road.patch(parking,953,456.5,475.7,base,0x969695)
    road.patch(953,961,455.4,475.7,base,0xc7c7be)
    stone.patch(961,970,456.5,462,base,0xb16b61)
    road.patch(961,967,462,475.7,base,0x969695)
    turf.patch(967,970,462,475.7,base,0x889256)
    bays(k,950.4,458.5,1,[0,0,0,0,0,0])
    bays(k,964,462,-1,[0,0xfafcf8,0,0])
    sapling(968.58,469.3)

    road.patch(parking,953,z(edge),z(48.75),base,0x9d9993)
    road.patch(961,967,z(edge),z(48.75),base,0x9d9993)
    road.patch(parking,970,z(48.75),z(55.3),base,0xc3b7a5)
    road.patch(953,961,z(edge),z(48.75),base,0xc0b29f)
    road.patch(970,993.5,z(48.75),z(55.3),base,0xc3b7a5)
    grass(967,970,edge,48.75)
    for(const x of [950.4,964]){
      for(let i=0;i<11;i++){
        const d=20.94+i*2.71
        out(0xf0efe4,x,base+.01,z(d),5.03,.014,.102)
        if(i===10)continue
        for(const offset of [.68,2])out(0x77756a,x+(x<960?-1.61:1.61),.12,z(d+offset),.21,.16,.55)
      }
      out(0xf5f4e6,x+(x<960?2.48:-2.48),base+.015,z(34.49),.08,.018,27.2)
      out(0xd8d1ba,x+(x<960?-2.55:2.55),.13,z(34.49),.17,.21,28.32)
    }
    hedge(968.6,z(34.38),.92,27.31)
    for(const d of [23.6,33.8,44.1])sapling(968.58,z(d))
    // The north lawn has staggered rows of young trees. Keep the upper
    // row clear of the paved frontage and the two inscriptions.
    const scatter=randomSource(438)
    for(let row=0;row<6;row++){
      for(let col=0;col<4;col++){
        const x=929.6+col*4.75+(row%2)*1.9+scatter()-.5
        const v=485.2+row*4.7+scatter()*1.8
        if(x<932&&v>504)continue
        const y=heightAt(x,v-axis)
        trees.push({x,z:v,y,h:3.8+scatter()*2.3,tint:col%2?0xc1d779:0xa1c471})
        column(0x977653,x,y-.015,v,1.31,.06,1.31,0,v<492||v>504?0:-Math.atan(2*rise/12))
        solid(x,v,.26,.26)
      }
    }
    sapling(935.1,z(55))
  }
  lights.finish()
  stone.finish();turf.finish();road.finish();k.finish()
  function height(x,z,prev=0,r=.235){
    if(x<west||x>east||z<456.5||z>601.5)return 0
    if(k.blocked(x,z,r))return null
    const y=heightAt(x,z-axis)
    return Math.abs(prev-y)>.24?null:y
  }
  return {height,trees}
}
