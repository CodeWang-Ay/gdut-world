import {Group,LOD} from 'three'
import {hallKit} from './campusHallKit.js'
import {buildProps} from './props.js'
import {buildTrees} from './trees.js'
import {fourthVerge} from './westDiningPlan.js'

const white=0xf4f4ec,black=0x353832,yellow=0xf4bf27

// Short solar lights sit below the dining hall's first balcony.
function solarLight({out,column,box,line},x,z){
  column(white,x,1.55,z,.11,3.1,.11)
  column(0xb5b9b3,x,.23,z,.21,.44,.21)
  line(white,[x,2.71,z],[x+.49,3.02,z],.036)
  out(white,x+.32,3.01,z,.82,.11,.27)
  box(0xffefba,x+.55,2.942,z,.33,.027,.19)
  const tilt=.48
  out(white,x,3.27,z,1.08,.064,.83,0,tilt)
  for(let i=-2;i<=2;i++)
    box(0x3f5771,x+i*.201,3.306,z+.018,.186,.012,.75,0,tilt)
}

export function buildFourthVerge(scene){
  const lod=new LOD(),detail=new Group()
  lod.name='四饭 · 东北角街景'
  lod.position.set(87,0,271)
  detail.position.copy(lod.position).negate()
  lod.addLevel(detail,0)
  lod.addLevel(new Group(),100,.1)
  scene.add(lod)

  const k=hallKit(detail,'第四饭堂 · 街边绿化与车位',0,0)
  // Extend the arcade paving under the bike bays and tie into the north walk.
  k.out(0xc9c3b3,90.45,.011,272.25,2.6,.022,17.5)
  k.out(0xb8b29f,89.78,.056,265.42,1.24,.112,1.72)
  k.out(0x779545,89.78,.125,265.42,1.1,.03,1.58)
  k.out(0xc9c3b3,83,.011,261.84,8,.022,1.68)
  for(let z=268;z<281;z++)k.out(0xb4afa3,90.475,.023,z,2.55,.002,.012)
  for(let x=80;x<87;x++)k.out(0xb4afa3,x,.023,261.84,.012,.002,1.68)
  const shrubs=[]
  // Keep an opening between the two beds in front of the corner shop.
  for(const [x,z,w,d,count] of fourthVerge.beds){
    k.out(0xb7b39f,x,.055,z,w,.11,d)
    k.out(0x70943b,x,.119,z,w-.16,.03,d-.16)
    for(let i=0;i<count;i++){
      if(w>d&&i===1)continue // Existing tree at (84, 261.9).
      const dx=(i+.5)/count-.5
      const u=x+(w>d?w*dx:0),v=z+(d>w?d*dx:0)
      const h=.62+.05*Math.cos(5*i),tint=[0x769a35,0x7da238,0x678931][i%3]
      k.cyl(0x735b38,u,.34,v,.094,.5,.094)
      k.ell(0x537128,u,.63,v,h*1.38,h*1.27,h*1.38)
      shrubs.push({x:u,z:v,y:.55,h,tint})
      k.shadow(u,.14,v,1.24,1.25)
    }
  }
  if(typeof document!=='undefined')buildTrees(detail,[],shrubs)
  for(const [x,z] of fourthVerge.lamps)solarLight(k,x,z)

  // The black rubber bases stay on the pavement, clear of the turning lane.
  for(const [x,z] of fourthVerge.bollards){
    k.out(black,x,.083,z,.41,.15,.41)
    for(let i=0;i<4;i++)k.out(i%2?black:yellow,x,.229+i*.14,z,.29,.14,.29)
    k.out(yellow,x,.741,z,.31,.045,.31)
    k.shadow(x,.027,z,.78,.78)
  }
  k.finish()

  const bikes=fourthVerge.bikes.map(([x,z,yaw])=>({x,z,yaw,y:.03}))
  const rack=new Group()
  rack.name='四饭 · 路边共享单车'
  buildProps(rack,{bikes})
  for(const mesh of rack.children)mesh.castShadow=false
  detail.add(rack)
  return lod
}
