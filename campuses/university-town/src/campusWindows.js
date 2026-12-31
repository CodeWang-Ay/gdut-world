import * as T from 'three'

// Coordinates are in rooms, not individual sheets of glass. Use a single
// row ID across a quad, even on sloped facades and multi-storey UV strips.
const strips={tech:2,engineering:4,faculty:4,culture:3}
function stripRows(geometry,layout){
  const p=geometry.attributes.position,rows=new Float32Array(p.count)
  for(let i=0;i<p.count;i+=4){
    // The theatre wraps around the whole building with continuous U.
    const row=layout==='culture'?Math.round(p.getY(i)):i/4*17
    rows.fill(row,i,i+4)
  }
  geometry.setAttribute('roomRow',new T.BufferAttribute(rows,1))
}

// vRoom.xy = horizontal room number and vertical tile coordinate.
// vRoom.z identifies a wall/storey. A negative row excludes solid surfaces.
function coordinates(layout){
  if(layout in strips)return ['attribute float roomRow;',`
    vRoom=vec3(uv.x*${strips[layout]}.,uv.y,roomRow);`]
  if(layout==='shop')return ['attribute vec3 roomRange;',`
    vRoom=vec3(roomRange.y+uv.x*roomRange.z,uv.y,abs(normal.y)>.5?-1.:roomRange.x);`]
  if(['facade','annex','display'].includes(layout))return [
    'attribute float roomBay,roomRow;',
    `vRoom=vec3(roomBay,uv.y,roomRow);`]
  const span={
    westDorm:'2.',westBalcony:'2.',class:'16.',dorm:'16.',glass:'16.',
    dining:'max(1.,floor(width/2.1+.5))*.5',extension:'max(1.,floor(width/2.9+.5))',
    canteen:'1.',west14:'1.'
  }[layout]
  if(!span)throw new Error('Unknown campus glazing '+layout)
  // Opposite windings on the two dining hall perimeters. Leave the view
  // from indoors, short entrance transoms and the door glass untouched.
  const dining=layout==='dining'||layout==='canteen'
  const minHeight={dining:3,canteen:4}[layout]??.5
  return ['',`
    vec3 center=instanceMatrix[3].xyz;
    float width=length(instanceMatrix[0].xyz);
    float depth=length(instanceMatrix[2].xyz);
    if(abs(normal.x)>.5)width=depth;
    float row=mod(dot(round(center*10.),vec3(71.,151.,47.))+normal.x*13.+normal.z*31.,8191.);
    if(abs(normal.y)>.5||width<.25||length(instanceMatrix[1].xyz)<${minHeight.toFixed(1)})row=-1.;
    ${dining?`
      vec3 eye=cameraPosition-(modelMatrix*instanceMatrix[3]).xyz;
      float side=dot(eye,mat3(modelMatrix)*instanceMatrix[2].xyz);
      if(side${layout==='canteen'?'<':'>'}0.)row=-1.;
    `:''}
    vRoom=vec3(uv.x*(${span}),uv.y,row);`]
}

// Match each painted atlas in its own pixel coordinates. The mask is
// independent of the night's tint, so pale frames and AC units stay dark.
function glazing(layout){
  switch(layout){
    case 'engineering':return `
      vec2 p=vec2(x,1.-y)*256.;
      float t=mod(p.x-13.,39.);
      if(p.x<13.||p.x>243.||t>35.||p.y<26.||p.y>172.||(p.y>72.&&p.y<76.))return base;
      y=(172.-p.y)/146.;`
    case 'faculty':return `
      vec2 p=vec2(x,1.-y)*vec2(256.,192.);
      if(p.x<27.||p.x>177.||mod(p.x-27.,51.)>48.||p.y<31.||p.y>141.||(p.y>57.&&p.y<60.))return base;
      y=(141.-p.y)/110.;`
    case 'west14':return `
      vec2 p=vec2(x,1.-y)*vec2(96.,224.);
      if(p.x<7.||p.x>89.||p.y>218.||(p.y>43.&&p.y<53.)||
         (p.y<45.&&abs(p.x-36.)<2.))return base;`
    case 'westDorm':case 'westBalcony':{
      const balcony=layout==='westBalcony'
      return `
        vec2 p=vec2(x*256.,(1.-y)*192.-${balcony?18:35}.);
        float h=${balcony?145:105}.;
        if(p.x<10.||p.x>171.||p.y<0.||p.y>h||(p.y>25.&&p.y<28.)||
           (p.x>62.&&p.x<66.)||(p.x>116.&&p.x<120.))return base;
        y=1.-p.y/h;`
    }
    case 'dorm':case 'class':case 'glass':return `
      ${layout==='dorm'?`if(x<.16||(x>.625&&x<.845&&y<.44)||y<.355)return base;`:''}
      ${layout==='glass'?'':`x=(128.*x-9.)/110.;y=(128.*y-26.)/84.;`}
      if(x<0.||x>1.||y<.03||y>.97||fract(x*4.)<.09||abs(y-.685)<.017)return base;`
    case 'facade':return `
      if(abs(fract(tex.x*24.)-.5)>.456||abs(y-.715)<.017)return base;`
    case 'tech':return `
      float t=fract(x*4.);
      if(t<.06||t>.974||abs(y-.825)<.016)return base;`
    case 'display':return 'y=(tex.y*2048.-9.)/546.;'
    default:return ''
  }
}

// Two occupied rooms in each run of three. Choose which stays dark per
// group and per floor. The pattern is independent of time and the camera.
const interior=layout=>`
  float windowHash(vec2 cell){
    vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  vec3 roomLight(vec3 base,vec2 tex){
    float bay=floor(vRoom.x),row=floor(vRoom.z+.5)+floor(vRoom.y);
    float dark=floor(3.*windowHash(vec2(floor(bay/3.)+1.,row+17.)));
    if(mod(bay,3.)==dark)return base;
    float x=fract(vRoom.x),y=fract(vRoom.y);
    ${glazing(layout)}
    if(y<.026||y>.975)return base;

    // Indirect light on a back wall, shaded sill and a slim ceiling strip.
    vec2 room=vec2(bay+13.,row+29.);
    float warmth=windowHash(room),level=windowHash(room+43.);
    vec3 color=mix(vec3(1.,.59,.27),vec3(1.,.85,.64),warmth);
    float shade=.43+.57*smoothstep(.02,.7,y)-.39*smoothstep(.79,.98,y);
    shade*=.74+.26*smoothstep(.0,.17,min(x,1.-x));
    float blind=windowHash(room+floor(x*5.));
    shade*=.83+.17*blind;
    // Desks, chair backs and a few taller cabinets break up the sill line.
    float furniture=fract(x*5.);
    float top=.11+.1*blind+.14*step(.79,blind);
    shade*=1.-.47*step(y,top)*step(.06,furniture);
    shade*=1.-.29*step(abs(furniture-.46),.18)*step(y,top+.084);
    float strip=(1.-smoothstep(.013,.038,abs(y-.77-.09*level)))*step(.2,fract(x*2.+.1));
    vec3 glow=color*(.35+.32*level)*shade+vec3(.58,.52,.43)*strip;
    return base*.48+glow;
  }
`

export function lightWindows(geometry,material,night){
  const layout=material.userData.campusWindows
  if(layout in strips)stripRows(geometry,layout)
  const [attributes,vertex]=coordinates(layout)
  const transparent=layout==='dining'||layout==='canteen'
  const previous=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'-window-'+layout
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.uniforms.windowNight=night
    const varying='varying vec3 vRoom; varying vec2 windowUv;\n'
    shader.vertexShader=varying+attributes+'\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwindowUv=uv;\n'+vertex)
    shader.fragmentShader=varying+'uniform float windowNight;\n'+interior(layout)+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(windowNight>.5&&vRoom.z>=0.){
          ${transparent?`
            diffuseColor.a=.63;
            outgoingLight*=vec3(.16,.21,.27);
          `:''}
          outgoingLight=roomLight(outgoingLight,windowUv);
        }
        #include <opaque_fragment>`)
  }
}
