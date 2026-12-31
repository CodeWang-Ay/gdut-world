// Local +X is to the right facing campus, +Z towards Yinglong Road.
// Dimensions estimated from the road width and the front and side street views.
import {pi,cos,sin,arc} from './mesh.mjs'
import {sign} from './architecture.mjs'
import {gateName} from './gate-name.mjs'

const granite='#82454a', shade='#63363b', silver='#c3c5bc', dark='#303537', ivory='#eeeae0'
export const gateStation=231.3
export const entryLane=1.85, islandSetback=26.6

// Stone cladding follows the sloping outside edge. Only the street side bears lettering.
function monument(api){
  const {quad,box,rod}=api
  const foot=.18,top=13.92,L=5.76,front=-.39,back=-2.12
  const right=y=>10.28-2.09*(y-foot)/(top-foot)
  const A=(x,y,z)=>[x,y,z]
  for(let i=0;i<16;i++){
    const bottom=foot+(top-foot)*i/16, high=foot+(top-foot)*(i+1)/16
    const b=right(bottom),t=right(high)
    const colour=['#86494b','#82454a','#804349','#844749'][i%4]
    for(let z of [front,back]){
      quad(A(L,bottom,z),A(b,bottom,z),A(t,high,z),A(L,high,z),colour)
      if(z===front){
        box((L+b)/2,bottom,z+.003,b-L,.016,.008,shade)
        for(let x=L+.66;x<t;x+=1.31)box(x,(bottom+high)/2,z+.003,.011,high-bottom,.008,'#723e42')
      }
    }
    for(let [x,y] of [[L,L],[b,t]])
      quad(A(x,bottom,front),A(x,bottom,back),A(y,high,back),A(y,high,front),i%2?'#8c4c49':'#884b47')
    box(L-.003,bottom,(front+back)/2,.01,.015,front-back,shade)
  }
  box((L+right(top))/2,top,(front+back)/2,right(top)-L,.026,front-back,granite)
  // Small projecting fins at the top repeat the three courses of the canopies.
  box(5.55,13.30,-1.25,.52,.39,1.62,dark)
  for(let j=0;j<3;j++)box(5.54,13.11+.179*j,-1.25,.65,.105,1.89,ivory)
  for(let z of [-.37,-2.13]){
    rod(5.8,13.44,z,.082,.18,silver)
    rod(5.8,14.21,z,.034,1.53,ivory,8,.022)
  }
  gateName(api,7.01,front)
  box(8.09,2.06,front+.035,.68,.59,.071,'#98816a')
  for(let [word,y,s] of [['广东工业大学',2.15,.098],['龙洞校区',1.96,.108]])
    sign(api,word,8.09,y,front+.077,s,'#483e36')
}

function guardhouses(api){
  const {frame,box,rod,quad,label,beam}=api
  const glass=['#4e666b','#3c5358','#324861','#456476']
  function windowBay(x,z,w,a,offset){
    frame(x,z,a,()=>{
      box(0,2.02,0,w,1.45,.07,dark)
      for(let i=0;i<3;i++){
        box((i-1)*w/3,2.02,.042,w/3-.042,1.34,.033,glass[(i+offset)%4])
        box((i-1.5)*w/3,2.02,.073,.038,1.43,.067,silver)
      }
      box(w/2,2.02,.073,.046,1.43,.067,silver)
      for(let h of [1.31,2.73])box(0,h,.077,w+.067,.062,.12,silver)
    })
  }
  function canopy(x,z,w,d){
    box(x,3.294,z,w-.48,.53,d-.48,'#57514b')
    for(let i=0;i<3;i++)box(x,3.04+i*.256,z,w,.14,d,ivory)
    box(x,3.655,z,w-.52,.096,d-.53,'#98948a')
    for(let s of [-1,1])rod(x+s*(w/2-.62),2.945,z+d/2-.55,.106,.07,'#f7ecd3',12)
  }
  // The booth wraps around the foot of the pylon.
  box(6.25,1.56,-1.73,2.32,2.92,4.97,granite)
  windowBay(5.84,.77,1.40,0,1)
  windowBay(5.068,-.36,2.15,pi/2,0)
  box(6.9,2.55,.792,.425,.366,.065,silver)
  label(6.9,2.55,.826,.392,.334,'迎龙路\n161','#1757a2','#fff')
  canopy(5.56,-1.55,5.15,6.25)
  box(6.49,1.37,-4.23,1.23,2.43,.12,shade)
  box(6.49,1.37,-4.307,1.08,2.32,.054,'#3f787d')
  box(6.9,1.26,-4.368,.049,.35,.072,silver)
  box(6.3,.334,-4.76,2.36,.274,1.09,'#beb4a1')

  // Low left wing. The white return is visible beside the raking red end.
  box(-6.87,1.56,-1.93,2.92,2.92,4.66,granite)
  windowBay(-6.79,.424,2.48,0,0)
  windowBay(-5.392,-.81,2.32,-pi/2,1)
  canopy(-6.85,-1.72,5.09,5.65)
  box(-6.8,1.52,-4.283,1.24,2.49,.095,'#46575a')
  rod(-5.44,1.69,-8.3,.041,3.08,silver)
  for(const [r,z,c] of [[.436,-8.258,'#af3535'],[.349,-8.213,ivory]])
    beam([-5.44,2.76,z],[-5.44,2.76,z+.04],r,c,32)
  label(-5.44,2.76,-8.167,.48,.39,'15',ivory,dark)
  frame(-8.31,.31,-.202,()=>{
    const height=4.37
    box(-3.05,2.258,-1.79,6.1,4.224,3.1,ivory)
    for(let z of [0,-3.6])
      quad([-6.2,.18,z],[.05,.18,z],[.05,height,z],[-4.76,height,z],granite)
    quad([-6.2,.18,0],[-4.76,height,0],[-4.76,height,-3.6],[-6.2,.18,-3.6],'#9b5856')
    box(-2.355,height,-1.8,4.81,.042,3.61,shade)
    for(let i=0;i<3;i++){
      const u=-1.03-i*1.22
      box(u,2.28,.025,.93,.708,.075,shade)
      box(u,2.28,.068,.783,.561,.02,'#26363e')
      box(u,1.962,.064,.924,.052,.12,'#ad7470')
    }
    for(let j=0;j<17;j++)box(-.16-j*.192,4.559,-.14,.124,.397,.17,ivory)
    for(let j=0;j<3;j++)box(-.727,3.04+j*.256,.082,2.44,.14,.244,ivory)
  })
}

// The main sliding gate is partially retracted. The short folding section stays
// outside the pedestrian opening. Each pair of uprights runs on its own wheels.
function slidingGate(api,x,z,count,pitch,dir){
  const {box,beam}=api
  for(let i=0;i<count;i++){
    const u=x+dir*i*pitch,v=u+dir*pitch
    for(let s of [-1,1]){
      const Z=z+s*.19
      box(u,1.012,Z,.044,1.475,.049,silver)
      beam([u,.242,Z-.04],[u,.242,Z+.04],.077,dark,8)
      if(i===count-1)continue
      for(let [lo,hi] of [[.33,1.35],[.63,1.613]]){
        beam([u,lo,Z],[v,hi,Z],.025,silver,5)
        beam([u,hi,Z+.028],[v,lo,Z+.028],.024,'#999993',5)
      }
    }
    box(u,1.74,z,.063,.055,.416,silver)
    box(u,.313,z,.056,.046,.472,'#a09e91')
  }
  if(count<10)return
  const tip=x+dir*((count-1)*pitch+.17)
  box(tip,.978,z,.355,1.43,.56,silver)
  box(tip,1.399,z+.29,.31,.409,.032,dark)
  box(tip,1.47,z+.31,.216,.042,.025,'#ad3935')
  beam([tip,.263,z-.295],[tip,.263,z+.295],.1,dark,10)
}

function garden(api){
  const {frame,box,rod,prism,beam}=api
  function bed(x,z,length,a){
    frame(x,z,a,()=>{
      const l=length/2-.5,ends=[...arc(l,0,.5,-pi/2,pi/2,9),...arc(-l,0,.5,pi/2,pi*1.5,9)]
      prism(ends,.145,.497,'#98a195')
      prism(ends.map(([a,b])=>[a*1.013,b*1.1]),.496,.562,'#d2cabb')
      for(let j=0;j<length/.24-1;j++){
        const u=-l-.19+j*.24
        for(let s of [-1,1]){
          rod(u,.704,.194*s,.213,.31,j%3?'#65823b':'#698732',7,.278)
          rod(u,.922+.044*sin(j+s),.194*s,.263,.162,j%2?'#99ae3c':'#9bb248',7,.135)
        }
      }
      const n=Math.floor(length/1.6)
      for(let i=0;i<n;i++){
        const u=(i-(n-1)*.5)*1.52
        for(let j=0;j<4;j++){
          const r=h=>.538*cos(h*pi/8)
          rod(u,1.042+j*.114,0,r(j),.136,j<2?'#683e45':'#86545a',9,r(j+1))
          for(let k=0;k<16;k++){
            const a=k*pi/8+j*.19+i,b=r(j)*.94
            rod(u+b*cos(a),1.08+j*.113+.025*sin(k),b*sin(a),.125,.134,k%3?'#704249':'#8b5657',5,.062)
          }
        }
      }
    })
  }
  bed(8.91,.53,2.86,-.102)
  bed(-11.37,1.72,6.42,-.202)
  // Wrought iron side gate to the old external courtyard.
  const left=10.11,right=16.47,mid=(left+right)/2
  const crest=x=>2.49+.72*(1+cos((x-mid)*2*pi/(right-left)))/2
  for(let x of [left,right])box(x,1.355,-1.24,.41,2.45,.52,'#585757')
  for(let i=0;i<=44;i++){
    const x=left+(right-left)*i/44,h=crest(x)
    box(x,(h+.33)/2,-1.24,i===22?.095:.032,h-.33,.042,dark)
    if(i%2===0)rod(x,h+.083,-1.24,.069,.191,dark,4,.003)
    if(!i)continue
    let u=x-(right-left)/44
    for(let y of [0,.18])beam([x,h-y,-1.24],[u,crest(u)-y,-1.24],.036,dark,5)
  }
  for(let y of [.352,1.28,1.51])box(mid,y,-1.24,right-left,.066,.098,dark)
  for(let i=0;i<3;i++){
    const x=11.44+i*1.57,z=3.21+i*.16
    box(x,.24,z,.388,.083,.411,dark)
    for(let j=0;j<5;j++)rod(x,.354+j*.136,z,.158-j*.022,.137,j%2?ivory:'#b93936',4,.136-j*.022)
  }
}

// Central control island further down the avenue, clear of the entrance itself.
function checkpoint(api){
  const {box,quad,beam,frame}=api
  frame(0,-islandSetback,0,()=>{
    box(0,.287,0,1.54,.249,6.54,'#d5b26a')
    for(let sign of [-1,1]){
      for(let k=0;k<12;k++)box(.755*sign,.285,-2.997+k*.545,.07,.22,.546,k%2?'#d79b37':dark)
      box(.52*sign,1.018,2.53*sign,.42,1.28,.44,'#e39a2e')
      box(.52*sign,1.68,2.53*sign,.42,.111,.44,dark)
      const point=k=>[(.59+k*.055)*sign,1.63+.347*k,2.53*sign]
      for(let k=0;k<8;k++)beam(point(k),point(k+1),.068,k%2?'#b93833':ivory,4)
    }
    box(0,.911,0,1.416,1.06,2.49,'#427491')
    box(0,2.05,0,1.396,1.29,2.45,'#385465')
    for(let x of [-.706,.706])for(let z of [-1.24,0,1.24])box(x,2,z,.061,1.41,.055,silver)
    for(let y of [1.43,2.688])box(0,y,0,1.537,.091,2.63,silver)
    box(0,2.86,0,1.747,.273,2.859,'#61737c')
    for(let j=0;j<8;j++){
      const a=j*pi/8,b=a+pi/8
      const pt=(t,z)=>[.855*cos(t),2.94+.39*sin(t),z]
      quad(pt(a,1.41),pt(a,-1.41),pt(b,-1.41),pt(b,1.41),'#79888f')
      for(const z of [-1.41,1.41])beam(pt(a,z),pt(b,z),.044,silver)
    }
  })
}

export function mainGate(api){
  const {frame,box,block,prism,group}=api
  group('正门 · 迎龙路入口')
  frame(gateStation,0,-pi/2,()=>{
    block(0,0,20,13);block(12,-2,10,12)
    // Support the flared entrance apron and left wing beyond the narrow map
    // outline without shifting the imported campus boundary or the main road.
    const apron=[[-16,-4.81],[-7,-6.3],[17.22,-6.3],[17.22,4.85],[10.58,6.35],[-13.87,6.35],[-16,4.27]]
    prism(apron,-12.6,-10.91,'#809991')
    prism(apron,-10.91,-10.29,'#f2ddac')
    prism(apron,-10.29,-1.28,'#e4deca')
    prism(apron,-1.28,.15,'#b0a496')
    prism([[-16,-4.81],[-7,-6.3],[-5.22,-6.3],[-5.22,2.21],[-6.39,3.83],[-14.57,5.41],[-16,4.27]],.14,.26,'#b58b72')
    prism([[5.22,-6.3],[17.22,-6.3],[17.22,4.85],[10.69,5.12],[5.22,1.23]],.14,.222,'#bcb3a4')
    box(0,.164,.038,10.56,.016,.115,'#827e76')
    box(0,.174,.038,10.56,.014,.036,silver)
    group('正门 · 校名碑与门房')
    block(-9.9,-1.47,9.18,4.84);block(7.71,-1.73,5.12,4.97)
    monument(api)
    guardhouses(api)
    garden(api)
    group('正门 · 伸缩门与校内道闸')
    slidingGate(api,5.041,.038,21,.292,-1)
    slidingGate(api,-7.69,.68,8,.127,1)
    checkpoint(api)
  })
}
