import * as T from 'three'
import {branch,teaching,local} from './indoor-plan.mjs'
import {textureCode} from './environment.mjs'
export const isRoom=name=>/^(教内|馆内)·/.test(name)
// Contact shadows are projected separately on each storey. A single atlas
// avoids one shadow map and light per classroom, including on mobile.
function contactMap(camp){
 const paper=document.createElement('canvas')
 paper.width=paper.height=2048
 const c=paper.getContext('2d')
 c.fillStyle='#fff';c.fillRect(0,0,2048,2048)
 c.lineJoin='round';c.lineWidth=1.55;c.strokeStyle='#354442';c.fillStyle='#455251'
 for(let mesh of camp.children){
   if(!isRoom(mesh.name)||/地面|装饰/.test(mesh.name))continue
   const f=mesh.name.startsWith('馆')?branch:teaching
   const pos=mesh.geometry.attributes.position.array,ids=mesh.geometry.index.array
   const xy=new Float32Array(pos.length/3*2)
   for(let i=0;i<pos.length;i+=3){
     const [x,z]=local(f,pos[i],pos[i+2])
     xy[i/3*2]=x*8+256;xy[i/3*2+1]=(z+(f===branch?22:-8))*8+256
   }
   for(let k=0;k<ids.length;k+=3){
     const a=ids[k],b=ids[k+1],d=ids[k+2]
     const Y=Math.min(pos[3*a+1],pos[3*b+1],pos[3*d+1])-f.y
     const n=Math.round(Y/f.dy)
     if(n<0||n>(f===branch?8:6)||Y-n*f.dy>1.012||Y-n*f.dy<-.16)continue
     const j=n+(f===branch?7:0),ox=j%4*512,oz=Math.floor(j/4)*512
     c.beginPath();c.moveTo(xy[2*a]+ox,xy[2*a+1]+oz)
     c.lineTo(xy[2*b]+ox,xy[2*b+1]+oz);c.lineTo(xy[2*d]+ox,xy[2*d+1]+oz)
     c.closePath();c.fill();c.stroke()
   }
 }
 const mask=document.createElement('canvas');mask.width=mask.height=2048
 const g=mask.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,2048,2048)
 g.filter='blur(3.3px)';g.drawImage(paper,0,0)
 g.filter='blur(1px)';g.globalAlpha=.56;g.drawImage(paper,0,0)
 const map=new T.CanvasTexture(mask);map.flipY=false
 return map
}
export function daylight(camp){
 const map=contactMap(camp)
 function material(f){
   const lib=f===branch
   return new T.ShaderMaterial({
     side:T.DoubleSide,vertexColors:true,
     uniforms:{contact:{value:map},origin:{value:new T.Vector3(f.x,f.y,f.z)},axis:{value:new T.Vector2(Math.cos(f.a),Math.sin(f.a))}},
     defines:{LIBRARY:lib?1:0},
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
       varying vec3 P; varying vec3 ink;
       uniform sampler2D contact;
       float softBox(vec2 p,vec2 r,float feather){
         vec2 d=abs(p)-r;
         return 1.-smoothstep(-feather,feather,max(d.x,d.y));
       }
       void main(){
         vec3 n=normalize(cross(dFdx(P),dFdy(P)));
         vec2 q=P.xz;
         float stepH=LIBRARY==1?3.93:3.85;
         float layer=clamp(floor(P.y/stepH+.064),0.,LIBRARY==1?8.:6.);
         float height=P.y-layer*stepH;
         float sheet=layer+(LIBRARY==1?7.:0.);
         vec2 sheetPos=q+vec2(0.,LIBRARY==1?22.:-8.);
         vec2 uv=(vec2(mod(sheet,4.),floor(sheet/4.))+.5+sheetPos/64.)*.25;
         float soft=texture2D(contact,uv).r;
         float ao=mix(.11+.89*soft,1.,smoothstep(.0,1.72,abs(height)));
         float light=.684+.17*n.y+.096*n.x+.108*n.z;
         vec3 base=ink;
         vec2 surface=abs(n.y)>.6?q:vec2(dot(q,normalize(vec2(n.z,-n.x))),P.y);
         float g=grain(floor(surface*157.))-.5;
         float terrazzo=mottle(surface*7.);
         if(distance(ink,vec3(.597,.59,.515))<.019){
           base*=.968+.052*g-.47*lineMask(surface/.102,vec2(.019));
         }else if(abs(n.y)>.75&&distance(ink,vec3(.456,.468,.462))<.017){
           base*=.94+.14*terrazzo+.123*g-.19*lineMask(q/.8,vec2(.0025));
         }else if(ink.r>ink.g*1.41&&ink.g>ink.b*1.16&&ink.r<.65){
           base*=.932+.138*mottle(surface*vec2(4.,91.))+.034*g;
         }else if(ink.r>.6&&ink.g>.58)base*=.988+.024*g;
         light+=.107*smoothstep(2.37,3.82,height);
         light+=.071*(cos(q.x*1.73)+cos(q.y*1.84))*.5;
         if(LIBRARY==1){
           float centre=softBox(q+vec2(0.,21.),vec2(7.1,11.6),5.);
           float edge=softBox(q+vec2(0.,21.),vec2(7.9,11.9),2.6);
           float court=softBox(q+vec2(0.,21.),vec2(12.9,16.2),1.72);
           float sideShade=(1.-edge)*court;
           light*=mix(.86,.69,centre);
           light+=max(0.,n.y)*.099*centre-.256*sideShade;
           light+=.108*smoothstep(0.,27.,P.y)*centre;
           light+=.16*max(0.,-n.z)*edge;
           if(P.y>5.&&P.y<32.&&q.y> -33.9&&q.y< -7.5){
             float alcove=smoothstep(5.55,8.,abs(q.x))+smoothstep(9.4,13.25,abs(q.y+20.9));
             light*=.88-.42*min(1.,alcove);
             if(n.y<-.55)light+=.061;
           }
           if(P.y<7.5)light*=.62+.37*edge+.31*(1.-court);
           if(distance(ink,vec3(.039,.125,.137))<.009){
             float reflection=.3+.22*mottle(surface*vec2(.58,.31))+.31*smoothstep(.8,2.72,height);
             base*=reflection;
             base+=vec3(.045,.061,.067)*pow(max(0.,cos(surface.x*.531+P.y*.14)),14.);
           }
           if(P.y<2.9&&n.y>.7)light*=.76+.092*centre;
           light=max(.112,light);
           if(ink.r>.84&&ink.g>.86&&ink.b>.84)light=max(.72,light);
           if(ink.r>.76&&ink.g>.32&&ink.g<.57&&ink.b<.11)light=max(.82,light);
           vec2 spot=vec2(q.x,abs(q.y+20.43)-11.28);
           light+=.34*exp(-dot(spot,spot)*.56)*smoothstep(3.,3.62,height);
           // A pitched patch of sunlight on the atrium floor and the gallery opposite the glazing.
           vec2 w=q-vec2(1.26,-17.24)+vec2(.183,-.213)*P.y;
           float beam=softBox(w,vec2(4.03,3.04),.246);
           vec2 shadow=abs(fract((w+vec2(.42,.14))/1.81)-.5);
           float glazing=.63+.37*smoothstep(.015,.104,min(shadow.x,shadow.y));
           if(P.y<2.1)light+=beam*glazing*1.24;
           else if(q.y> -12.5&&q.y< -7.45){
             vec2 sun=vec2(q.x+P.y*.12+.23, q.y+10.67);
             light+=.63*softBox(sun,vec2(3.52,1.25),.38)*max(0.,-n.z+.5*n.x);
           }
         }else{
           if(abs(q.x)<7.1&&q.y<5.72)light-=.136;
           if(abs(q.x)>17.6&&q.y>8.3){
             float endShade=smoothstep(16.,21.,q.y);
             light*=.94-.19*endShade;
             light+=.119*abs(sin(1.36*q.x))+.061*cos(1.36*q.y);
           }
           light+=.22*softBox(q-vec2(0.,5.),vec2(15.,1.35),4.);
           light+=.18*smoothstep(24.,28.,abs(q.x));
           if(height<.65&&abs(q.x)>18.&&q.y>8.){
             vec2 window=abs(fract(vec2(q.x+.65*q.y,q.y)*vec2(.53,.46))-.5);
             light+=.35*smoothstep(.02,.14,min(window.x,window.y))*smoothstep(23.,26.,abs(q.x));
           }
         }
         vec3 col=base*light*ao;
         if(distance(ink,vec3(1.,.974,.856))<.019)col=vec3(1.,1.,.969);
         if(distance(ink,vec3(.503,.695,.730))<.015)col=mix(vec3(.59,.733,.733),vec3(.98,.993,.977),smoothstep(.57,2.7,height));
         gl_FragColor=vec4(col,1.);
         #include <colorspace_fragment>
       }`
   })
 }
 return {teach:material(teaching),library:material(branch)}
}
