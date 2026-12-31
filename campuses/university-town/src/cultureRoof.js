import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,grain,randomSource} from './materials.js'
import {surface} from './cultureSurface.js'

const roof=14.66,white=0xf4f7f9,pearl=0xd4dfe5,trim=0xa8b6bd,ink=0x30474d

// Both arms of the clerestory rise towards the outside of the L. Each slope
// stops at the shared diagonal, leaving a single, continuous glazed corner.
function clerestory(k,panels,lights){
  const x=851.7,z=516.1,width=7.2,high=20.06,low=16.19,sill=15.54
  const top=v=>high-(high-low)*v/width
  const {out,line}=k
  const map=typeof document==='undefined'?null:paint(768,192,(c,w,h)=>{
    const rand=randomSource(1138),g=c.createLinearGradient(0,0,0,h)
    for(const [stop,color] of [[0,'#92a4aa'],[.07,'#e9f4fa'],[.57,'#c5dbdf'],[.85,'#a4b5b2'],[1,'#d2cdc3']])
      g.addColorStop(stop,color)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<12;i++){
      c.fillStyle='#21404333';c.fillRect(i*64,0,4,h)
      c.fillStyle='#ffffff33';c.fillRect(i*64+6,0,1+rand()*4,h)
      const r=rand()*34+5
      c.fillStyle='#f5fbff19';c.fillRect(i*64+r,0,rand()*19,h)
    }
    grain(c,w,h,rand,8)
  })
  const glass=surface(k.group,'文化活动中心 · 折角采光窗',{
    map,shininess:85,specular:0x82999b,emissive:0x233337
  })
  for(const rear of [false,true]){
    const length=rear?49.5:57.75,count=rear?30:35,pitch=length/count
    const at=(u,v,h)=>rear?[x+v,h,z+u]:[x+u,h,z+v]
    const yaw=rear?Math.PI/2:0
    const beam=(color,u,v,h,w,d,b)=>out(color,...at(u,v,h),w,d,b,yaw)
    const start=rear?width:0
    beam(pearl,(length+start)/2,width/2,(roof+sill-.16)/2,length-start,sill-roof-.16,width)
    beam(white,(length+start)/2,width/2,sill-.08,length-start+.17,.16,width+.17)
    // The high face has three rows of tall green-grey panes on a white curb.
    const height=high-sill
    for(let i=0;i<count;i++){
      const u=(i+.5)*pitch
      const a=i*pitch,b=a+pitch
      const tint=[0x9fb8ad,0x91b4b4,0x90b3a7,0xabbfba,0x83aca7][i%5]
      glass.quad(at(a,0,sill),at(b,0,sill),at(b,0,high),at(a,0,high),tint,i/12,0,1/12,1)
      lights.bar(i%6<2?0x497575:0x315260,...at(u,-.052,sill+height/2),pitch-.105,height-.14,.012,yaw)
      beam(ink,i*pitch,0,sill+height/2,.088,height,.171)
    }
    for(let j=0;j<=3;j++)beam(ink,length/2,0,sill+j*height/3,length+.1,.086,.168)
    beam(ink,length,0,sill+height/2,.112,height,.18)
    beam(white,length/2,0,high+.034,length+.24,.147,.201)
    beam(0x66858a,(length+width)/2,width,(low+sill)/2,length-width,low-sill,.09)
    beam(trim,(length+width)/2,width,low,length-width,.146,.24)
    for(let i=0;i<5;i++){
      const a=i*width/5,b=(i+1)*width/5
      glass.quad(at(length,a,sill),at(length,b,sill),at(length,b,top(b)),at(length,a,top(a)),
        i%2?0x9cafa6:0x8ba9a3,i/12,0,1/12,(top(a)-sill)/height)
      beam(ink,length,b,(top(b)+sill)/2,.143,top(b)-sill,.085)
    }
    for(let j=0;j<3;j++){
      const h=sill+j*height/3,w=Math.min(width,width*(high-h)/(high-low))
      beam(ink,length,w/2,h,.143,.088,w)
    }
    line(ink,at(length,0,high),at(length,width,low),.09)
    // Standing seams on the bright east run, larger translucent panels on
    // the return behind the stage, visible between the tower and roof rim.
    const n=rear?count:count*2,corner=Math.round(n*width/length)
    const joint=i=>i<=corner?width*i/corner:width+(length-width)*(i-corner)/(n-corner)
    for(let i=0;i<n;i++){
      const a=joint(i),b=joint(i+1),v=Math.min(a,width),w=Math.min(b,width)
      const color=(rear?[0x9fbdc5,0xabcacd,0x9cbeca]:[0xf2f2ed,0xeaece8,0xf5f6f3])[i%3]
      const material=rear?glass:panels
      material.quad(at(a,0,high),at(b,0,high),at(b,w,top(w)),at(a,v,top(v)),color,i/12,1,1/12,-1)
      if(i>0)line(rear?0x4b717d:0xc6cccd,at(a,0,high+.028),at(a,v,top(v)+.028),rear?.055:.038)
    }
    if(rear)for(let i=1;i<5;i++){
      const v=i*width/5,h=top(v)+.033
      beam(0x587985,(length+v)/2,v,h,length-v,.091,.095)
    }
  }
  line(white,[x,high+.07,z],[x+width,low+.07,z+width],.096)
  glass.finish()
}

// A shared, weathered membrane finish for the sunken rectangular strip,
// stage tower, bowed auditorium and the lower service rooms.
function upperRoofs(k,panels){
  const {out}=k,tops=[]
  const rect=(a,b,c,d)=>[[a,c],[a,d],[b,d],[b,c]]
  function cap(profile,y,color){
    const shape=new T.Shape(profile.map(([x,z])=>new T.Vector2(x,-z)))
    const g=new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,y,0)
    const uv=g.attributes.uv,rgb=[],tint=new T.Color(color)
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,uv.getX(i)/22,uv.getY(i)/22)
      rgb.push(tint.r,tint.g,tint.b)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    tops.push(g)
  }
  function room(profile,h,color,split){
    const y=roof+h
    if(split){
      // The membrane darkens in the lee of the tall stage wall.
      const [[a,c],[,d],...curve]=profile
      cap(rect(a,split,c,d),y,0x91847e)
      cap([[split,c],[split,d],...curve],y,color)
    }else cap(profile,y,color)
    for(let i=0;i<profile.length;i++){
      const [a,c]=profile[i],[b,d]=profile[(i+1)%profile.length]
      const u=(a+b)/2,v=(c+d)/2,len=Math.hypot(b-a,d-c),yaw=Math.atan2(b-a,d-c)
      panels.quad([a,roof,c],[b,roof,d],[b,y,d],[a,y,c],0xd9ecfb)
      out(white,u,y+.086,v,.206,.296,len+.029,yaw)
      out(0x94a5b2,u,roof+.137,v,.15,.27,len+.029,yaw)
    }
  }
  cap(rect(853.8,909.3,494.5,508.9),roof-.18,0xc6ad99)
  const bow=[[880.11,530.4],[880.11,559.9]]
  for(let i=0;i<=32;i++){
    const t=i/32
    bow.push([902.09+2.29*Math.sin(Math.PI*t),559.9-29.5*t])
  }
  room(bow,5.57,0xd1ad8c,888.65)
  room(rect(866.4,880.25,530.09,560.2),9.29,0xe0bd9f)
  room(rect(877.9,895.1,524.58,527.91),3.27,0x9e9189)
  room(rect(884.5,896.9,560.75,565.4),3.04,0xbaa089)
  for(const z of [532.25,558.1])out(ink,880.31,21.6,z,.14,.91,.55)
  for(let i=0;i<7;i++)out(0xb3c6cc,866.34,22.1,532.6+i*4.17,.12,.95,2.18)
  for(const x of [877.86,885.3,886.9,899.5]){
    out(trim,x,roof+1.11,530.25,1.19,2.18,.26)
    out(ink,x,roof+1.04,530.09,.88,1.92,.068)
    out(0x8498a0,x,roof+2.19,530.04,1.45,.159,.74)
  }
  out(ink,895.15,16.35,526.22,.132,1.22,1.42)
  for(let j=0;j<5;j++)out(0x536b74,895.23,15.87+j*.23,526.22,.08,.061,1.43)
  const map=typeof document==='undefined'?null:paint(512,512,(c,w,h)=>{
    const rng=randomSource(661)
    c.fillStyle='#e9e8e6';c.fillRect(0,0,w,h)
    for(let i=0;i<2400;i++){
      const x=rng()*w,y=rng()*h,r=1+rng()**4*54
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,i%2?'#5840322b':'#fff9eb5a');g.addColorStop(1,'#85756000')
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
    c.fillStyle='#70584922'
    for(let j=0;j<512;j+=64){
      c.fillRect(0,j,w,1);c.fillRect(j,0,1,h)
    }
    grain(c,w,h,rng,26)
  })
  const mesh=new T.Mesh(mergeGeometries(tops),new T.MeshLambertMaterial({map,vertexColors:true}))
  mesh.name='文化活动中心 · 剧场与设备间屋面'
  mesh.receiveShadow=mesh.castShadow=true;k.group.add(mesh)
}

export function buildRoof(k,panels,lights){
  const {out,box,line}=k
  out(0xbac5cd,880,14.13,531,66,.63,80)
  // Keep the broad white eaves continuous around the recessed north roof.
  for(const [a,b,c,d] of [[846.8,853.8,490.8,571.2],[909.3,913.2,490.8,571.2],
    [853.8,909.3,490.8,494.5],[853.8,909.3,508.9,571.2]]){
    out(0xe8e9e8,(a+b)/2,roof-.122,(c+d)/2,b-a,.244,d-c)
  }
  for(const s of [-1,1]){
    out(white,880,roof+.127,531+39.94*s,66.24,.35,.24)
    out(white,880+32.94*s,roof+.127,531,.24,.35,80.24)
    for(const y of [15.08,15.74]){
      line(pearl,[847,y,531+39.87*s],[913,y,531+39.87*s],.038)
      line(pearl,[880+32.87*s,y,491],[880+32.87*s,y,571],.038)
    }
    for(let j=-20;j<=20;j++){
      box(trim,880+32.87*s,15.31,531+j*1.99,.045,.94,.052)
      if(Math.abs(j)<=16)box(trim,880+j*2.04,15.31,531+39.87*s,.05,.94,.05)
    }
  }
  for(const z of [494.5,508.9])out(pearl,881.55,roof+.044,z,55.7,.125,.244)
  for(const x of [853.8,909.3])out(pearl,x,roof+.044,501.7,.244,.125,14.55)
  out(0x887e75,881.55,roof-.143,508.28,55.31,.078,1.01)
  for(let i=0;i<9;i++)out(trim,856.9+i*6.12,roof+.058,508.93,1.05,.29,.61)
  clerestory(k,panels,lights)
  upperRoofs(k,panels)
}
