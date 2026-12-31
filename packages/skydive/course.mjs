import {boardPlane,flightLead,leavePlane,stepSkydive} from '../../campuses/university-town/src/skydive.js'

// The marked centres correspond to the pitches built in each sports module.
// A shorter, slower pass keeps the small Shahe grounds in view. Heading 0
// approaches from the south, positive angles approach from the east.
export const fields={
  longdong:['一期田径场',-42.65,-284.84,.20,550,-80,42,700],
  'dongfeng-road':['南苑田径场',122.37,-44.24,-2.05,370,-48,34,535],
  shahe:['露天篮球场',-16,7,1.57,180,-110,23,360],
  panyu:['田径场',-62.937,68.625,2.5,275,-120,32,465],
  jieyang:['东区体育场',441.266,-128.275,-1.23,830,-178,48,800],
}

export function dropCourse(id,camp,nav){
  const [name,x,z,heading,start,end,speed,altitude]=fields[id]
  const y=nav.level(x,z)
  if(!Number.isFinite(y))throw Error('空降目标不可步行 '+name)
  const base=camp.children.find(mesh=>mesh.name.includes('沙盘底座')).geometry
  if(!base.boundingBox)base.computeBoundingBox()
  const {min,max}=base.boundingBox
  const course={id,name,bullseye:{x,y,z},route:{start,end,speed,altitude},heading,
    bounds:[min.x,max.x,min.z,max.z],ceiling:125}
  // The ideal release lead includes the forward momentum at this speed,
  // the rear ramp offset and the braking distance after automatic opening.
  const trial=boardPlane(course)
  leavePlane(trial)
  stepSkydive(trial,60)
  course.lead=start-flightLead(trial)
  return course
}
