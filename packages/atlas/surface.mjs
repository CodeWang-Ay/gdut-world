// Filter procedural textures in screen space. The UV footprint must be
// measured before floor/fract, otherwise subpixel cells shimmer in flight.
export const textureCode=`
float grain(vec2 i){
  vec3 s=fract(i.xyx*vec3(.1031,.1030,.0973));s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);
}
float surfaceDetail(vec2 p){
  vec2 size=fwidth(p);
  return 1.-smoothstep(.25,.85,max(size.x,size.y));
}
float cellGrain(vec2 p){
  return mix(.5,grain(floor(p)),surfaceDetail(p));
}
float mottle(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  float sampleValue=mix(mix(grain(i),grain(i+vec2(1,0)),u.x),mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),u.x),u.y);
  return mix(.5,sampleValue,surfaceDetail(p));
}
float lawn(vec2 xz,float seed){
  // Keep broad changes in grass colour, but let the small patches average
  // out as the camera climbs. The mean brightness is the same at both scales.
  float contrast=mix(.08,.39,surfaceDetail(xz*5.));
  return .98+contrast*(mottle(xz*.42)-.5)+seed*.22+.075*(mottle(xz*6.)-.5);
}
float lineMask(vec2 uv,vec2 w){
  vec2 edge=abs(fract(uv+.5)-.5);
  vec2 aa=max(fwidth(uv),vec2(.0001));
  vec2 f=(1.-smoothstep(w,w+aa,edge))*min(vec2(1.),w*2./aa);
  f*=1.-smoothstep(vec2(.3),vec2(.85),aa);
  return max(f.x,f.y);
}
`
