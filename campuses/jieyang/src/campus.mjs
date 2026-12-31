import {modelAPI} from './mesh.mjs'
import * as plan from './layout.mjs'
import {gate} from './gate.mjs'
import {forest} from './forest.mjs'

export function campus(){
  const api=modelAPI(),{entry,boundary}=plan,plants=[]
  api.crowns=[]
  api.tree=(x,z,r=3.98)=>plants.push([x,z,r,'tree'])
  api.palm=(x,z,h=7)=>plants.push([x,z,h,'palm'])
  api.group('沙盘底座')
  api.prism(boundary,-12.6,-11.25,'#345b59')
  api.prism(boundary,-11.27,-10.58,'#e6bf78')
  api.prism(boundary,-10.6,-1.31,'#e5decb')
  api.walls(boundary,-1.32,0,'#87a265')
  api.poly(boundary,0,'#99b772',plan.waters)
  plan.layout(api)
  api.group('正门')
  api.frame(entry.x,entry.z,entry.a,()=>gate(api))
  forest(api,plants,plan.groves)
  const model=api.finish()
  model.userData.crowns=api.crowns
  return model
}
