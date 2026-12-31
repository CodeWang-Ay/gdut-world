// The plaza and the covered cycle parking beneath the garden are B1.
// The first classroom landing is flush with the two planted courts.
import {hallKit} from './campusHallKit.js'
import {roundGarden} from './roundGarden.js'
import {palms} from './palms.js'
import {stairs} from './valleyStairs.js'
import {galleries,rows} from './valleyPlan.js'

const [north,south]=rows.filter(row=>row.id===3)
export const courtY=4
export const thirdCourtStart={area:'campus',label:'教三 · 一楼内院',x:1209,z:602,ground:courtY,yaw:1.56,pitch:.21}
const near=north.z+8,far=south.z-8
export const thirdLinks=galleries.filter(l=>l.lo===near&&l.x>=north.a)
const towers=stairs.filter(t=>t.building===3&&t.z===north.z)
const west=thirdLinks[0].x-2.11,east=thirdLinks.at(-1).x+2.11

export function isCourtSide(row,s){
  return row===north&&s===1||row===south&&s===-1
}

export function thirdCourt(k,tree,rail){
  const garden=hallKit(k.group,'教三 · 一楼内院',0,0)
  garden.group.position.y=courtY
  // Fill between the three existing gallery slabs. Keep a well around
  // each return flight so a person on the lower stairs has headroom.
  const back=near+3.44
  function slab(a,b,z,end){
    k.out(0xd5cdbb,(a+b)/2,courtY-.19,(z+end)/2,b-a,.38,end-z)
  }
  for(let i=1;i<thirdLinks.length;i++){
    const a=thirdLinks[i-1].x+2.2,b=thirdLinks[i].x-2.2
    const outline=[[a,near]]
    let start=a
    for(const {west:l,east:r} of towers){
      if(l<a||r>b)continue
      slab(start,l,near,back)
      outline.push([l,near],[l,back],[r,back],[r,near])
      rail(l,r,courtY,back)
      for(const x of [l,r])rail(near,back,courtY,x,true)
      start=r
    }
    slab(start,b,near,back)
    slab(a,b,back,far)
    garden.floor([...outline,[b,near],[b,far],[a,far]],.03,'#d6d1c2')
    // Support the slab over the open lower concourse.
    for(const z of [597,606]){
      k.box(0xafa998,(a+b)/2,3.4,z,b-a,.44,.48)
      for(let j=1;j<5;j++){
        const x=a+(b-a)*j/5
        k.out(0xe4dcc6,x,1.64,z,.58,3.28,.58)
        k.solid(x,z,.58,.58)
        k.shadow(x,.058,z,8,9)
        k.box(0xfff4ca,x-2,3.14,z,1.48,.08,.18)
      }
    }
  }
  const grove=[]
  roundGarden(garden,(x,z,h)=>tree(x,z,h,courtY+.08),grove)
  for(const [x,z,h] of [[1195,598,9],[1221,605,11]]){
    tree(x,z,h,courtY+.08)
    garden.solid(x,z,1.1,1.1)
  }
  // Stepping stones and a pair of palms on the smaller eastern lawn.
  grove.push([1197,608,.94],[1200,607,1.08])
  for(let i=0;i<30;i++){
    const x=1190.65+i*1.16,z=603.5+1.5*Math.sin(i*.27)
    garden.cyl(0xe6dfc4,x,.104,z,1.05,.056,.82)
  }
  for(const x of [1203,1212]){
    garden.box(0xe9e3d0,x,.56,608,2.34,.15,.57)
    for(const s of [-1,1])garden.box(0xaea797,x+s*.82,.31,608,.21,.43,.46)
    garden.solid(x,608,2.34,.57)
  }
  for(const [x,z,scale] of grove){
    garden.solid(x,z,1.4*scale,1.4*scale)
    garden.shadow(x,.1,z,9*scale,8*scale)
  }
  palms(garden.group,'教三内院棕榈',grove)
  // The two upper walks and the roof cast a narrow slatted shade.
  for(const link of thirdLinks){
    for(const y of [8,12,16]){
      for(let i=0;i<76;i++)k.box(0x948574,link.x,y-.72,near+.2+i*.328,4.22,.56,.055)
      for(const side of [-1,1])k.box(0x638046,link.x+side*2.13,y-.24,(near+far)/2,.18,.51,far-near)
    }
    for(const side of [-1,1])rail(near,far,16,link.x+side*2.1,true)
    for(const s of [-1,1]){
      const x=link.x+s*1.87
      for(let i=1;i<=3;i++)garden.solid(x,near+i*(far-near)/4,.43,.43)
    }
  }
  for(const row of [north,south]){
    for(const s of [-1,1])rail(row.a,row.b,16,row.z+s*7.88)
  }
  garden.finish()
  return {
    contains:(x,z)=>x>=north.a&&x<=north.b&&z>=near&&z<=far,
    blocked(x,z,r){
      if(x<west+r+.08||x>east-r-.08||garden.blocked(x,z,r))return true
      return towers.some(t=>x>t.west-r&&x<t.east+r&&z<back+r)
    }
  }
}
