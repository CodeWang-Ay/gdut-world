import * as T from 'three'
import {teaching,branch,local} from './indoor-plan.mjs'
import {textureCode} from './environment.mjs'
export const isRoom=name=>/^(教内|馆内)·/.test(name)

// Interior surfaces get diffuse skylight, with an extra patch of sun projected
// through the library light well. Materials retain their vertex colours in GLB.
// Contact shadows are projected separately on each storey. A single atlas
// avoids one shadow map and light per classroom, including on mobile.
function contactMap(camp){
 const paper=document.createElement('canvas')
 paper.width=paper.height=2000
 const c=paper.getContext('2d')
 c.fillStyle='#fff';c.fillRect(0,0,2000,2000)
 c.lineJoin='round';c.lineWidth=1.55;c.strokeStyle='#354442';c.fillStyle='#455251'
 for(let mesh of camp.children){
   if(!isRoom(mesh.name)||/地面|装饰/.test(mesh.name))continue
   const f=mesh.name.startsWith('馆')?branch:teaching
   const pos=mesh.geometry.attributes.position.array,ids=mesh.geometry.index.array
   const xy=new Float32Array(pos.length/3*2)
   for(let i=0;i<pos.length;i+=3){
     const [x,z]=local(f,pos[i],pos[i+2])
     xy[i/3*2]=x*6.25+200;xy[i/3*2+1]=z*6.25+200
   }
   for(let k=0;k<ids.length;k+=3){
     const a=ids[k],b=ids[k+1],d=ids[k+2]
     const Y=Math.min(pos[3*a+1],pos[3*b+1],pos[3*d+1])-f.base
     const n=Math.round(Y/f.dy)
     if(n<0||n>=f.floors||Y-n*f.dy>1.012||Y-n*f.dy<-.16)continue
     const j=n+(f===branch?13:0),ox=j%5*400,oz=Math.floor(j/5)*400
     c.beginPath();c.moveTo(xy[2*a]+ox,xy[2*a+1]+oz)
     c.lineTo(xy[2*b]+ox,xy[2*b+1]+oz);c.lineTo(xy[2*d]+ox,xy[2*d+1]+oz)
     c.closePath();c.fill();c.stroke()
   }
 }
 const mask=document.createElement('canvas');mask.width=mask.height=2000
 const g=mask.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,2000,2000)
 g.filter='blur(3.3px)';g.drawImage(paper,0,0)
 g.filter='blur(1px)';g.globalAlpha=.56;g.drawImage(paper,0,0)
 const map=new T.CanvasTexture(mask);map.flipY=false
 return map
}
export function daylight(camp){
  const contact=contactMap(camp)
  function material(f){
    return new T.ShaderMaterial({
      vertexColors:true,side:T.DoubleSide,
      uniforms:{contact:{value:contact},origin:{value:new T.Vector3(f.x,f.base,f.z)},axis:{value:new T.Vector2(Math.cos(f.a),Math.sin(f.a))}},
      defines:{LIBRARY:f===branch?1:0},
      vertexShader:`
        uniform vec3 origin;
        uniform vec2 axis;
        varying vec3 P; varying vec3 ink;
        void main(){
          vec3 p=position-origin;
          P=vec3(dot(p.xz,axis),p.y,dot(p.xz,vec2(-axis.y,axis.x)));
          ink=color;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:textureCode+`
        uniform sampler2D contact;
        varying vec3 P; varying vec3 ink;
        void main(){
          vec3 n=normalize(cross(dFdx(P),dFdy(P)));
          vec2 uv=abs(n.y)>.65?P.xz:vec2(dot(P.xz,normalize(vec2(n.z,-n.x))),P.y);
          vec3 col=ink;
          float k=mod(P.y+.045,3.8);
          float grainy=grain(floor(uv*116.))-.5;
          float layer=floor((P.y+.045)/3.8)+(LIBRARY==1?13.:0.);
          vec2 coord=(vec2(mod(layer,5.),floor(layer/5.))+.5+P.xz/64.)*.2;
          float ao=mix(.09+.91*texture2D(contact,coord).r,1.,smoothstep(.025,1.4,k));
          float lum=.53+.13*n.y+.13*n.z+.11*n.x;
          lum+=.09*sin(1.37*P.x)*sin(1.3*P.z)+.075*mottle(P.xz*.66);
          if(LIBRARY==1){
            vec2 q=abs(P.xz)-vec2(9.8,8.4);
            float sky=1.-smoothstep(-2.,3.,max(q.x,q.y));
            lum+=sky*(.12+.086*max(n.y,0.));
            if(P.y<5.){
              vec2 light=abs(P.xz+vec2(-2.7,1.8)+P.y*vec2(.32,-.12))-vec2(5.9,5.8);
              lum+=.39*(1.-smoothstep(-.5,.5,max(light.x,light.y)));
              if(P.y<.78&&n.y>.8){
                vec2 shade=abs(P.xz+vec2(-1.1,.4))-vec2(2.58,2.05);
                lum*=.38+.62*smoothstep(-.2,.39,max(shade.x,shade.y));
              }
            }
            if(ink.g>ink.r*1.48&&ink.b<ink.g*.84)col*=.7+.48*mottle(uv*24.)+.19*grainy;
            if(P.y>3.8&&ink.r>ink.g*1.9&&ink.g>.19&&ink.g<.38)
               col*=.93+.07*sin(32.*(uv.x+uv.y));
          }else{
            lum+=.21*smoothstep(3.,11.,P.z)+.11*smoothstep(13.,18.,abs(P.x));
          }
          if(abs(n.y)>.7 && k<.06)col*=.96+.13*grainy-.21*lineMask(uv/.69,vec2(.004));
          if(ink.r>ink.g*1.6&&ink.g>ink.b*1.5)col*=.92+.13*mottle(uv*vec2(3.,61.));
          if(ink.r>.95&&ink.g>.94)lum=max(lum,1.06);
          if(ink.b>.60&&ink.r<.5&&ink.g>.56)lum=max(lum,1.17);
          if(n.y<.1)lum*=.8+.2*smoothstep(.0,.57,k);
          gl_FragColor=vec4(col*lum*ao*(1.+.042*grainy),1.);
          #include <colorspace_fragment>
        }`
    })
  }
  return {teach:material(teaching),library:material(branch)}
}
