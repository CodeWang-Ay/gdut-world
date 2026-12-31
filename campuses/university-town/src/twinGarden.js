import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {twinCourts,twinRoads,twinWalks} from './twinPlan.js'

// Paving is flush and walkable. Use the same batched primitives as the halls.
function path(k,y,width,points,color=0xb5b1a8){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i]
    k.box(color,(a+x)/2,y,(b+z)/2,Math.hypot(x-a,z-b)+.08,.016,width,Math.atan2(b-z,x-a))
  }
}

export function buildTwinGarden(k,trees){
  const layers=[]
  function oval(color,x,h,z,rx,rz){
    const g=new T.CircleGeometry(1,96).rotateX(-Math.PI/2).scale(rx,1,rz).translate(x,h,z)
    const rgb=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    const tint=new T.Color(color)
    for(let j=0;j<rgb.count;j++)rgb.setXYZ(j,tint.r,tint.g,tint.b)
    layers.push(g.setAttribute('color',rgb))
  }
  const [mainWalk,eastWalk]=twinWalks,treeX=eastWalk+9
  for(const z of [531,540,559,569]){
    trees.push({x:treeX,z,h:10,y:0})
    k.shadow(treeX,.04,z,9,9)
  }
  for(const z of [524.5,575.5])k.box(0xd4cebf,mainWalk-4,.036,z,94,.028,6)
  path(k,.041,2.6,[[twinRoads[0]+6,550],[eastWalk,550]])
  for(const [i,{x,z,rx,rz}] of twinCourts.entries()){
    const route=(...points)=>path(k,.043,2,points.map(([u,v])=>[x+u,z+v]))
    route([0,0],[0,14],[i?-4:0,25])
    route([-8,-9],[-16,-16],[i?-21:-26,-21])
    route([-10,10],[-18,17],[i?-21:-26,20])
    route([10,9],[17,15],[i?21.5:26,16])
    for(const sign of [-1,1])route([0,sign*12],[13,sign*14],[i?21.5:26,sign*14])
    // Interrupted terracotta edging outside each walking loop.
    const arc=(a,b,n,point,w,h,color)=>{
      const pts=Array.from({length:n+1},(_,j)=>point(a+(b-a)*j/n))
      path(k,h,w,pts,color)
    }
    for(const s of [-1,1]){
      arc(.14,Math.PI-.14,36,t=>[x+rx*Math.cos(t),z+s*rz*Math.sin(t)],1.55,.061,0xbd6647)
      for(const dx of [-13,-6,6,13]){
        const v=z+s*(Math.abs(dx)>10?17:19)
        trees.push({x:x+dx,z:v,h:8+Math.abs(dx)%3,y:.03})
        k.shadow(x+dx,.058,v,8,8)
      }
    }
    for(const [r,h,color] of [[.91,.066,i?0x969c99:0xe0dfcf],[.72,.086,0x658146]]){
      oval(color,x,h,z,r*rx,r*rz)
    }
    for(const side of [-1,1])path(k,.105,2.5,[[x,z],[x+side*rx*.82,z]])
    if(i){
      oval(0xc86a49,x,.124,z,10.5,6.85)
      oval(0x7891a7,x,.144,z,9.8,6.2)
    }
    const white=0xf6f5df,r=5.85
    oval(0x2169ae,x,.166,z,r,r)
    arc(0,2*Math.PI,64,t=>[x+r*Math.cos(t),z+r*Math.sin(t)],.32,.187,white)
    const stripe=(a,b,bend)=>arc(-1,1,30,t=>{
      const d=bend*(1-t*t)
      return [x+r*(a*t-b*d),z+r*(b*t+a*d)]
    },.27,.19,white)
    stripe(.94,.341,0)
    stripe(-.341,.94,0)
    for(const s of [-1,1])arc(-1,1,22,t=>[x+s*r*(.3+.37*t*t),z+r*.74*t],.27,.19,white)
  }
  const paving=new T.Mesh(mergeGeometries(layers),new T.MeshLambertMaterial({vertexColors:true}))
  paving.name='教一教二 · 双环步道与篮球铺地'
  paving.receiveShadow=true
  k.group.add(paving)
}

export function innerPaths(k,trees,x,z,w,east){
  k.box(0x536f43,x,.052,z,w,.04,11.6)
  const route=(...points)=>path(k,.092,1.32,points.map(([a,b])=>[x+a*w,z+b]),0x999d99)
  if(east){
    route([-.5,-1.2],[.25,-1.2],[.44,-5.8])
    route([.25,-1.2],[.08,5.8])
    route([-.5,-1.2],[-.27,5.8])
    route([.07,-1.2],[.17,-3.6],[.34,-3.6])
  }else{
    route([-.5,1.4],[-.36,1.4],[-.27,-1],[-.15,1.4],[.4,1.4],[.5,-1])
    route([-.27,-1],[-.27,-5.8])
    route([-.15,1.4],[.02,5.8])
    route([.28,1.4],[.28,-5.8])
  }
  for(const [dx,dz] of [[-.07,-4],[.42,3.5]]){
    trees.push({x:x+w*dx,z:z+dz,h:7,y:.08})
    k.shadow(x+w*dx,.081,z+dz,5,5)
  }
}
