import {parts} from './vehicleParts.js'
import {finishTrim,finishUpholstery} from './cabinTrim.js'
export {spline,bead,pad,finishTrim} from './cabinTrim.js'

export const orange=0xd76527,black=0x101013,coal=0x202024,leather=0x353539
export const silver=0xb6b5b7,steel=0x65656b
export function trimKit(cab,studio){
  const soft=parts(cab,'M4 · 仪表台与橙黑软包',.035)
  const cushions=studio?parts(cab,'M4 · 前排坐垫',.035):null
  const metal=parts(cab,'M4 · 拉丝铝饰件',.52)
  const weave=parts(cab,'M4 · 碳纤维仪表台饰板',.22)
  const gloss=parts(cab,'M4 · 钢琴黑饰框',.28)
  function complete(){
    finishUpholstery(soft,cushions,.81,.31,`
      vec3 p = localTrim;
      vec3 cell = floor(p*1350.);
      float grain = fract(52.982 * fract(dot(cell,vec3(.06711,.00584,.09552))));
      float low = 1. - smoothstep(.28,.92,p.y);
      float foot = 1. - smoothstep(-.74,-.36,p.z);
      float shade = .78 - .49*low*foot - .22*low;
      if(p.z > -.466 && p.y < .605 && p.y > .37 && abs(p.x)<.62) {
        float dx = abs(abs(p.x)-.38);
        shade = (.47 - .19*smoothstep(.16,.246,dx)) * smoothstep(.345,.529,p.y);
        shade *= .54+.46*smoothstep(0.,.016,abs(p.z+.314)+max(dx-.139,0.));
        if (dx < .138 && p.z > -.311 && p.y<=.514) {
          float hole = length(fract(vec2(p.x*209.+floor(p.z*230.)*.5,p.z*230.))-.5);
          shade *= .44+.56*smoothstep(.08,.27,hole);
        }
      }
      float door=smoothstep(.625,.7,abs(p.x));
      shade *= 1.-door*.30*(1.-smoothstep(.74,.91,p.y));
      float screen = smoothstep(-.63,-.54,p.x)*(1.-smoothstep(.242,.35,p.x));
      shade *= 1.-.54*screen*smoothstep(.772,.94,p.y)*smoothstep(-1.06,-.74,p.z);
      float contact = 1.-smoothstep(0.,.08,abs(p.x+.026)-.115);
      shade *= 1.-.51*contact*(1.-smoothstep(.51,.70,p.y));
      shade *= .71+.29*smoothstep(.19,.28,p.y);
      outgoingLight *= shade * (.92+.16*grain);
    `)
    finishTrim(metal,.31,.49,`
      float reflection = dot(normal,normalize(vViewPosition));
      outgoingLight *= .59+.27*abs(reflection);
    `)
    finishTrim(gloss,.19,.23,`
      outgoingLight *= .6;
    `)
    finishTrim(weave,.34,.32,`
      vec2 uv=vec2(localTrim.x, localTrim.y-.55*localTrim.z)*365.;
      vec2 st=fract(uv);
      vec2 cell=floor(uv);
      float stripe=mod(cell.x-cell.y,4.)<2.?st.x:st.y;
      float fibre=.5+.5*cos(6.283185*stripe);
      float pattern=.38+.32*fibre+.11*step(2.,mod(cell.x-cell.y,4.));
      float fade=smoothstep(.65,1.45,length(fwidth(uv)));
      outgoingLight *= mix(pattern,.58,fade);
    `)
  }
  return {soft,cushions,metal,weave,gloss,complete}
}
