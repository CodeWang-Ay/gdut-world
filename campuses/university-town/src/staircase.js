import * as T from 'three'
import {boxKit,sharedPaint} from './materials.js'
import {FIFTH} from './eastPaths.js'

export function placard(group,text,x,y,z,w,h,background='#1c5960',color='#fff6e0',angle=0){
  const width=768,height=Math.max(90,Math.round(width*h/w))
  const map=sharedPaint(['placard',text,background,color],width,height,(c,W,H)=>{
    c.fillStyle=background;c.fillRect(0,0,W,H)
    c.strokeStyle=color;c.lineWidth=3;c.strokeRect(9,9,W-18,H-18)
    c.fillStyle=color;c.font='bold '+Math.floor(H*.54)+'px "PingFang SC",sans-serif'
    c.textAlign='center';c.textBaseline='middle';c.fillText(text,W*.5,H*.53,W*.86)
  })
  const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  label.position.set(x,y,z);label.rotation.y=angle;label.name=text;group.add(label)
  return label
}

// A hinged leaf leaves the full opening clear. It swings into the room.
export function buildDoor(group,height=FIFTH){
  const pivot=new T.Group()
  pivot.position.set(-.644,height,8.095)
  pivot.name='532 宿舍门'
  const {box:b,line,done}=boxKit(pivot)
  b('#e0dfd2',.644,1.191,0,1.286,2.382,.052)
  for(const s of [-1,1]){
    b('#ecebdd',.644,.76,.032*s,1.1,1.32,.025)
    b('#7d857f',.644,1.9,.033*s,.81,.56,.027)
    b('#abc8bf',.644,1.9,.048*s,.76,.5,.016)
    for(let i=-1;i<2;i++)b('#558082',.644+.19*i,1.9,.058*s,.013,.5,.018)
    b('#d3d5cc',1.116,1.04,.056*s,.076,.244,.03)
    line('#c4c8be',[.958,1.08,.108*s],[1.124,1.08,.108*s],.026)
  }
  done();group.add(pivot)
  return {open:true, set(open){
    this.open=open
    pivot.rotation.y=open?118*Math.PI/180:0
  },pivot}
}
