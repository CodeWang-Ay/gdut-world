import * as T from 'three'
import {poolLevel} from './trackAccess.js'
import {paint,randomSource} from './materials.js'

const cream=0xece2ce,white=0xf8f6ed,frame=0x718286
const poolName='游泳池 · 泳道水面'
function poolWater(){
  const map=typeof document==='undefined'?null:paint(768,1024,(c,w,h)=>{
    const rnd=randomSource(859)
    const depth=c.createLinearGradient(0,0,0,h)
    depth.addColorStop(0,'#276b7c');depth.addColorStop(.2,'#37a0b9')
    depth.addColorStop(.63,'#3bb1cd');depth.addColorStop(1,'#217b9b')
    c.fillStyle=depth;c.fillRect(0,0,w,h)
    c.fillStyle='#175e762a'
    for(let x=0;x<w;x+=8)c.fillRect(x,0,1,h)
    for(let y=0;y<h;y+=8)c.fillRect(0,y,w,1)
    c.fillStyle='#163e56'
    for(let x=w/16;x<w;x+=w/8){
      c.fillRect(x-3,39,6,h-78)
      for(const y of [39,h-39])c.fillRect(x-17,y-3,34,6)
    }
    for(let j=1;j<5;j++)c.fillRect(0,h*j/5,w,3)
    for(let j=0;j<9800;j++){
      c.fillStyle=j%2?'#d4f9ff30':'#0f425c19'
      c.fillRect(w*rnd(),h*rnd(),2+rnd()*18,.45+rnd()*1.25)
    }
  })
  return new T.MeshPhongMaterial({map,shininess:42,specular:0x455e68})
}

// Both pools share a Phong material. Refract its painted tiles slightly
// before lighting so the lane ends, ropes and gallery shadows stay legible.
export function bindPoolRipples(scene,clock,wave,night){
  const pools=scene.getObjectsByProperty('name',poolName)
  if(!pools.length)return ()=>false
  const boxes=pools.map(mesh=>new T.Box3().setFromObject(mesh))
  const water=pools[0].material,fade={value:0}
  water.customProgramCacheKey=()=>'pool-ripples'
  water.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{poolTime:clock,poolWave:wave,poolNight:night,poolFade:fade})
    shader.vertexShader='varying vec2 poolXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      poolXZ=(modelMatrix*vec4(transformed,1.)).xz;
    `)
    shader.fragmentShader=`
      varying vec2 poolXZ;
      uniform sampler2D poolWave;
      uniform float poolTime,poolNight,poolFade;
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 poolSlope=vec2(0.);
      #ifdef USE_MAP
        vec2 poolUV=vMapUv;
        if(poolFade>0.){
          vec2 p=poolXZ*vec2(.082,.23)+poolTime*vec2(.016,-.069);
          float crest=texture2D(poolWave,p).r-.5;
          float crossWave=texture2D(poolWave,poolXZ.yx*vec2(.16,.31)+poolTime*vec2(.038,-.057)+crest*.18).r-.5;
          float ripple=texture2D(poolWave,p*2.6+crossWave*.21-poolTime*.053).r-.5;
          poolSlope=poolFade*vec2(crossWave+.34*ripple,crest+.6*ripple);
          vec2 edge=smoothstep(vec2(0.),vec2(.012),min(poolUV,1.-poolUV));
          poolUV+=edge*poolSlope*vec2(.004,-.003);
          float caustic=1.-smoothstep(.009,.066,abs(crest+.52*crossWave+.31*ripple));
          diffuseColor.rgb*=1.+poolFade*(.33*ripple+(.26-.18*poolNight)*(caustic-.18));
        }
        diffuseColor*=texture2D(map,poolUV);
      #endif
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=normalize(normal+mat3(viewMatrix)*vec3(poolSlope.x,0.,poolSlope.y)*.23);
    `)
  }
  return (eye,frustum,atlas)=>{
    let distance=Infinity
    for(const [i,box] of boxes.entries()){
      if(atlas||!pools[i].visible||!pools[i].parent.visible||eye.y<=box.max.y)continue
      if(!frustum||frustum.intersectsBox(box))distance=Math.min(distance,box.distanceToPoint(eye))
    }
    fade.value=1-T.MathUtils.smoothstep(distance,65,135)
    return fade.value>0
  }
}

export function buildPoolFront(k,rail,upper){
  const {box,out,cyl,line,solid}=k
  // Recess the high fascia behind the sunlit pool gallery. The paving
  // darkens where the gym and stand decks cover the same lower walkway.
  const post=(x,z)=>{
    k.column(white,x,5.07,z,.43,2.94,.43)
    box(cream,x,3.71,z,.55,.22,.55)
    k.shadow(x,poolLevel+.02,z,2.2,2.2)
    upper.solid(x,z,.55,.55,poolLevel)
  }
  box(0x696059,617.5,poolLevel+.006,557,89,.012,6)
  box(0x70695f,615,6.45,559.4,84,.18,1.2)
  out(white,615,6.84,560,84,.62,.22)
  for(let x=575;x<657;x+=5.5){
    post(x,559.56)
    box(frame,x,3.18,559,.17,.12,10)
    box(0xfff8e7,x,6.45,557,1.35,.085,.22)
  }
  box(0x696059,659.5,poolLevel+.006,584.5,5,.012,49)
  box(0x70695f,657.6,6.45,584.5,1.2,.18,49)
  out(white,657,6.84,584.5,.22,.62,49)
  for(let z=560.5;z<609;z+=5.5){
    post(657.44,z)
    box(0xfff8e7,659.6,6.45,z,.22,.085,1.35)
  }
  // The drive stays open below the gallery. Only the two changing-room
  // fronts at the pool edge are enclosed, with an open centre aisle.
  const water=poolWater()
  for(const x of [591,637.5]){
    const w=x===591?24:25
    out(cream,x,1.62,563.18,w+2,3.24,.45)
    solid(x,563.3,w+2,.72)
    for(let j=-5;j<=5;j++){
      const p=x+j*w/11,door=j===-3||j===3
      box(door?0x265157:0x34474b,p,door?1.41:2.59,563.43,w/11-.14,door?2.8:.54,.08)
      box(frame,p,door?1.41:2.59,563.5,.055,door?2.8:.54,.08)
      if(door)box(white,p+.13,1.16,563.57,.04,.42,.04)
      if(j%2===0)cyl(cream,p,1.62,563.48,.38,3.24,.38)
    }
    box(cream,x,.029,583,w+4,.058,39)
    const surface=new T.Mesh(new T.PlaneGeometry(w,34),water)
    surface.name=poolName
    surface.rotation.x=-Math.PI/2;surface.position.set(x,.069,583)
    surface.receiveShadow=true;k.group.add(surface)
    solid(x,583,w,34)
    for(const s of [-1,1]){
      box(white,x+s*(w/2+.12),.092,583,.24,.09,34)
      box(white,x,.092,583+17.12*s,w+.48,.09,.24)
      for(let i=0;i<8;i++){
        const p=x+(i-3.5)*w/8
        box(frame,p,.28,583+s*17.45,.43,.48,.42)
        box(white,p,.55,583+s*17.45,.65,.08,.65)
        box(0x306a86,p,.61,583+s*17.45,.61,.05,.57)
      }
    }
    // Training ropes on the west pool. The tiled lanes of the eastern
    // pool remain visible from the promenade without surface floats.
    if(x===591)for(let i=-3;i<=3;i++){
      for(const [z,d,col] of [[583,26,0xdef3f3],[568,4,0xd65542],[598,4,0xd65542]])
        box(col,x+i*w/8,.114,z,.076,.08,d)
    }
  }
  k.floor([[605,564],[623,564],[623,602.5],[605,602.5]],.06,'#dbd1be')
  for(const x of [606,622])for(const z of [575,591]){
    rail(x,z-6,x,z+6,.07)
    solid(x,z,.08,12)
  }
  for(const x of [578.5,604,624,650.7])for(const z of [568,583,598]){
    cyl(white,x,5.13,z,.148,10.26,.148)
    cyl(frame,x,.46,z,.27,.92,.27)
    for(const h of [9.12,10.13]){
      line(frame,[x-.86,h,z],[x+.86,h,z],.048)
      for(const j of [-1,0,1]){
        const s=z>583?-1:1
        box(frame,x+j*.62,h+.19,z+s*.14,.55,.4,.27,0,s*.52)
        box(white,x+j*.62,h+.13,z+s*.27,.46,.31,.04,0,s*.52)
      }
    }
    solid(x,z,.27,.27)
  }
}
