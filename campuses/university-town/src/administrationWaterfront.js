import * as T from 'three'
import {landmarkLights} from './landmarkLights.js'
import {axes,flowerRoom,lakeDoor,lakeSuites} from './administrationPlan.js'

// West landing, the open breezeway at bay 5 and the recessed entrance
// at bay 8 all meet the same promenade, 79 cm above the road datum.
export const waterfront={
  west:-27,east:axes[7],wall:15.9,back:11.53,lip:19.96,level:.79,well:6.93,passage:[axes[4],axes[5]],
  walkEnd:35.72,pierX:[axes[0],axes[2],axes[4],axes[5],axes[6],axes[7],axes[8]],pierZ:-flowerRoom.back,diameter:1.41
}

export function buildAdministrationWaterfront(kit,addPane,group){
  const {west,east,wall,lip,level,well,passage,back}=waterfront
  const {box,collar,side,panes,clad,bush}=kit
  const south=side(0),north=side(Math.PI),road=side(Math.PI/2),bridge=side(-Math.PI/2)
  const stone=0xe1d6c6,trim=0xf2ece0,frame=0x253037
  const head=3.86,h=head-level,mid=(head+level)/2
  // The visible paving and rail around this structural deck are in lakeCourts.
  box(stone,(west+east)/2,level-.168,(lip+well)/2,east-west,.304,lip-well)
  box(0xa89c8e,(west+east)/2,level-.34,(lip+well)/2,east-west-.15,.056,lip-well-.15)
  clad.paving(west,east,well,back,level,.71,.85)
  for(let x=west+2.22;x<east;x+=4.44){
    for(const z of [well+.65,lip-.53]){
      collar(0xd4c8b5,x,.04,z,.72,1,.72)
      collar(0x998e7c,x,.087,z,.74,.15,.74)
    }
  }
  function bay(face,from,to,d,count){
    const center=(from+to)/2,w=to-from
    if(face===south)addPane(center,mid,d,w,h)
    else face.panel(clad,center,mid,d+.012,w,h,w/5.12,1.08)
    const width=w-.61,height=h-.47,y=mid+.063
    face.panel(panes,center,y,d+.039,width,height,count/24,1.56)
    for(let j=0;j<=count;j++){
      const t=center+width*(j/count-.5)
      face.piece(frame,t,y,d+.076,j===0||j===count ? .118 : .077,height,.095)
    }
    for(const row of [-.5,-.19,.205,.5])
      face.piece(frame,center,y+row*height,d+.09,width,.076,.097)
    face.piece(trim,center,y-height/2-.09,d+.11,width+.22,.15,.29)
    face.piece(0x8d8478,center,y+height/2+.089,d+.07,width+.22,.11,.24)
  }
  for(const run of lakeSuites(1)){
    const a=run[0],b=run.at(-1)
    for(let i=1;i<run.length;i++){
      bay(south,run[i-1],run[i],wall,8)
      const x=(run[i-1]+run[i])/2
      box(0x84796c,x,head-.125,wall+1.69,1.48,.075,.45)
      box(0xfff3d4,x,head-.17,wall+1.69,1.38,.038,.35)
    }
    for(const x of run)south.piece(stone,x,mid,wall+.085,.49,h,.39)
    // The north face is split around each individual corridor door.
    bay(road,-wall,-back,b,5)
    bay(bridge,back,wall,-a,5)
  }
  // The flower bridge opens to the west door and continues under bays 1–2.
  const jamb=10.05
  bridge.panel(panes,jamb,head-.335,-west+.084,2.33,.62,4/24,1.13)
  bridge.piece(frame,jamb,head-.67,-west+.112,2.49,.092,.09)
  for(const s of [-1,1]){
    bridge.piece(frame,jamb+s*1.187,mid,-west+.112,.072,h,.082)
    bridge.piece(stone,jamb+s*1.36,mid,-west+.09,.21,h,.26)
  }
  north.guard(-passage[1],-passage[0],-well-.19,level)
  box(stone,(west+axes[2])/2,mid,back,axes[2]-west,h,.18)
  // Fixed glass, brass pulls and a continuous transom flank the clear opening.
  const {x,z,half}=lakeDoor
  const lights=landmarkLights(group,'行政楼 · 临湖门厅夜灯')
  // The entrance sidelights and transom have their own lamps. Exclude
  // those three panels from the office lights by giving them zero rooms.
  for(const s of [-1,1]){
    box(frame,x+s*(half+.08),mid,z,.16,h,.24)
    const u=x+s*(half+.94)
    box(0x253f43,u,mid,z,1.74,h,.22)
    south.panel(panes,u,mid,z+.118,1.53,h-.24,2/24,.78,0)
    box(frame,u,mid,z+.148,.048,h-.2,.065)
    for(const v of [level+.61,level+1.82])box(frame,u,v,z+.148,1.56,.046,.065)
    // Light shines through the glass only, behind the dark mullions.
    for(const dx of [-.38,.38])for(const [v,height] of [[.36,.45],[1.21,1.13],[2.15,.58],[2.76,.38]])
      lights.bar(0x949582,u+dx,level+v,z+.129,.697,height,.009)
    box(0xc99249,x+s*(half+.19),level+1.15,z+.2,.047,.8,.08)
    const p=x+2.54*s
    collar(0x99785c,p,level+.32,z+1.05,.75,.64,.75)
    collar(trim,p,level+.63,z+1.05,.81,.085,.81)
    for(let i=0;i<16;i++)bush(i%2?0x406435:0x7b9238,p+.35*Math.sin(i*2.4),
      level+1.04+i%4*.074,z+1.05+.35*Math.cos(i*2.4),.61,.78,.61)
  }
  box(frame,x,head-.29,z,half*2,.56,.124)
  south.panel(panes,x,head-.29,z+.068,half*2-.04,.446,4/24,1.12,0)
  for(const u of [-half/2,0,half/2])box(frame,x+u,head-.29,z+.086,.052,.48,.052)
  box(frame,x,head-.55,z+.082,6.64,.093,.11)
  for(let i=0;i<4;i++)lights.bar(0x92937f,x+half*(i-1.5)/2,head-.29,z+.078,half/2-.07,.425,.008)
  // The small English name is fixed directly to the recessed 2F beam.
  const map=kit.texture(1024,104,(c,w,h)=>{
    c.font='bold 76px Arial,sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#135877'
    c.fillText('Administration Building',w/2,h/2+4,w-25)
  })
  if(map){
    const name=new T.Mesh(new T.PlaneGeometry(4.16,.42),
      new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}))
    name.name='行政楼 · 临湖门头英文'
    name.position.set(x,head+.365,z+.009)
    group.add(name)
  }
  for(const v of [z-.31,z-2.43]){
    box(0xacb3ae,x,head-.135,v,3.4,.07,.238)
    box(0xfff8e6,x,head-.18,v,3.31,.031,.19)
    lights.bar(0xfff9e5,x,head-.2,v,3.31,.024,.19)
    lights.head(x,head-.23,v,.84,0xfff8ee)
    lights.pool(x,level+.044,v,3.47,4.22,0xffeed2,.32)
  }
  lights.finish()
  box(0x495656,x,level+.018,z+.57,3.5,.036,1.04)
}
