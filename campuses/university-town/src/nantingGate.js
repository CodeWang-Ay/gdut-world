import {hallKit} from './campusHallKit.js'
import {nantingGate} from './westRoads.js'

// The two open leaves fold back towards the school, parallel to the kerbs.
export function buildNantingGate(scene){
  const {x,z,half}=nantingGate
  const k=hallKit(scene,'环教西路 · 南亭门',x,z)
  const {out,box,cyl,sign}=k
  const stone=0xd7ceb8,slate=0x526468,iron=0x214747,gold=0xc4a067
  for(const side of [-1,1]){
    const p=side*half,leaf=side*(half-.4)
    out(stone,p,1.72,0,1.16,3.44,1.28)
    out(slate,p,.31,0,1.28,.62,1.44)
    for(const y of [.68,2.86,3.13])box(gold,p,y,0,1.18,.05,1.3)
    out(slate,p,3.42,0,1.48,.18,1.57)
    out(stone,p,3.59,0,1.29,.16,1.38)
    box(iron,p,3.73,0,.57,.16,.57)
    cyl(0xfff3cf,p,3.98,0,.42,.43,.42)
    cyl(iron,p,4.22,0,.55,.065,.55)
    for(const d of [-1,1]){
      box(slate,p,1.76,d*.652,.64,1.84,.04)
      for(const i of [-1,0,1])box(gold,p+i*.12,1.76,d*.682,.038,1.31-.28*Math.abs(i),.028)
    }
    for(const h of [.23,.54,1.81,2.03])out(iron,leaf,h,-1.82,.095,.083,3.34)
    for(let j=0;j<=16;j++){
      const v=-.17-j*.206
      out(iron,leaf,1.16,v,.069,2.08,.069)
      box(gold,leaf,2.23,v,.077,.11,.077)
    }
    cyl(slate,leaf,.14,-3.38,.13,.28,.13)
    box(gold,p,3.28,0,1.23,.046,1.33)
  }
  // Wayfinding at both faces. The central sightline stays open at all heights.
  for(const [u,v,angle,title,sub] of [
    [7.86,.65,Math.PI-.167,'南1门  ·  南亭门','前往南亭村大街   ↑'],
    [-7.86,-.685,-.176,'广东工业大学','大学城校区   ·   南1门']
  ]){
    out(stone,u,1.11,v,6.68,2.22,.64,angle)
    out(slate,u,.24,v,6.79,.48,.78,angle)
    out(slate,u,2.23,v,6.84,.14,.84,angle)
    sign(u+.336*Math.sin(angle),1.34,v+.336*Math.cos(angle),5.96,1.24,angle,title,sub)
  }
  // Small street-name plates on the reverse faces of the two stone wings.
  sign(-7.80,1.38,-1.02,3.9,.88,Math.PI-.176,'环 教 西 路','HUANJIAO WEST RD')
  sign(7.80,1.38,.99,4.1,.88,-.167,'南 亭 村 大 街','NANTING VILLAGE')
  k.finish()
}
