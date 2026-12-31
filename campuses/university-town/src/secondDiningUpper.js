import * as T from 'three'
import {hallKit,PI} from './campusHallKit.js'
import {randomSource} from './materials.js'
import {outline,north,wingEnd,southEnd,balcony,plinth} from './secondDiningPlan.js'
import {stairHole} from './secondDiningStair.js'
import {upperColumns,upperMenu,upperTables,trayReturn} from './secondDiningLayout.js'
import {setTable} from './secondDiningRoom.js'

const jade=0x275750,brass=0xfaba56,black=0x262e30,ivory=0xfff8e6,wood=0xd29a6a
const east=PI/2,rise=balcony-plinth

function ceiling(k,perimeter){
  const {box:b,cyl}=k
  const shape=new T.Shape(perimeter.map(([x,z])=>new T.Vector2(x,-z)))
  const lid=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-east),
    new T.MeshBasicMaterial({color:0x232526,side:T.BackSide}))
  lid.position.y=5.36;k.group.add(lid)
  // Stop the suspended fittings inside the curved glazing.
  for(let z=-21;z<30;z+=4){
    const start=z<0?9.6:z<wingEnd?-32.7:southEnd+.3
    const end=7+Math.sqrt(25.7**2-Math.max(0,z+1.2-5)**2)
    const x=(start+end)/2,len=end-start
    b(0x484c4d,x,5.2,z,len,.28,.24)
    b(0xa83d2b,x,5,z,len,.106,.118)
    for(let a=start+.38;a<end-1;a+=3.8){
      const w=Math.min(3.36,end-a-.12)
      for(const s of [-1,1])b(black,a+w/2+s*w*.41,5.05,z+1.16,.029,.6,.029)
      b(0x545b5b,a+w/2,4.76,z+1.16,w,.115,.174)
      b(0xfffdf1,a+w/2,4.69,z+1.16,w-.06,.058,.126)
    }
  }
  for(const x of [-9,4,15,26]){
    const start=x<9?2:north.glass+.36,end=5+Math.sqrt(25.2**2-Math.max(0,x-6.5)**2)
    b(0x53595c,x,5.18,(start+end)/2,.57,.32,end-start)
    for(let z=start+2;z<end-1;z+=6){
      b(0xacaeaa,x,4.99,z,.97,.147,.97)
      for(let i=-4;i<=4;i++)b(black,x,4.91,z+i*.085,.78,.031,.04)
    }
  }
  b(0xece6da,-6.2,4.61,-.88,31,.81,4.81)
  b(wood,-6.2,4.29,1.54,31,.19,.08)
  b(ivory,-6.2,4.19,1.43,30.96,.04,.14)
  for(let x=-21;x<9;x+=2)cyl(ivory,x,4.18,.66,.24,.045,.24)
}

function service(k,displays,rand){
  const {box:b,sign,shadow,cyl,ell,person}=k
  b(0xe2dacf,-11.75,2.69,-16.58,42.5,5.35,26.76)
  b(0xe2dacf,9.75,2.69,north.glass,.58,5.35,.28)
  // The east side of the kitchen looks onto the north entrance aisle.
  b(jade,9.55,2.63,-12,.1,5.22,10)
  for(let i=-17;i<=17;i++)b(wood,9.64,2.63,-12+i*.278,.11,5.2,.087)
  b(black,9.74,2.61,-12,.18,3.58,7.38)
  displays.add('screen',9.84,rise+2.61,-12,7.11,3.33,east)
  sign(9.53,2.86,-19.6,4.86,.95,east,'二楼餐厅　→ 点餐','','#22564e')
  for(const [i,dish] of upperMenu.entries()){
    const {x,shop,name,price,bg,color}=dish
    b(black,x,2.08,-3.14,7.95,4.16,.14)
    b(0x485c59,x,1.87,-3.05,7.32,2.18,.08)
    b(0x3c3934,x,3.48,-2.43,7.98,1.47,1.55)
    sign(x,3.51,-1.642,7.7,1.28,0,shop,name+'    ¥ '+price,bg,'#fff8ea')
    b(ivory,x,2.74,-1.71,7.82,.063,.137)
    b(jade,x,.52,-1.71,7.99,1,1.24)
    for(let n=-21;n<=21;n++)b(0x4b7a6c,x+n*.181,.5,-1.082,.052,.9,.04)
    b(ivory,x,1.054,-1.71,8,.107,1.39)
    b(brass,x,.942,-1.05,7.99,.048,.06)
    sign(x,.533,-1.04,2.86,.59,0,name+'  ¥'+price,'',bg)
    for(const s of [-1,1]){
      b(wood,x+s*3.9,1.976,-2.33,.16,3.96,1.56)
      b(black,x+s*3.51,1.705,-1.42,.059,1.21,.058)
      cyl(black,x+s*1.78,2.56,-2,.034,.68,.034)
      cyl(brass,x+s*1.78,2.29,-2,.48,.19,.48)
      cyl(ivory,x+s*1.78,2.189,-2,.414,.025,.414)
    }
    b(0xb0bdb8,x,2.166,-1.42,7.06,.106,.39)
    b(0xffecb9,x,2.099,-1.42,7.01,.048,.146)
    b(black,x+3.02,1.31,-1.33,.38,.4,.23)
    b(0x96e5d2,x+3.02,1.36,-1.207,.302,.165,.022)
    for(let j=-2;j<=2;j++){
      const u=x+1.07*j
      b(0xb8c2c0,u,1.17,-1.67,1,.14,.81)
      b(0x505b59,u,1.24,-1.67,.927,.032,.734)
      for(let n=0;n<14;n++)ell([color,0x619744,0xf8ce87,0xc99352,0xe9d49a][j+2],
        u-.366+rand()*.73,1.292+rand()*.038,-1.91+rand()*.48,.177,.12,.165,rand()*PI)
    }
    person(x+.54-i*.54,.035,-2.69,0,ivory,'cook')
    shadow(x,.042,-1.12,8,1.35)
  }
  const {x,z}=trayReturn
  b(jade,x,.58,z-.275,2,1.14,2.05)
  b(0xc2cbcc,x,1.16,z-.275,2,.078,2.08)
  for(const s of [-1,1])for(let i=0;i<6;i++)b(i%2?ivory:0xb7c6be,x+s*.44,1.22+i*.046,z,.57,.046,.39)
  sign(x-.52,2.55,-3.17,2.86,.84,0,'餐具回收','请将餐盘分类放好','#266056')
  sign(x,.68,z+.766,1.83,.39,0,'餐盘归还','','#266056')
  sign(-27.6,3.27,-3.16,7.37,1.12,0,'二楼餐厅　·　楼梯下行','请靠右通行','#275750')
  for(let i=0;i<3;i++)displays.add(['green','red','yellow'][i],-27+i*3.4,rise+2.46,7.75,1.6,2.81,PI)
}

export function buildUpperDining(parent,displays){
  const k=hallKit(parent,'二饭 · 二楼餐厅',0,0),{box:b,shadow}=k
  const rand=randomSource(2684),tables=[]
  k.group.position.y=rise
  const perimeter=[[-33,north.glass],[32.97,north.glass],...outline(25.97).slice(4)]
  k.floor(perimeter,.035,'#e1dfd6',[stairHole])
  ceiling(k,perimeter)
  service(k,displays,rand)
  for(const {x,z} of upperColumns){
    b(0xe8e4db,x,2.685,z,.72,5.33,.72)
    b(jade,x,.386,z,.782,.74,.782)
    b(brass,x,.771,z,.785,.048,.785)
    for(const s of [-1,1]){
      b(wood,x+s*.37,2.59,z,.042,3.58,.48)
      b(ivory,x+s*.395,2.78,z,.02,2.19,.113)
    }
    shadow(x,.043,z,1.74,1.74)
  }
  for(const t of upperTables)if(setTable(k,t.x,t.z,rand))tables.push(t)
  k.finish()
  return {group:k.group,tables}
}
