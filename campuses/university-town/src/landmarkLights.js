import * as T from 'three'

// Local, additive light footprints. Keep the glow centred on the fixture
// in both pedestrian and aerial views without adding per-lamp scene lights.
export function landmarkLights(parent,name){
  const group=new T.Group(),pools=[],heads=[],bars=[]
  group.name=name;group.visible=false;parent.add(group)
  function pool(x,y,z,w,d,color,power=.45){
    pools.push([x,y,z,w,d,color,power])
  }
  function head(x,y,z,r,color){
    heads.push([x,y,z,r,r,color,1])
  }
  function bar(color,x,y,z,w,h,d,yaw=0,tilt=0){
    bars.push([color,x,y,z,w,h,d,yaw,tilt])
  }
  function finish(){
    for(const [data,face] of [[pools,false],[heads,true]]){
      if(!data.length)continue
      const geometry=new T.PlaneGeometry(2,2)
      const material=new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`
          varying vec2 p;
          varying vec3 tint;
          void main(){
            p=position.xy;
            tint=instanceColor;
            vec4 v=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
            ${face?`v.xy+=p*instanceMatrix[0].x*(1.+min(1.8,-v.z*.003));
            v.z+=.14;`:`v=modelViewMatrix*instanceMatrix*vec4(position.x,0.,position.y,1.);`}
            gl_Position=projectionMatrix*v;
          }`,
        fragmentShader:`
          varying vec2 p;
          varying vec3 tint;
          void main(){
            float r=dot(p,p);
            float a=${face?'exp(-88.*r)+.40*exp(-14.*r)+.09*exp(-5.*r)':'pow(max(0.,1.-r),2.8)'};
            gl_FragColor=vec4(tint,a);
            #include <colorspace_fragment>
          }`,side:T.DoubleSide,forceSinglePass:true
      })
      const mesh=new T.InstancedMesh(geometry,material,data.length)
      // The shader reorients these quads. Their untransformed XY planes
      // are light footprints, never walls across the walking route.
      mesh.raycast=()=>{}
      data.forEach(([x,y,z,w,d,color,power],i)=>{
        mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,1,d).setPosition(x,y,z))
        mesh.setColorAt(i,new T.Color(color).multiplyScalar(power))
      })
      // Custom vertex positions use the XZ plane or camera-facing quads.
      mesh.boundingSphere=new T.Sphere().setFromPoints(data.map(([x,y,z])=>new T.Vector3(x,y,z)))
      mesh.boundingSphere.radius+=Math.max(...data.map(p=>Math.max(p[3],p[4])))
      group.add(mesh)
    }
    if(!bars.length)return
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }),bars.length)
    const tmp=new T.Object3D()
    bars.forEach(([color,x,y,z,w,h,d,yaw,tilt],i)=>{
      tmp.position.set(x,y,z);tmp.rotation.set(tilt,yaw,0,'YXZ')
      tmp.scale.set(w,h,d);tmp.updateMatrix()
      mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new T.Color(color))
    })
    group.add(mesh)
  }
  return {pool,head,bar,finish}
}
