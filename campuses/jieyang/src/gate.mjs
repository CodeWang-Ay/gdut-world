// Local +z faces Daxue Road. The two carriageways are separate portals.
import {lettering} from './gate-lettering.mjs'

const white='#f3f2ec',silver='#abb3b2',joint='#656766'
const road=36.6,roof=5.40
const sides=[-1,1]

function portal({box,rod,poly,walls,block},x,w,central=false) {
  const h=w/2,d=3.05
  const outline=[[x-h,-d],[x+h,-d],[x+h,d],[x-h,d]]
  const holes=central?[Array.from({length:96},(_,i)=>{
    const a=-i*Math.PI/48
    return [6.78*Math.cos(a),2.44*Math.sin(a)]
  })]:[]
  // Keep the opening through both skins, including the inner fascia.
  poly(outline,roof,'#edeae0',holes)
  poly(outline,roof+.54,'#eeeae0',holes)
  walls(outline,roof,roof+.54,white)
  if(central)walls(holes[0],roof,roof+.54,'#f4f5f3')
  for(const face of sides){
    const z=face*(d+.012)
    box(x,roof+.14,z,w-.35,.07,.034,joint)
    box(x,roof+.21,z,w-.31,.025,.047,'#f9fcfa')
  }
  for(const side of sides) {
    const end=x+side*(h-.28)
    box(end,(roof+.10)/2,0,.56,roof-.10,d*2,white)
    block(end,0,.56,d*2)
    for(const face of sides){
      // Fine horizontal reveal returns down both edges.
      const z=face*(d+.012)
      box(end-side*.136,(roof+.29)/2,z,.101,roof+.09,.034,joint)
      box(end-side*.20,(roof+.28)/2,z,.028,roof+.14,.04,'#f9fcfa')
    }
  }
  if(!central)return
  for(const s of sides) {
    // The innermost pair of columns supports the ends of the opening.
    // The next bays alternate between front and back.
    for(const z of [-1.82,1.82]){
      for(const dx of z>0?[7,13,19]:[7,10,16,22]){
        const u=dx*s
        rod(u,(roof+.1)/2,z,.212,roof-.1,'#e2e2db',20)
        rod(u,.181,z,.235,.09,silver,20)
        rod(u,roof-.049,z,.22,.098,'#d5d6cf',20,.26)
      }
    }
    // Slim roof perimeter conductor with brackets, visible against the sky.
    const v=s*2.93
    box(0,roof+.73,v,w-.31,.021,.021,silver)
    for(let i=-20;i<=20;i++)box(i*1.32,roof+.63,v,.014,.20,.014,silver)
  }
}

function inscription(api) {
  const {group,box,beam,quad,block}=api
  group('校区北门 · 题字墙与银色校名')
  // Gently battered stone with a low, darker plinth.
  const bottom=.32,top=1.69,front=h=>-1.45-(h-bottom)*.273
  box(0,.236,-2.04,10.68,.168,1.20,'#adb0a5')
  const section=h=>[[-5.32,h,front(h)],[5.32,h,front(h)],[5.32,h,-2.62],[-5.32,h,-2.62]]
  const low=section(bottom),high=section(top)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    quad(low[i],low[j],high[j],high[i],i===0?'#fffdf6':'#d2d1ca')
  }
  quad(...high,'#e3e2db')
  block(0,-2.04,10.64,1.2)
  lettering(api,1.065,front,1.01)
  box(0,.157,-.61,11.21,.018,.215,'#ece9da')
  for(let i=-2.5;i<=2.5;i++){
    const x=i*1.88
    box(x,.18,-.86,.18,.042,.16,joint)
    const a=[x,.235,-.797],b=[x,.29,-.904]
    beam(a,b,.066,'#263338',10,.079)
    beam(b,[x,.30,-.924],.062,'#f9f3d8',10)
  }
}

function foldingGate({box,beam,block},u,v) {
  const n=Math.ceil(Math.abs(v-u)/.44),step=(v-u)/n,z=-3.38
  block((u+v)/2,z,Math.abs(v-u),.45)
  box(v,.727,z,.22,1.19,.44,'#657172')
  box(v,1.079,z+.227,.182,.135,.02,'#303b41')
  for(let i=0;i<=n;i++){
    const x=u+i*step
    for(const side of sides){
      const t=z+side*.17
      box(x,.8,t,.035,1.07,.036,'#d6d7d3')
      box(x,.217,t,.079,.14,.063,'#333d42')
      box(x,1.304,t,.064,.071,.061,'#979f9f')
      if(i<n)for(const sign of sides){
        const a=t+.021*sign,dx=sign>0?step:0
        beam([x+dx,.37,a],[x+step-dx,1.27,a],.019,sign>0?'#dddedb':silver,4)
      }
    }
    box(x,1.323,z,.049,.037,.361,'#b4bbbb')
    box(x,.747,z,.03,.03,.384,silver)
  }
}

function planting({box,rod},x,z,w,d) {
  box(x,.16,z,w,.146,d,'#566d38')
  for(let i=0;i<Math.ceil(w/.65);i++)for(let j=0;j<Math.ceil(d/.67);j++){
    const a=x-w/2+.35+i*.65+.08*Math.sin(i*3.27+j*1.2)
    const b=z-d/2+.35+j*.67+.09*Math.cos(i*7.12+j*4.5)
    const h=.35+.124*Math.cos(i*2.7+j*8)
    const color=j>1&&j<d/.67-4?['#32572e','#4f692e','#3d632e']:['#a18e46','#93823d','#7a882f']
    rod(a,.19+h/2,b,.49,h,color[(i+j*2)%3],5,.37)
  }
}

function lane({box,rod,beam,path,block},x) {
  const edge='#f2f3eb'
  // Paint converges to the tip of the central refuge, leaving both lanes clear.
  for(const s of sides){
    const z=s*3.1
    path([[x-.875,z],[x,z+s*9.4],[x+.875,z]],.114,.137,edge)
    for(let i=0;i<5;i++){
      const w=.82-i*.135,b=z+s*i*1.56
      path([[x-w,b],[x,b+s*.82],[x+w,b]],.21,.14,edge)
    }
  }
  box(x,.203,0,1.51,.22,6.2,'#b6b7af')
  box(x,.31,0,1.36,.052,5.92,'#ced1c8')
  block(x,0,1.52,6.2)
  // Paired access consoles, sensors and raised barrier arms.
  for(const s of sides){
    const u=x+.426*s,z=1.31*s
    box(u,.864,z,.355,1.057,.42,'#526064')
    box(u,1.21,z,.37,.261,.433,'#24343a')
    box(u,1.219,z+.22*s,.18,.052,.016,'#8ad9a5')
    box(u,1.407,z,.40,.053,.45,silver)
    rod(u,1.191,z+.69*s,.041,1.72,silver,8)
    box(u,2.054,z+.72*s,.17,.167,.35,white)
    box(u,2.045,z+.905*s,.133,.113,.041,'#28343c')
    for(let i=0;i<9;i++){
      const pt=k=>[u+s*(.105+.031*k),1.23+k*.343,z]
      beam(pt(i),pt(i+1),.05,i%2?edge:'#c0553c',4)
    }
  }
}

export function gate(api) {
  const {group,box}=api
  group('校区北门 · 椭圆天窗与车行门廊')
  portal(api,0,54.6,true)
  for(const s of sides)portal(api,s*road,12.6)
  group('校区北门 · 前庭与伸缩门')
  box(0,.125,1.23,23.72,.055,7.8,'#889e51')
  // On the campus side of the inscription, the aerial photographs show
  // a recessed paved apron with a low three-sided rail and a planted edge.
  box(0,.117,-8.75,13.4,.052,8.72,'#d8d9d3')
  function railing(x,z,length,a){
    api.frame(x,z,a,()=>{
      box(0,.22,0,length,.18,.22,'#c7c7ba')
      for(let h of [.39,1.14])box(0,h,0,length,.057,.061,'#909d9e')
      const n=Math.ceil(length/.115)
      for(let i=0;i<=n;i++){
        const w=i%12?.024:.061
        box((i/n-.5)*length,.724,0,w,.84,w,'#84918d')
      }
    })
  }
  railing(0,-13.07,13.4,0)
  planting(api,0,-13.88,13.45,1.19)
  for(const s of sides){
    railing(6.66*s,-11.12,3.9,Math.PI/2)
    box(s*7.38,.376,-9.06,.96,.55,1.38,'#cbcabe')
    planting(api,s*28.21,.63,8.06,15.19)
    planting(api,s*42,-.15,1.69,11.18)
    foldingGate(api,5.2*s,11.72*s)
    foldingGate(api,24.07*s,19.27*s)
  }
  group('校区北门 · 车辆出入')
  for(const s of sides)lane(api,s*road)
  inscription(api)
}
