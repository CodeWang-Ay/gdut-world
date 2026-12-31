import * as T from 'three'

// Shared mesh for sweeping bands, glazing and terrain. Each group of quads
// uses a single material, with vertex colours for joints and shaded soffits.
export function surface(group,name,options={},paving=false){
  const positions=[],colors=[],uv=[],index=[]
  function quad(a,b,c,d,col,u=0,v=0,w=1,h=1){
    const n=positions.length/3,tint=new T.Color(col)
    positions.push(...a,...b,...c,...d)
    if(paving)for(const p of [a,b,c,d])uv.push(p[2]/8,p[0]/8)
    else uv.push(u,v,u+w,v,u+w,v+h,u,v+h)
    for(let j=0;j<4;j++)colors.push(tint.r,tint.g,tint.b)
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [key,data,size] of [['position',positions,3],['uv',uv,2],['color',colors,3]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,size))
    g.setIndex(index);g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:12,...options}))
    mesh.receiveShadow=mesh.castShadow=true
    mesh.name=name;group.add(mesh)
  }
  return {quad,finish}
}
