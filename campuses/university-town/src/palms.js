import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {randomSource} from './materials.js'
// Curved central ribs and drooping pairs of leaflets, in one mesh for the avenue.
export function palms(scene,name,points,{fine=false,crownScale=1}={}){
  const k=hallKit(scene,name,0,0)
  const positions=[],colors=[],index=[],rnd=randomSource(8017)
  // Smaller palms grow directly in shared beds, without avenue tree grates.
  for(const [x,z,scale=1] of points){
    const h=(8.8+rnd()*3.31)*scale
    const width=fine?.301:.435,ring=fine?.322:.45
    k.column(fine?0x756355:0xb2a089,x,h*.45,z,width,h*.9,width)
    k.column(0x779341,x,h*.92,z,width-.025,h*.16,width-.025)
    if(fine){
      for(let j=0;j<9;j++){
        const d=width+.26*(1-j/9)**2
        k.column(j<4?0x473b30:0x554537,x,.11+j*.11,z,d,.115,d)
      }
    }else k.column(0xa4907d,x,.52,z,.59,1,.59)
    for(let y=1.2;y<h*.86;y+=fine?.214:.38){
      k.cyl(fine?0x655346:0x968572,x,y,z,ring,.044,ring)
    }
    if(scale===1){
      k.out(0xaaa393,x,.109,z,3,.15,3)
      k.out(0x727f38,x,.198,z,2.61,.034,2.61)
    }
    k.solid(x,z,1.4*scale,1.4*scale)
    const crown=scale*crownScale
    for(let j=0;j<22;j++){
      const a=j*2.4+(scale===1?0:x+z),r=(2.35+rnd()*1.87)*crown,drop=j<15?-.45-rnd()*1.93:1.36+rnd()*.71
      const C=Math.cos(a),S=Math.sin(a)
      const segments=fine?36:14,slit=fine?.011:scale===1?.017:.038
      const color=new T.Color([0x417336,0x60832e,0x658d3d,0x325c32,0x4a753e][j%5])
      const leaf=(t,d=0)=>{
        const w=d*crown*(.075+Math.sin(t*Math.PI)*(fine?.36:.515))
        return [x+C*t*r-S*w,h+crown*(drop*t+Math.sin(t*Math.PI)*1.68)-Math.abs(w)*.87,z+S*t*r+C*w]
      }
      for(let i=0;i<segments;i++){
        const t=i/segments,f=(i+1)/segments
        for(const side of [-1,1]){
          const n=positions.length/3
          positions.push(...leaf(t),...leaf(f),...leaf(f+(fine?.003:.008),side),...leaf(t+slit,side))
          for(const m of [1,1,.73,.66])colors.push(color.r*m,color.g*m,color.b*m)
          index.push(n,n+1,n+2,n,n+2,n+3)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(index);g.computeVertexNormals()
  const foliage=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  foliage.castShadow=true;k.group.add(foliage);k.finish()
  return k
}
