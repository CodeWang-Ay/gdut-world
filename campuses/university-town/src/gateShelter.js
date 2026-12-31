import {BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial,DoubleSide} from 'three'

const steel=0xaab6bc,white=0xf0efe8,trim=0x666f7b
export function gateCanopy({group,box,line,shadow},x,tentZ,color,half=1.28,base=.044){
  const leg=half-.09
  // Four gently curved cloth panels with raised diagonal seams.
  const vertices=[]
  const point=(side,t,s)=>{
    const a=side*Math.PI/2,u=half*t,v=u*s
    return [x+u*Math.cos(a)-v*Math.sin(a),2.41+half*.71*(1-t)**2+.04*t*s*s,
      tentZ+u*Math.sin(a)+v*Math.cos(a)]
  }
  for(let side=0;side<4;side++){
    for(let i=0;i<8;i++){
      const a=i/8,b=(i+1)/8
      for(let j=-2;j<2;j++){
        const l=j/2,r=(j+1)/2
        vertices.push(...point(side,a,l),...point(side,b,r),...point(side,b,l))
        if(i)vertices.push(...point(side,a,l),...point(side,a,r),...point(side,b,r))
      }
      line(color,point(side,a,1),point(side,b,1),.013)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geometry.computeVertexNormals()
  const roof=new Mesh(geometry,new MeshLambertMaterial({color,side:DoubleSide}))
  roof.castShadow=true
  roof.name=group.name+' · 折叠遮阳棚'
  group.add(roof)
  shadow(x,base+.013,tentZ,2*half+1.14,2*half+1.04)
  for(const s of [-1,1]){
    box(color,x,2.32,tentZ+s*(half-.01),2*half,.22,.035)
    box(color,x+s*(half-.01),2.32,tentZ,.035,.22,2*half)
    box(steel,x,2.31,tentZ+s*leg,2*leg+.05,.047,.049)
    box(steel,x+s*leg,2.31,tentZ,.049,.047,2*leg+.05)
    for(const v of [-1,1]){
      box(steel,x+s*leg,1.15,tentZ+v*leg,.048,2.3,.048)
      box(white,x+s*leg,base+.029,tentZ+v*leg,.13,.058,.13)
      line(steel,[x+s*leg,2.05,tentZ+v*leg],[x+s*.66,2.32,tentZ+v*leg],.017)
      line(steel,[x+s*leg,2.05,tentZ+v*leg],[x+s*leg,2.32,tentZ+v*.66],.017)
    }
  }
}

export function portableRail({box},x,front,base=0){
  for(const y of [.18,1.03])box(steel,x,y+base,front,2.32,.04,.04)
  for(let i=-6;i<=6;i++)box(steel,x+i*.19,.61+base,front,.027,.85,.027)
  for(const s of [-1,1]){
    box(steel,x+s*1.14,.51+base,front,.04,1.02,.04)
    box(trim,x+s*1.14,.035+base,front,.065,.07,.39)
  }
}
