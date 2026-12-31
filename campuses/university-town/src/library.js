import {addSides} from "./sides.js"
import {buildRoof} from './roof.js'
import * as T from 'three'
import {boxKit,paint,grain,randomSource,stone} from './materials.js'
import {libraryInscription} from './libraryInscription.js'

// Local metres. The doorway is the origin in plan, the paving is at y=0.
// The centre of each stair is defined once for the mesh and the walk surface.
export const stairs=[{x:-24,w:10.8},{x:0,w:13.8},{x:24,w:10.8}]
export const front=24
export function heightAt(z) {
  // Two runs, with a level landing in the middle.
  return T.MathUtils.clamp((front-z)/6.25,0,1)*3+T.MathUtils.clamp((16.25-z)/6.25,0,1)*3
}
function glassSurface(noise) {
  const glass=new T.MeshLambertMaterial({color:0xffffff})
  glass.onBeforeCompile=shader=>{
    shader.uniforms.mist={value:noise}
    shader.vertexShader='varying vec3 pos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      pos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    `)
    shader.fragmentShader='uniform sampler2D mist; varying vec3 pos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 v = normalize(pos-cameraPosition);
      vec2 uv = vec2(abs(normalize(cross(dFdx(pos),dFdy(pos))).x)>.6?pos.z:pos.x,pos.y);
      vec2 grid=(uv-vec2(0.,15.6))/vec2(90./56.,.8);
      vec2 id=floor(grid);
      vec2 f=fract(grid);
      float r=fract(sin(dot(id,vec2(4.881,78.233)))*13758.5453);
      float k=texture2D(mist,v.xy*.33+id*.00025).r;
      float sky=smoothstep(.40,.62,k)*smoothstep(.0,.24,v.y);
      float horizon=smoothstep(.01,.152+texture2D(mist,vec2(v.x*.7,.4)).r*.12,v.y);
      float variation=texture2D(mist,uv*.013).r;
      vec3 tint=mix(vec3(.018,.038,.059),vec3(.05,.138,.247),horizon);
      tint+=sky*vec3(.16,.185,.19)+.048*(variation-.45);
      tint*=.83+.34*r;
      tint*=r>.978?.67:1.;
      vec2 scale=max(fwidth(grid),vec2(.00001));
      vec2 edges=smoothstep(vec2(.012,.022)-scale*.48,vec2(.012,.022)+scale*.48,min(f,1.-f));
      tint*=mix(.18,1.0,edges.x*edges.y);
      tint+=.031*(1.-smoothstep(.028,.046,f.y))*edges.x*edges.y;
      diffuseColor.rgb=tint;
    `)
  }
  return glass
}

// Continue the outer column grid under the elevated reading rooms. The
// campus model has the same eight by four bays at its smaller scale.
const columnX=[-34.7,-25.1,-15.5,-6.7,6.7,15.5,25.1,34.7]
const columnZ=[-52,-36.7,-21.4,-6.1]
function openStorey(b,pillar,light){
  const paving=paint(1024,960,(c,w,h)=>{
    const rand=randomSource(412)
    c.fillStyle='#c5c1b9';c.fillRect(0,0,w,h)
    c.scale(w/72,h/64.36);c.translate(36,64.36)
    for(let i=0;i<48;i++)for(let j=0;j<43;j++){
      c.fillStyle='rgba(80,72,64,'+(.07+.08*rand())+')'
      c.fillRect(i*1.5-36,-1.5*(j+1),1.48,1.48)
    }
    for(const x of columnX)for(const z of columnZ){
      const shadow=c.createRadialGradient(x,z,.5,x,z,2.55)
      shadow.addColorStop(0,'#21201d65');shadow.addColorStop(1,'#21201d00')
      c.fillStyle=shadow;c.fillRect(x-2.55,z-2.55,5.1,5.1)
    }
    grain(c,w,h,rand,13)
  })
  b(new T.MeshLambertMaterial({map:paving}),0,-.08,-32.18,72,.16,64.36)
  b('#c8c3b9',0,-.08,12.5,130,.16,25)
  for(let j=0;j<15;j++)b('#a6a6a2',0,.004,(j+.5)*1.65,130,.008,.51)
  for(const z of columnZ){
    b('#bcb7ac',0,4.99,z,88.6,.5,.84)
    for(const x of columnX){
      b(pillar,x,2.64,z,1.2,5.28,1.2)
      b('#777977',x,.15,z,1.25,.3,1.25)
      b('#d4cfc4',x,4.7,z,1.7,.27,1.7)
    }
    for(const x of [-30,-20,-11,0,11,20,30])b(light,x,4.71,z,2.38,.06,.19)
  }
  for(const x of columnX)b('#c5c0b6',x,5,-29,1,.45,74)
}

export function library(group,noise) {
  const {box:b,line,done}=boxKit(group)
  const glass=glassSurface(noise), beam='#c0bbad',slate='#263747',metal='#cbd3d3', dark='#172532'
  const pillar=new T.MeshLambertMaterial({map:stone('#c0bab1',2,.09)})
  const step=new T.MeshLambertMaterial({map:stone('#b2ada4',3,.14)})
  const strip=new T.MeshBasicMaterial({color:'#fff2c0'})
  const colls=[], bay=90/56
  function screen(left,right,y1,y2,z=7.55) {
    b(glass,-45+(left+right)*bay/2,(y1+y2)/2,z,(right-left)*bay,y2-y1,.38)
  }
  // The curtain wall is divided at actual recesses. Balconies project into the plaza.
  screen(0,6,15.6,27.6);screen(6,7,15.6,38)
  screen(7,12,15.6,16.4);screen(7,12,20.4,38)
  screen(12,13,15.6,38);screen(13,18,15.6,26);screen(13,18,30.8,38)
  screen(18,24,15.6,38);screen(24,32,30.8,38)
  screen(32,37,15.6,38);screen(37,42,15.6,16.4);screen(37,42,20.4,26);screen(37,42,30.8,38)
  screen(42,50,15.6,38); screen(50,56,15.6,31.6);screen(39,50,10,15.6);screen(50,56,10,15.6)
  b(glass,0,25.8,2.3,76,24.4,.45)
  b(glass,0,12.3,.5,74,4.6,.35)
  for(const s of [-1,1]) b(glass,s*20.6,8,.5,32.9,4,.35)
  openStorey(b,pillar,strip)
  for(const side of [-1,1]) {
    b(glass,side*44.82,26.8,-28.4,.36,22.4,71.62)
    b(glass,side*37.82,10.8,-32,.62,9.6,64)
    b(beam,side*41.3,15.48,-28.4,7.6,.24,71.62)
  }
  b(glass,0,26.8,-64.18,90,22.4,.36)
  b(beam,0,15.35,3.75,90,.5,7.5)
  b(beam,0,37.76,3.7,90,.48,7.5)
  for(const s of [-1,1]) b(beam,41.25*s,37.76,-32,7.5,.48,64)
  for(const x of [-44.3,...columnX,44.3]) {
    const high=Math.abs(x)>43?37.6:15.6
    b(pillar,x,high/2,6.87,1.34,high,1.34)
    for(let y=1.48;y<high;y+=1.52) b('#928f86',x,y,6.87,1.355,.025,1.355)
    colls.push([x-.72,x+.72,6.15,7.6])
  }
  for(let z=-3;z>-65;z-=10) for(const s of [-1,1]) b(pillar,44.3*s,7.7,z,1.3,15.4,1.3)
  for(const [a,c,y1,y2] of [[7,12,16.4,20.4],[13,18,26,30.8],[24,32,15.6,30.8],[37,42,16.4,20.4],[37,42,26,30.8]]) {
    for(const i of [a,c]) b(slate,-45+i*bay,(y1+y2)/2,5,.12,y2-y1,5.15)
    b(slate,-45+(a+c)*bay/2,y2-.05,5,(c-a)*bay,.1,5.15)
  }
  function rail(x,y,z,w,h=1.1,clr=metal,rows=4) {
    for(let i=0;i<rows;i++) b(clr,x,y+h*(1-i/(rows+.3)),z,w,i===0?.082:.045,.06)
    const n=Math.ceil(w/1.65)
    for(let i=0;i<=n;i++) b(clr,x-w/2+i*w/n,y+h/2,z,.06,h,.065)
  }
  function balcony(x,y,color,w=10,z=9.05,rs=slate) {
    b(dark,x,y-1.01,(2.6+z)/2,w-.7,.42,z-2.6)
    b(color,x,y-.43,(2.6+z)/2,w,.86,z-2.6)
    b(color,x,y-.43,z,w,.95,.3)
    b('#cccac4',x,y+.05,z,w+.02,.09,.31)
    rail(x,y+.08,z,w,1.08,rs)
    for (let i=0;i<4;i++) for (const s of [-1,1]) b(rs,x+s*w*.5,y+.32+i*.28,(z+3.05)/2,.065,.05,z-3.05)
  }
  const peach='#f09c5e',leaf='#5aa062',sky='#6daed8'
  balcony(-29.75,17.02,peach);balcony(-20.08,26.94,sky);balcony(18.48,26.94,peach)
  balcony(18.48,17.02,leaf);balcony(29,11.9,peach)
  balcony(0,26,leaf,11,6.9);balcony(0,21.05,peach,11,6.9,metal)
  balcony(0,16.55,'#e8e6de',14.3,9.32,metal)
  balcony(-40.25,27.7,leaf,9.5,7.88,metal);balcony(-39.2,31.6,peach,7.2,4.7,metal)
  balcony(40.2,31.65,sky,9.5,7.88,metal)
  libraryInscription(group,14.3,16.55-.905,9.32+.15)
  buildRoof(group)
  addSides(group,glass)
  // Entrance terrace with open portals, glass sidelights and a lit soffit.
  b(step,0,5.55,5,90.84,.90,10)
  const door=new T.MeshLambertMaterial({color:'#1d303d'})
  for(const side of [-1,1]) {
    b(slate,side*4.18,8.13,.84,.33,4.26,1.65)
    b(door,side*9.05,8.15,.9,9.4,4.3,.18)
    for(let i=0;i<6;i++) b('#6b7b82',side*(4.5+i*1.68),8.12,1.08,.078,4.2,.09)
    rail(12.75*side,6,9.88,11.6,1.18)
    rail(37.35*side,6,9.88,15.9,1.18)
    for(const h of [.34,.72,1.18])b(metal,45.31*side,6+h,5,.06,.06,9.9)
    for(let j=0;j<6;j++)b(metal,45.31*side,6.59,j*1.65,.06,1.18,.06)
  }
  b(dark,0,10.52,1.78,27.8,.68,3.6)
  b('#a2a8a5',0,10.24,3.55,27.9,.07,.16)
  for(let x=-11;x<=11;x+=2) b(strip,x,10.16,2.84,1.6,.035,.12)
  for(const x of [-3.83,3.83]) b('#9ca5a5',x,8.11,.64,.115,4.22,1.38)
  for(const {x,w} of stairs) {
    for(let run=0;run<2;run++) for(let i=0;i<18;i++){
      const dz=6.25/18, z=24-run*7.75-(i+.5)*dz,y=run*3+(i+1)/6
      const thickness=Math.min(y,.78)
      b(step,x,y-thickness/2,z,w,thickness,dz+.001)
      b('#dad3c3',x,y-.016,z+dz/2,w,.032,.034)
    }
    b(step,x,2.63,17,w,.74,1.5)
    for(const s of [-1,1])b(pillar,x+s*(w/2-.55),1.13,17,.52,2.26,.56)
    const offsets=x===0?[-w/2,-w/6,w/6,w/2]:[-w/2,0,w/2]
    for(const off of offsets) {
      const side=Math.abs(off)===w/2
      const rx=x+off
      colls.push([rx-.058,rx+.058,10,24])
      for(let i=0;i<3;i++) {
        const a=[24,17.75,16.25][i],e=[17.75,16.25,10][i]
        for(let k=0;k<(side?4:1);k++) {
          const h=1.05-k*.235
          line(metal,[rx,heightAt(a)+h,a],[rx,heightAt(e)+h,e],k===0?.058:.035)
        }
        for(let j=0;j<(i===1?2:6);j++) {
          const z=T.MathUtils.lerp(a,e,j/(i===1?1:5))
          line(metal,[rx,heightAt(z),z],[rx,heightAt(z)+1.05,z],.04)
        }
      }
    }
  }
  done()
  return colls
}
