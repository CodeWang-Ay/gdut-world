import * as T from 'three'

// Small branchlets are only needed at eye level. Their centres are sampled
// from the same crowns as the solid geometry, so they meet the real branches.
export function leafSprays(crowns){
 let state=18739
 const random=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296
 const leaf=document.createElement('canvas')
 leaf.width=leaf.height=512
 const c=leaf.getContext('2d')
 function leafAt(x,y,a,w,h){
    c.save();c.translate(x,y);c.rotate(a)
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(-w,h*.16,-w,h*.54,0,h)
    c.bezierCurveTo(w*.79,h*.58,w,h*.18,0,0)
    const v=128+Math.floor(126*random())
    c.fillStyle='rgb('+v+','+v+','+Math.round(v*.93)+')';c.fill()
    c.strokeStyle='rgba(250,255,193,.36)';c.lineWidth=1.15
    c.beginPath();c.moveTo(0,0);c.lineTo(0,.86*h);c.stroke();c.restore()
 }
 for(let i=0;i<38;i++){
    let a=i*2.399,r=60+125*Math.sqrt(random()),x=256+Math.cos(a)*r,y=204+Math.sin(a)*r*.9
    c.strokeStyle='#8b7856';c.lineWidth=1.8
    c.beginPath();c.moveTo(256,168);c.lineTo(x,y);c.stroke()
    for(let j=0;j<15;j++)leafAt(x+random()*46-23,y+random()*40-20,(random()-.5)*2.8+(256-x)/285,7+12*random(),35+random()*62)
 }
 const tex=new T.CanvasTexture(leaf)
 tex.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map:tex,alphaTest:.42,side:T.DoubleSide})
 const plane=new T.PlaneGeometry(1,1),root=new T.Group(),dummy=new T.Object3D(),tint=new T.Color()
 const sections=new Map()
 for(const crown of crowns){
    const [x,y,z,r,h,color,dense]=crown
    const k=Math.floor(x/33)*1024+Math.floor(z/33)
    if(!sections.has(k))sections.set(k,[])
    sections.get(k).push(crown)
 }
 for(const group of sections.values()){
    const count=group.reduce((n,c)=>n+(c[6]?12:10),0)
    const obj=new T.InstancedMesh(plane,material,count)
    let i=0
    for(const [x,y,z,r,h,color,dense,twig] of group){
      const n=dense?12:10
      const phase=random()*Math.PI*2
      for(let j=0;j<n;j++){
        const a=phase+j*2.39996,t=(j+.5)/n*1.58-.85
        const u=r*(.95+.12*random())*Math.sqrt(1-t*t)
        dummy.position.set(x+u*Math.sin(a), y+h*t,z+u*Math.cos(a))
        dummy.rotation.set(-t*.89+(random()-.5)*.61,a+(random()-.5)*1.12,(random()-.5)*1.34,'YXZ')
        const w=Math.min(3.85,r*(1.06+.54*random()))*(twig?.57:1)
        dummy.scale.set(w,w*(.87+random()*.24),1)
        dummy.updateMatrix()
        obj.setMatrixAt(i,dummy.matrix)
        tint.set(color).multiplyScalar((.78+.84*(.8+t))*(.92+random()*.44))
        obj.setColorAt(i++,tint)
      }
    }
    obj.computeBoundingSphere()
    obj.renderOrder=46
    root.add(obj)
 }
 const prev=new T.Vector3(Infinity,0,Infinity)
 function refresh(position){
   if(prev.distanceToSquared(position)<16)return
   prev.copy(position)
   for(const part of root.children)part.visible=part.boundingSphere.distanceToPoint(position)<83
 }
 return {root,refresh}
}
