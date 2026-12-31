import * as T from 'three'
import {paint,randomSource} from './materials.js'

// Two shared, repeating elevations. Keep them independent of the atrium LOD:
// the real shelves behind the masonry are unloaded during flyovers.
export function readingRoomMaps(){
  const rng=randomSource(3429)
  function layer(draw){
    if(typeof document==='undefined')return null
    const map=paint(1536,224,(c,w,h)=>{
      c.translate(0,h)
      c.scale(64,-64) // 24 m along the facade, 3.5 m from sill to ceiling
      function rect(color,x,y,w,h){
        c.fillStyle=color
        c.fillRect(x,y,w,h)
      }
      function pool(x,y,r,color){
        const g=c.createRadialGradient(x,y,0,x,y,r)
        g.addColorStop(0,color);g.addColorStop(1,'#ffcc7700')
        rect(g,x-r,y-r,2*r,2*r)
      }
      draw(c,rect,pool)
    })
    map.wrapT=T.ClampToEdgeWrapping
    map.anisotropy=2
    return map
  }
  const stacks=layer((c,rect,pool)=>{
    const wall=c.createLinearGradient(0,0,0,3.5)
    for(const [p,col] of [[0,'#9a7657'],[.55,'#efcb9d'],[.87,'#fff3d8'],[1,'#dea977']])wall.addColorStop(p,col)
    rect(wall,0,0,24,3.5)
    const spines=['#8f5340','#426369','#d9b07d','#eed6ab','#4d4940','#a89065','#6c7d70']
    for(let i=0;i<8;i++){
      const x=i*3
      pool(x+1.5,2.65,1.5,'#fffad5eb')
      const rows=[6,6,2,2,4,6,3,2][i]
      rect('#684a35',x+.07,0,2.86,rows*.38+.08)
      for(let row=0;row<rows;row++){
        const y=row*.38
        for(let j=x+.12;j<x+2.8;){
          const w=.04+.075*rng()
          rect(spines[Math.floor(rng()*spines.length)],j,y+.05,w,.22+.105*rng())
          if(rng()>.7)rect('#fae4bd',j,y+.1,w,.04)
          j+=w+.012
        }
        rect('#bd8655',x+.07,y+.38,2.86,.041)
        rect('#492f2588',x+.07,y+.31,2.86,.07)
      }
      for(let j=1;j<3;j++)rect('#6b4936',x+j,0,.05,rows*.38+.08)
      const top=rows*.38+.05
      const strip=c.createLinearGradient(0,top-.31,0,top+.18)
      strip.addColorStop(0,'#ffbe6800');strip.addColorStop(.64,'#ffc87898');strip.addColorStop(1,'#ffc87800')
      rect(strip,x+.11,top-.31,2.78,.49)
      rect('#fff4cf',x+.11,top,2.78,.05)
      if(i%2===0){
        rect('#715542',x,0,.36,3.5)
        rect('#c49060',x+.1,0,.26,3.5)
        pool(x+.25,2.96,.84,'#ffdb8fba')
      }
    }
  })
  const desks=layer((c,rect,pool)=>{
    for(let i=0;i<6;i++){
      const x=i*4
      rect('#70442c',x+.32,.47,3.36,.12)
      rect('#eab777',x+.32,.59,3.36,.035)
      for(const dx of [.43,3.49])rect('#443737',x+dx,0,.08,.5)
      for(const dx of [.88,2.02,3.12]){
        const u=x+dx+.2*(rng()-.5)
        rect('#403633',u-.23,0,.46,.76)
        rect('#735342',u-.2,.38,.4,.34)
        // Shaded task lights along the tables, with a small pool on the wood.
        if(rng()>.27){
          rect('#493e32',u+.3,.6,.035,.54)
          rect('#624c33',u-.16,1.1,.5,.07)
          rect('#fffbd3',u-.16,1.05,.5,.06)
          pool(u+.07,.98,.42,'#ffdf94d9')
        }
      }
      if(i===1||i===4){
        for(let j=0;j<26;j++){
          const angle=(rng()-.5)*1.9,h=(i===1?.39:.64)*(.8+rng())
          c.save();c.translate(x,.27);c.rotate(angle)
          rect('#473f2c',0,0,.02,h)
          c.beginPath();c.ellipse(0,h,.074,.28,0,0,Math.PI*2)
          c.fillStyle=j%2?'#324239':'#66613a';c.fill();c.restore()
        }
        rect('#844731',x-.22,0,.44,.45)
      }
    }
  })
  return {bookStacks:{value:stacks},studyTables:{value:desks}}
}

// Project the viewing ray onto the furniture, back wall and ceiling in
// metres. Adjacent panes share the room, even across separate mesh instances.
export const readingRoomShader=`
  uniform sampler2D bookStacks,studyTables;
  vec3 readingRoom(vec3 p,vec3 eye,float level,float h){
    vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
    bool side=n.x>.6;
    float u=side?p.z:p.x;
    float facing=abs(side?eye.x:eye.z);
    vec2 slope=vec2(side?eye.z:eye.x,eye.y)/max(.38,facing);
    float bay=floor(u/5.7856);
    float tone=fract(sin(dot(vec2(bay,level),vec2(17.1,43.5)))*719.3);
    vec2 here=vec2(u+level*level*2.1+(side?2.6:0.),3.5*h);
    vec2 back=here+3.25*slope;
    // Full height shelves on the open-stack floor, lower ones in study areas.
    vec2 shelf=back/vec2(24.,3.5);
    if(level!=2.)shelf.y+=.14*(1.-shelf.y);
    vec3 room=texture2D(bookStacks,shelf).rgb;
    float floorLight=.27+.13*cos(back.x*2.1);
    room=mix(vec3(1.,.71,.42)*floorLight,room,smoothstep(-.08,.02,back.y));

    // Recessed light panels recede towards the back wall when seen from below.
    float depth=clamp((3.5-here.y)/max(.01,slope.y),0.,3.25);
    vec2 tile=vec2(here.x+depth*slope.x,depth)/vec2(2.4,1.55);
    vec2 d=abs(fract(tile)-.5);
    vec2 blur=clamp(fwidth(tile)*.55,vec2(.008),vec2(.48));
    vec2 bar=1.-smoothstep(vec2(.29,.087)-blur,vec2(.29,.087)+blur,d);
    float halo=exp(-dot(d*d,vec2(8.,22.)));
    float panels=.49+.42*halo-.07*smoothstep(.47,.51,max(d.x,d.y));
    vec3 ceiling=vec3(1.,.81,.62)*panels+vec3(1.04,.97,.8)*bar.x*bar.y;
    room=mix(room,ceiling,smoothstep(3.44,3.54,back.y));

    vec4 desk=texture2D(studyTables,(here+.82*slope)/vec2(24.,3.5));
    room=mix(room,desk.rgb,desk.a);
    vec3 warmth=mix(vec3(.95,1.,1.19),vec3(1.08,.95,.8),tone);
    float shade=(.71+.29*smoothstep(.0,.62,h))*(1.-.34*smoothstep(.9,1.,h));
    // The tinted upper panes admit less light than the entrance glazing.
    // Vary exposure by room, always keeping a lit interior behind the glass.
    vec3 transmission=level<.5?vec3(.82,.77,.68):level<1.5?vec3(.62,.55,.48):vec3(.43,.37,.32);
    float exposure=level<1.5?.88+.24*tone:.64+.54*tone;
    return room*warmth*transmission*shade*exposure*(.71+.29*facing);
  }
`

// The dark returns and soffits share the existing box batch. Shade their
// inner faces, keeping the coloured fascia and the open air between decks.
export function balconyLight(material,night,paintColor){
  material.onBeforeCompile=shader=>{
    shader.uniforms.libraryNight=night
    shader.uniforms.soffitPaint={value:new T.Color(paintColor)}
    const varyings='varying vec3 recessPos; varying float soffit;\n'
    shader.vertexShader=varyings+'uniform vec3 soffitPaint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      recessPos=(instanceMatrix*vec4(position,1.)).xyz;
      soffit=distance(soffitPaint,instanceColor)<.001 ? 1.-normal.y : 0.;
    `)
    shader.fragmentShader=varyings+'uniform float libraryNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(libraryNight>.5&&recessPos.y>9.){
        vec2 inset=vec2(40.5,30.)-abs(recessPos.xz);
        float depth=min(inset.x,inset.y);
        diffuseColor.rgb*=mix(vec3(.41,.42,.49),vec3(1.),smoothstep(6.,8.,depth));
        float bounce=.105*smoothstep(-.9,4.8,depth);
        diffuseColor.rgb+=vec3(1.,.62,.34)*bounce*soffit*.5;
        // Pools from small recessed lights follow the ceiling on each face.
        if(soffit>1.5){
          float along=inset.x<inset.y?recessPos.z:recessPos.x;
          vec2 lamp=vec2(mod(along+1.45,2.9)-1.45,depth-1.46);
          float r=length(lamp);
          diffuseColor.rgb+=vec3(1.,.66,.36)*(.2*exp(-4.*r*r)+1.16*(1.-smoothstep(.075,.16,r)));
        }
      }
    `)
  }
}
