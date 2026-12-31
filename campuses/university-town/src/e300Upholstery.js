import {e300Seats as chairs} from './e300Seats.js'
import {e300Console} from './e300Console.js'
import {e300Doors as doors} from './e300Doors.js'
import {parts,patch,series} from './vehicleParts.js'
import {bead,finishTrim} from './cabinTrim.js'

function footwell(cab,soft){
  const carpet=parts(cab,'脚窝 · 包边脚垫与踏板')
  const ink=0x0d0b12
  soft.box(ink,0,.352,-.907,1.59,.364,.293,.049)
  for(const s of [-1,1]){
    const base=(x,z,h=0)=>[s*x,.246+.16*Math.max(0,(-.43-z)/.31)**2+h,z]
    patch(carpet,0x1c1921,4,26,(u,v)=>base(.137+.596*u,-.77+.94*v))
    patch(carpet,0x28242c,4,26,(u,v)=>base(.197+.397*u,-.719+.56*v,.005))
    const outline=[[.198,-.168],[.198,-.465],[.198,-.68],[.21,-.716],[.559,-.716],
      [.594,-.68],[.594,-.473],[.594,-.195],[.588,-.16],[.354,-.16],[.222,-.16]]
    bead(carpet,0x49424c,outline.map(([x,z])=>base(x,z,.006)),.0044,true)
    const edge=t=>base(.142+.019*t,-.74+t*.81,.009)
    bead(carpet,0x202027,series(20,edge),.019)
    patch(carpet,ink,5,18,(u,v)=>{
      const [x,y,z]=edge(v)
      return [x+s*.01*Math.sin(Math.PI*u),y+u*.305,z]
    })
  }
  for(const [x,w,h] of [[-.407,.103,.062],[-.284,.059,.111]]){
    const tilt=-.54
    soft.line(ink,[x,.548,-.715],[x,.418,-.588],.009)
    carpet.box(ink,x,.416,-.585,w+.008,h+.008,.023,.008,[tilt,0,0])
    carpet.box(0x26252a,x,.423,-.573,w,h,.005,.002,[tilt,0,0])
    for(let j=-2;j<=2;j++)carpet.box(ink,x,.426+j*h*.14,-.57-j*h*.086,w*.84,.007,.004,0,[tilt,0,0])
  }
  finishTrim(carpet,.96,.07,`
    float grain=fract(sin(dot(floor(localTrim*808.),vec3(98.2,5.11,3.73)))*3667.);
    float light=exp(-pow(abs(localTrim.z+.50)*5.8,2.));
    float falloff=1.-smoothstep(.28,.46,localTrim.y);
    float nap=sin(localTrim.z*252.+sin(localTrim.x*253.))*sin(localTrim.x*283.);
    float centre=1.-smoothstep(.03,.23,abs(abs(localTrim.x)-.39));
    outgoingLight=(outgoingLight*(.17+.23*centre)+vec3(.007,.0015,.032)*light*falloff)*(.66+.23*grain+.072*nap);
  `)
}

export function e300Upholstery(cab,soft,metal,black,light,grain){
  const wood=parts(cab,'开孔胡桃木饰板')
  const front=parts(cab,'前排靠背与头枕')
  const passenger=parts(cab,'副驾靠背与头枕')
  chairs(soft,front,metal,cab,passenger)
  doors(soft,metal,black,wood,light,cab)
  e300Console(cab,soft,metal,black,light)
  footwell(cab,soft)
  finishTrim(wood,.42,.47,`
    float p=mix(localTrim.x,localTrim.y,step(.45,abs(localTrim.x)));
    float f=p*515.+sin(localTrim.z*12.+p*80.)*1.3;
    outgoingLight*=.48+.048*sin(f)+.027*cos(f*2.9)+.054*sin(f*.222);`)
  const driverBack=finishTrim(front,.77,.245,grain)
  const passengerBack=finishTrim(passenger,.77,.245,grain)
  driverBack.userData.seat='driver'
  passengerBack.userData.seat='passenger'
  return {driverBack,passengerBack}
}
