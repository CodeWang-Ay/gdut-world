import * as T from 'three'
import {randomSource,stone} from './materials.js'
import {first,kfcSteps,treadHeight,lowerStepPoint} from './canteenPlan.js'

const {low,left,right,back,bend,turn,outer,paving,landing}=kfcSteps

// Both flights start on one continuous paved walk. Its outside edge returns
// behind the bike row, leaving room for the planting beside the east stairs.
export function buildKfcSteps(group,kit,tiles,glass,block){
  const {out,pole,card}=kit
  const pavingStone=new T.MeshLambertMaterial({map:stone('#d9d4c7',10,.093)})
  function pavement(name,y,outline){
    const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
    const geo=new T.ShapeGeometry(shape)
    const uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3.6,uv.getY(i)/3.6)
    const slab=new T.Mesh(geo.rotateX(-Math.PI/2),pavingStone)
    slab.name='一饭 · '+name
    slab.position.y=y
    slab.receiveShadow=true
    group.add(slab)
  }
  const topLeft=lowerStepPoint(0,low.width),topRight=lowerStepPoint(0,0)
  const footLeft=lowerStepPoint(low.foot,low.width),footRight=lowerStepPoint(low.foot,0)
  const front=topLeft[1]
  pavement('单车停放区',paving,[footLeft,footRight,[30.35,back],[30.35,6.5],[footLeft[0],6.5]])
  pavement('转角步道',landing,[
    [left.foot,0],[left.foot,front],topLeft,topRight,footRight,
    [bend,back],[outer,turn],[outer,right.foot],[right.edge,right.foot],
    [right.edge,right.top],[15,right.top],[15,0]
  ])
  pavement('东侧门廊',first-.004,[[right.edge,-12],[outer,-12],[outer,right.top],[right.edge,right.top]])
  out(0xb8ac9b,(right.edge+outer)/2,.59,(right.top-12)/2,outer-right.edge,1.18,12+right.top)
  // Riser faces and anti-slip edging follow the same cuts as the walking surface.
  function flight(plan,a,b){
    const dark=plan===low,alongZ=plan===right
    const run=(plan.foot-plan.top)/plan.count
    for(let i=0;i<plan.count;i++){
      const y=treadHeight(plan,i),t=plan.foot-run*(i+.5),mid=(a+b)/2
      function strip(col,height,h,d,offset=0){
        if(dark){
          const [x,z]=lowerStepPoint(t+offset,mid)
          out(col,x,height,z,d,h,b-a,-low.angle)
        }else if(alongZ)out(col,mid,height,t+offset,b-a,h,d)
        else out(col,t+offset,height,mid,d,h,b-a)
      }
      strip(dark?0x423e3b:0x8b8982,(y-.034)/2,y-.034,run)
      strip(dark?0x696661:0xcac8c0,y-.017,.034,run+.014,.007)
      strip(dark?0xc1b9a8:0x776f65,y+.002,.004,.023,run/2-.028)
    }
  }
  flight(low,0,low.width)
  flight(left,0,left.edge)
  flight(right,right.edge,outer)

  // World-scale grout lines continue across the sloping and level wall sections.
  const vertices=[],uvs=[]
  function wall(x,z,u,v,h,end=h,width=.22){
    const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
    const yaw=Math.atan2(-dz,dx),slope=Math.atan2(end-h,length)
    const section=(t,w,y)=>[x+dx*t-dz*w,y,z+dz*t+dx*w]
    const half=width/2
    function face(a,b,topA,topB,span){
      for(const [p,f,y] of [[a,0,0],[b,span,0],[a,0,topA],[a,0,topA],[b,span,0],[b,span,topB]]){
        vertices.push(p[0],y,p[2])
        uvs.push(f/1.6,y/1.2)
      }
    }
    for(const w of [-half,half])face(section(0,w,0),section(length,w,0),h,end,length)
    for(const [t,y] of [[0,h],[length,end]])face(section(t,-half,0),section(t,half,0),y,y,width)
    out(0xdcd6c8,(x+u)/2,(h+end)/2+.012,(z+v)/2,Math.hypot(length,end-h)+.015,.04,width+.025,yaw,0,slope)
    // Short boxes keep the diagonal return from blocking the middle of the walk.
    const n=dx&&dz?Math.ceil(length/.25):1
    for(let i=0;i<n;i++){
      const [cx,,cz]=section(length*(i+.5)/n,0,0)
      block(cx,cz,Math.abs(dx)*length/n+Math.abs(dz)*width,Math.abs(dz)*length/n+Math.abs(dx)*width)
    }
  }
  // Wide planter on the umbrella side, stepping down to the cheek of the three dark steps.
  const planter=(6.5+left.edge)/2,trim=front+.16
  wall(left.top,planter,left.foot,planter,1.8,1.8,6.5-left.edge)
  wall(left.foot,trim,topLeft[0],trim,1.18,1.18,.32)
  wall(...lowerStepPoint(0,low.width+.16),...lowerStepPoint(low.foot,low.width+.16),1.18,.72,.32)
  wall(...topRight,...footRight,.94,.65)
  wall(...footRight,bend,back,.65)
  wall(bend,back,outer,turn,.65,.92)
  wall(outer,turn,outer,right.foot,.92)
  wall(outer,right.foot,outer,right.top,.92,1.58)
  wall(outer,right.top,outer,-12,1.58)
  wall(outer,-12,27,-12,1.58)
  wall(bend,back,30.35,back,.45)
  wall(30.35,back,30.35,0,.45)
  const walls=new T.BufferGeometry()
  walls.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  walls.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  walls.computeVertexNormals()
  const tileSkin=new T.MeshLambertMaterial({map:tiles.map,side:T.DoubleSide})
  const cheeks=new T.Mesh(walls,tileSkin)
  cheeks.name='一饭 · 白瓷砖梯墙'
  cheeks.castShadow=cheeks.receiveShadow=true
  group.add(cheeks)
  const rnd=randomSource(179)
  for(let i=0;i<90;i++){
    const h=.22+rnd()*.29
    out([0x4d6c32,0x426031,0x769344][i%3],14.05+rnd()*(topLeft[0]-14.2),1.2+h*.42,trim-.056+rnd()*.112,
      .29,h,.24,rnd()*2,.7-rnd(),rnd()-.4)
  }
  // Three polished tubes sit above the tiled east wall and return behind the red pier.
  const metal=0xb7c1c1
  function guard(x,z,u,v){
    const length=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x),n=Math.ceil(length/1.25)
    for(let i=0;i<n;i++){
      const px=x+(u-x)*i/n,pz=z+(v-z)*i/n
      pole(metal,px,1.945,pz,.052,.69,.052)
      pole(0x858d90,px,1.632,pz,.111,.055,.111)
    }
    for(const y of [1.81,2.03,2.29]){
      out(metal,(x+u)/2,y,(z+v)/2,length,.045,.049,yaw)
      out(0xf8fbef,(x+u)/2,y+.024,(z+v)/2,length,.007,.05,yaw)
    }
  }
  guard(outer,right.top,outer,-12)
  guard(outer,-12,27,-12)
  // The shopfront terminates at the jamb. Set the dark glass door back
  // on the chord of the remaining bays, keeping its centre open to the aisle.
  const angle=(kfcSteps.bays+16)*Math.PI/64,cs=Math.cos(angle),sn=Math.sin(angle)
  const r=12*Math.cos(Math.PI/2-angle),cx=15+r*sn,cz=-12+r*cs
  const half=12*cs,opening=1.23,frame=0x202b30
  const at=t=>[cx+t*cs,cz-t*sn]
  out(frame,cx,4.06,cz,half*2,.115,.14,angle)
  card(glass,cx,4.91,cz,half*2,1.59,angle)
  for(const side of [-1,1]){
    for(const t of [opening,half]){
      const [x,z]=at(side*t)
      out(frame,x,3.46,z,.083,4.53,.14,angle)
    }
    const [x,z]=at(side*(half+opening)/2)
    card(glass,x,2.61,z,half-opening,2.82,angle)
    out(frame,x,first+.05,z,half-opening,.1,.13,angle)
    out(0x496165,x,2.22,z,half-opening,.075,.06,angle)
    block(x,z,(half-opening)*cs+.12,(half-opening)*sn+.12)
  }
}
