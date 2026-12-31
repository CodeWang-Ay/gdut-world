import {spots,boundary} from './layout.mjs'
import {name} from './profile.mjs'

const xs=boundary.map(([x])=>x),zs=boundary.map(([,z])=>z)
export const bounds={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}
function icon(s){
  if(s.id.startsWith('rowing'))return 'boat'
  if(s.id==='gate'||s.name.includes('门'))return 'tag'
  if(/篮球|球场|体育|运动|田径|操场/.test(s.name))return 'ball'
  if(/主楼|教学|实验|礼堂|行政|办公|综合|学院|楼宇/.test(s.name))return 'school'
  if(/图书|阅览/.test(s.name))return 'book'
  if(/湖|锡坑洋|花园|林|绿地|广场|小径|步道/.test(s.name))return 'hill'
  if(/路|道|桥|街/.test(s.name))return 'path'
  return 'block'
}
export const sites=spots.map((s,i)=>{
  const [x,y,z]=s.target
  const [u,v]=s.stop
  const ico=icon(s),gate=s.id==='gate',open=ico==='ball'
  const yaw=s.yaw??Math.atan2(u-x,v-z)+(gate?.18:.32)
  const span=s.span??(gate?Math.max(23,y*2.8):open?Math.max(60,Math.hypot(x-u,z-v)*2.15):Math.max(48,y*2.9,Math.hypot(x-u,z-v)*1.55))
  const el=s.el??(gate?.31:open?.95:.55)
  return {id:s.id,title:s.name,x,y,z,stop:s.stop,desc:s.text,ico,i,yaw,span,el,short:s.short}
})
export const shortcuts=['gate','library','teaching','lake','rowing','stadium'].map(id=>sites.find(s=>s.id===id))
export const entries=[[name,null],['从正门出发','gate'],...shortcuts.slice(1,3).map(s=>[s.title,s.id])]
