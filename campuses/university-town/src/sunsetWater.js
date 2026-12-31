import * as T from 'three'

// Share the sky's light sources across the reflected lake and the smaller
// ponds. Bursts can fade between refreshes of the lake's reflection texture.
export function sunsetWaterUniforms(scene){
  const sky=scene.getObjectByName('天空 · 日月星辰')?.material.uniforms
  return {
    sunset:sky?.sunset??{value:0},sunsetDir:sky?.sunsetDir??{value:new T.Vector3()},
    fireworkColor:sky?.fireworkColor??{value:new T.Color(0)},
    fireworkPosition:sky?.fireworkPosition??{value:new T.Vector3()}
  }
}

export const sunsetWater=`
  uniform float sunset;
  uniform vec3 sunsetDir,fireworkColor,fireworkPosition;
  vec3 eveningWater(vec3 water,vec3 eye,vec2 ripple){
    vec3 ray=reflect(-normalize(eye),normalize(vec3(ripple.x*.12,1.,ripple.y*.23)));
    vec3 delta=ray-sunsetDir;
    float grazing=1.-smoothstep(.03,.54,abs(ray.y));
    float warmth=exp(-2.6*dot(delta,delta));
    vec3 tint=mix(vec3(.155,.088,.23),vec3(1.,.298,.112),warmth);
    water=mix(water*vec3(1.,.74,.86),tint*(1.-.81*night),.13+.24*grazing);
    // A broken band of light follows the wave normals, narrower across
    // the water than along the line of sight to the setting sun.
    float streak=exp(-154.*dot(delta.xz,delta.xz)-17.*delta.y*delta.y);
    return water+vec3(1.45,.694,.193)*streak*(1.-night);
  }
  vec3 skyWater(vec3 water,vec3 eye,vec2 ripple,float glint){
    if(sunset>.5)water=eveningWater(water,eye,ripple);
    if(night<=0.||dot(fireworkColor,fireworkColor)==0.)return water;

    // A high shell's flat mirror image often falls short of the shore.
    // Steep facets can still catch it along a narrow path toward the viewer.
    vec3 light=fireworkPosition-cameraPosition+eye;
    vec3 halfway=normalize(normalize(eye)+normalize(light));
    vec2 along=eye.xz/max(.1,length(eye.xz));
    vec2 tilt=halfway.xz-.55*ripple.y*along;
    float across=dot(halfway.xz,vec2(-along.y,along.x))-.2*ripple.x;
    float streak=exp(-22.*dot(tilt,tilt)-130.*across*across);
    float glow=.015*exp(-3.*dot(halfway.xz,halfway.xz)-6.*across*across);
    float falloff=90000./max(72000.,dot(light,light));
    return water+fireworkColor*night*falloff*(glow+streak*(.23+.72*glint));
  }
`
