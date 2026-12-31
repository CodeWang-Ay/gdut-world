import {Color,Vector2,Vector3} from 'three'

// Centres of the lit lenses in the vehicle meshes (metres from the root).
// The road projection is a little less saturated than the visible LEDs.
const lamps={
  a5:  {x:.65, y:.60, z:-2.30,color:0xe5f4ff},
  m4:  {x:.60, y:.58, z:-2.32,color:0xeaf2ff},
  su7: {x:.75, y:.62, z:-2.28,color:0xdcefff},
  ae86:{x:.493,y:.786,z:-1.98,color:0xffe8b7},
  mx5: {x:.49, y:.728,z:-1.73,color:0xffd18a},
  e300:{x:.633,y:.653,z:-2.38,color:0xeefaff},
  fsae:{x:.463,y:.096,z:-1.88,color:0xe7f6ff}
}
const nose={...lamps.fsae,x:.054,y:.395,z:-1.93}

// One live frame is shared by all road materials, including mirror passes.
export function headlightBeam(){
  const origin=new Vector3(),direction=new Vector3(),right=new Vector3()
  const lens=new Vector2(),color=new Color(),high={value:0}
  let current
  function update(root,car,wing,bright){
    high.value=root&&bright?1:0
    if(!root){
      direction.set(0,0,0)
      return
    }
    const lamp=car==='fsae'&&wing==='off'?nose:lamps[car]
    const y=lamp.y+(car==='fsae'&&wing==='raised'?.06:0)
    lens.set(lamp.x,y)
    if(current!==lamp){
      color.setHex(lamp.color)
      current=lamp
    }
    origin.set(0,y,lamp.z).applyQuaternion(root.quaternion).add(root.position)
    direction.set(0,0,-1).applyQuaternion(root.quaternion)
    right.set(1,0,0).applyQuaternion(root.quaternion)
  }
  return {origin,direction,right,lens,color,high,update}
}

// Both campus renderers bind the same live lens positions and light switch.
export function headlightUniforms(beam=headlightBeam()){
  return {
    beamOrigin:{value:beam.origin},beamDirection:{value:beam.direction},
    beamRight:{value:beam.right},beamLens:{value:beam.lens},
    beamColor:{value:beam.color},beamHigh:beam.high
  }
}

export const headlightDeclarations=`
  uniform vec3 beamOrigin,beamDirection,beamRight,beamColor;
  uniform vec2 beamLens;
  uniform float beamHigh;
`

// Evaluate the two overlapping footprints in the pitched and banked car
// frame. The low beam has a lower cutoff on the oncoming side of the road.
export const projectHeadlights=`
  if(dot(beamDirection,beamDirection)>.5){
    vec3 delta=campusPos-beamOrigin;
    float ahead=dot(delta,beamDirection);
    if(ahead>0. && ahead<mix(56.,105.,beamHigh)){
      float side=dot(delta,beamRight);
      float level=dot(delta,cross(beamRight,beamDirection))+beamLens.y;
      float edge=1.85+.275*ahead;
      if(abs(side)<edge && level>-2. && level<3.){
        float shoulder=smoothstep(-1.2,2.6,side);
        float begin=smoothstep(.15,1.8+1.6*beamLens.y,ahead);
        float lateral=abs(side)/edge;
        float spill=1.-smoothstep(.08,1.,lateral);
        vec2 lamps=vec2(-1.,1.)*beamLens.x;
        vec2 offset=side-lamps*(1.+min(.072*ahead,1.35));
        vec2 r=offset/(.51+.112*ahead);
        vec2 spots=exp2(-1.85*r*r);
        float pair=max(spots.x,spots.y)+.28*min(spots.x,spots.y);
        float cutoff=beamLens.y+.18*shoulder-.009*ahead;
        float low=(.82*pair+.29*spill)*begin;
        low*=(1.-.34*smoothstep(9.,25.,ahead))*(1.-smoothstep(16.,42.+14.*shoulder,ahead));
        low*=1.-smoothstep(max(.14,cutoff-.17),max(.44,cutoff+.23),level);

        // High beams add a longer, narrower centre without doubling the
        // foreground exposure. Retain the near pools when changing modes.
        float farLight=0.;
        if(beamHigh>.5){
          float axis=side/(1.16+.081*ahead);
          farLight=(1.32*exp2(-1.7*axis*axis)+.23*spill)*smoothstep(3.,24.,ahead);
          farLight*=(1.-smoothstep(42.,105.,ahead))*(1.-smoothstep(1.18,2.9,level));
        }
        float energy=(low+farLight)*smoothstep(-2.,-.32,level)*(1.-smoothstep(.66,1.,lateral));
        float road=dot(outgoingLight,vec3(.299,.587,.114));
        float response=.04+1.52*sqrt(max(0.,road))+.64*road;
        float grain=texture2D(campusNoise,campusPos.xz*.83).r;
        response*=.89+.22*grain;
        // Wet paint and asphalt catch broken, lengthwise reflections.
        // Sample in world space to keep the surface grain fixed when turning.
        if(campusCover>.5 && campusCover<1.5 && abs(level)<.22){
          float gloss=texture2D(campusNoise,campusPos.xz*.13).r;
          vec2 streak=(side-lamps)/(.21+.038*ahead);
          float glint=exp2(-2.*min(streak.x*streak.x,streak.y*streak.y));
          response*=.8+glint*(.65+1.65*grain)*smoothstep(.25,.74,gloss)+.34*grain;
        }
        float exposure=energy*response*mix(.09,1.,campusNight);
        outgoingLight+=beamColor*max(vec3(0.),1.-outgoingLight)*(1.-exp2(-1.8*exposure));
      }
    }
  }`
