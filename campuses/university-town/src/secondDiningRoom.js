import * as T from 'three'
import {outline,southEnd,wingEnd,north} from './secondDiningPlan.js'
import {stairHole} from './secondDiningStair.js'

const steel=0x333539,light=0xfffdf4,pearl=0xe4e2dd,black=0x222327
const dist=(x,z)=>Math.hypot(Math.max(0,x-7),Math.max(0,z-5))

export function diningRoom(k,displays){
  const {box:b,cyl,shadow,solid,sign}=k
  // Exposed services over the seating, with a lower white soffit turning
  // around the serving counters. The vertical strips follow this curve.
  const shape=new T.Shape(outline(25.98).map(([x,z])=>new T.Vector2(x,-z)))
  shape.holes.push(new T.Path(stairHole.map(([x,z])=>new T.Vector2(x,-z))))
  const ceiling=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:0x1f2024,side:T.BackSide}))
  ceiling.name='二饭 · 黑色吊顶'
  ceiling.position.y=5.36;k.group.add(ceiling)
  // Follow the stair well with the west end of the dropped ceiling.
  const [[back,low],,[lip,high]]=stairHole
  const soffit=(a,c,u,v)=>b(pearl,(a+c)/2,4.921,(u+v)/2,c-a,.67,v-u)
  soffit(lip,9,-3.186,2.974)
  soffit(-32.9,back,-3.186,2.974)
  soffit(back,lip,-3.186,low)
  soffit(back,lip,high,2.974)
  b(pearl,12,4.921,-15,6,.67,23.9)
  for(let i=0;i<20;i++){
    const delta=Math.PI/40,a=(i+.5)*delta,dx=Math.sin(a),dz=Math.cos(a)
    b(pearl,9+dx*3,4.921,-3+dz*3,.51,.67,6.1,a)
    b(light,9+dx*6.01,4.603,-3+dz*6.01,.49,.099,.214,a)
    if(i%3===1)cyl(light,9+dx*4.18,4.58,-3+dz*4.18,.154,.04,.154)
  }
  b(light,15.01,4.603,-15,.214,.099,23.9)
  b(light,-11.95,4.603,3.01,41.9,.099,.214)
  for(let x=-31;x<9;x+=2.5)for(const z of [-1.9,1.73])
    cyl(light,x,4.577,x<lip?Math.sign(z)*2.48:z,.142,.048,.142)
  for(let z=-26;z<-3;z+=2.36)cyl(light,13.85,4.577,z,.142,.048,.142)
  for(let z=-24;z<31;z+=4){
    const right=7+Math.sqrt(26**2-Math.max(0,z-5)**2)-.2,left=z<4?15:z>=wingEnd?southEnd+.2:-32.8
    const center=(left+right)/2,length=right-left
    b(steel,center,5.232,z,length,.221,.214)
    b(z%8===0?0xeb8b23:0x9d3729,center,5.025,z,length,.22,.215)
    for(const offset of [-1.16,1.16]){
      b(steel,center,4.926,z+offset,length,.067,.129)
      b(light,center,4.872,z+offset,length,.062,.086)
      for(let x=left+.4;x<right;x+=4)b(steel,x,5.113,z+offset,.025,.382,.026)
    }
  }
  for(let x=-29;x<31;x+=8){
    const start=x<15?3.1:north.edge+.18,end=x<southEnd?wingEnd-.2:4.8+Math.sqrt(25.8**2-Math.max(0,x-7)**2)
    b(0x9e3221,x,5.163,(start+end)/2,.118,.135,end-start)
    for(let z=start+4.91;z<end-1;z+=12){
      b(0xbbbbb5,x,4.964,z,1.53,.177,1.48)
      b(steel,x,4.868,z,1.38,.04,1.35)
      b(0xeeeeeb,x,4.837,z,1.14,.082,1.08)
      for(let j=-5;j<=5;j++)b(0x9d9c98,x,4.789,z+j*.076,.86,.019,.021)
    }
  }
  for(const z of [-27,-19,-5,4,14,24])for(let x=-28;x<32;x+=8){
    if(z<=north.edge&&x>=north.corner||x<=12&&z<0||x<=southEnd&&z>wingEnd||dist(x,z)>23)continue
    b(0xc2bfc0,x,2.702,z,.72,5.365,.72)
    b(steel,x,.164,z,.742,.249,.742)
    for(const d of [-1,1]){
      b(0x626970,x+d*.362,2.57,z,.054,1.441,.269)
      b(light,x+d*.399,2.57,z,.036,1.345,.219)
    }
    b(0x716e6f,x,4.865,z,.77,.624,.77)
    shadow(x,.043,z,1.68,1.68)
    solid(x,z,.742,.742)
  }
  b(0x827973,-5,2.227,-3.072,8.21,4.46,.138)
  b(black,-5,2.444,-2.946,7.87,3.771,.152)
  displays.add('screen',-5,2.444,-2.856,7.69,3.609)
  sign(2.93,3.65,-3.064,6.68,1,0,'东二食堂　点餐区 →','','#505659','#ffffff')
  sign(-20.5,3.29,-3.064,11.2,1.41,0,'光盘行动　从我做起','珍惜粮食　按需取餐','#555453','#ffffff')
  for(let i=0;i<5;i++)displays.add(['green','red','yellow'][i%3],-25+i*2.26,1.561,-3.078,1.017,1.719)
}

export function setTable(k,x,z,rand){
  const {box:b,ell,cyl,shadow,solid,person}=k
  const occupied=z>0&&rand()<.34
  shadow(x,.042,z,3.08,2.73)
  solid(x,z,1.98,2.06)
  b(steel,x,.759,z,1.879,.092,.849)
  b(0xf8f7f3,x,.818,z,1.91,.052,.878)
  const shirts=[0x366775,0x413c3e,0xe6c99c,0xe3a59c,0xf4f2e8,0x374765]
  for(const side of [-1,1]){
    b(steel,x+.662*side,.405,z,.084,.725,.182)
    b(steel,x+.662*side,.102,z,.139,.106,.77)
    for(const f of [-1,1]){
      const px=x+.456*side,pz=z+.715*f
      const shade=[0xf6af35,0xf7f5ef,0xbabbb7,0xffbd4d][Math.floor(rand()*4)]
      for(const i of [-1,1])for(const j of [-1,1])b(steel,px+.176*i,.258,pz+.146*j,.029,.452,.032,0,j*.064)
      ell(shade,px,.493,pz,.518,.102,.491)
      for(const d of [-1,1])b(shade,px+d*.178,.644,pz+.197*f,.077,.328,.054,0,.146*f)
      ell(shade,px,.827,pz+.229*f,.513,.316,.088,0,.137*f)
      if(occupied&&(side===-1&&f===-1||rand()<.43)){
        person(px,.035,pz,f===1?Math.PI:0,shirts[Math.floor(rand()*shirts.length)],'',true)
        const tz=z+.188*f
        b(black,px,.877,tz,.524,.049,.333)
        cyl(0x9fa9aa,px,.938,tz,.259,.093,.259)
        ell(0xfdf0cf,px,.99,tz,.246,.073,.246)
        ell(0xc36c2f,px,.997,tz+.062,.21,.062,.122)
      }
    }
  }
  if(occupied||rand()<.3){
    b(0xeead37,x-.837,.942,z,.124,.203,.212)
    b(light,x-.842,1.069,z,.037,.076,.118)
    cyl(0xc0d6d7,x+.836,.979,z,.094,.271,.094)
    cyl(0x276959,x+.836,.963,z,.098,.087,.098)
    cyl(0x298868,x+.836,1.123,z,.052,.037,.052)
  }
  return !occupied
}
