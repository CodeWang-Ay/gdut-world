import * as T from 'three'
import {parts,wheelAxle,shadow} from './vehicleParts.js'
import {front,rear,wheelbase} from './ae86Body.js'

const {sin,cos,PI}=Math
const graphite=0x24252a,steel=0x55585a,black=0x0d0e10
export const halfTrack=.697
const radius=.287

// Section points are [distance outboard, radius] in millimetres.
function lathe(batch,col,profile,n=56){
  const path=profile.map(([x,r])=>new T.Vector2(r/1000,x/1000))
  batch.add(new T.LatheGeometry(path,n),col,0,0,0,[0,0,-PI/2])
}

function wheelGeometry(){
  const wheel=new T.Group()
  wheel.name='AE86 · 八辐轮毂'
  const rubber=parts(wheel,'AE86 · 高胎壁轮胎',0)
  const side=[[79,178],[85,183],[90,195],[95,222],[96,243],[93,259],[86,275],[79,283],[70,287]]
  lathe(rubber,0x17191a,[...side.map(([x,r])=>[-x,r]),
    ...[-48,-16,16,48].flatMap(x=>[[x-4,287],[x-2,281],[x+2,281],[x+4,287]]),
    ...side.slice().reverse()])
  lathe(rubber,0x242526,[[93,208],[95,211],[94,214]])
  lathe(rubber,0x232426,[[96,243],[96.5,245],[95.5,247]])
  rubber.finish().material.roughness=.83
  const rim=parts(wheel,'AE86 · 深唇轮圈与制动盘',.49)
  lathe(rim,black,[[48,157],[42,155],[-81,164],[-85,172],[-85,184],[82,184]])
  lathe(rim,graphite,[[84,184],[90,181],[91,178],[89,175],[82,174],[56,172],[48,166],[48,157]])
  lathe(rim,steel,[[90,180],[91.5,179],[91,178]])
  const disc=(c,a,b,r,n=44)=>rim.line(c,[a,0,0],[b,0,0],r,r,n)
  disc(0x37383c,.008,.021,.121)
  lathe(rim,steel,[[21,119],[22,117],[22,81],[21,79]])
  for(const r of [85,94,108,115])lathe(rim,0x47484a,[[22.2,r+1],[22.2,r]])
  disc(0x1b1d1f,-.052,.054,.067)
  lathe(rim,graphite,[[47,69],[61,68],[68,57],[69,28],[67,0]])
  // Domed cast spokes with a narrow waist and a concave return into the barrel.
  const path=[[56,17,60],[75,16,64],[105,13,68],[139,12,63],[158,15,53],[168,22,47]]
  for(let i=0;i<8;i++){
    const a=PI*i/4
    for(let j=1;j<path.length;j++){
      const [r0,w0,d0]=path[j-1],[r1,w1,d1]=path[j]
      const pt=(r,d)=>[d*.001,r*.001*cos(a),r*.001*sin(a)]
      rim.line(0x24262a,pt(r0,d0),pt(r1,d1),w0*.001,w1*.001,14)
      rim.oval(graphite,...pt(r0,d0),w0*.00201,w0*.00201,w0*.00201)
    }
  }
  for(let i=0;i<4;i++){
    const a=(i+.25)*PI/2,y=.049*cos(a),z=.049*sin(a)
    rim.line(black,[.065,y,z],[.072,y,z],.014,.014,16)
    rim.line(0x9a9b98,[.072,y,z],[.081,y,z],.009,.008,6)
  }
  disc(black,.067,.076,.029)
  disc(0x999b9a,.076,.077,.025)
  disc(graphite,.077,.079,.022)
  rim.line(black,[.079,-.167,0],[.091,-.156,0],.004)
  rim.finish().material.roughness=.3
  return wheel
}

let template
export function ae86Wheels(body,studio){
  template??=wheelGeometry()
  const axles=[]
  for(const s of [-1,1])for(const z of [front,rear]){
    const axle=wheelAxle(body,s*halfTrack,radius,z,.07)
    const wheel=template.clone()
    if(s<0)wheel.rotation.y=PI
    axle.add(wheel)
    const brake=parts(axle,'AE86 · 制动卡钳',.26)
    brake.box(0x555459,.016*s,0,.114,.042,.099,.04,.009)
    brake.box(0x414142,.032*s,0,.105,.019,.07,.022,.007)
    brake.finish()
    const contact=shadow(axle,.64,.86)
    contact.position.y=.013-radius
    if(studio)contact.material.color.setScalar(.04)
    axles.push({wheel,axle})
  }
  return ({steer=0,distance=0})=>{
    const tangent=Math.tan(steer)
    for(const {wheel,axle} of axles){
      wheel.rotation.x=-distance/radius
      if(axle.position.z===front)
        axle.rotation.y=Math.atan2(tangent,1+axle.position.x*tangent/wheelbase)
    }
  }
}
