import * as T from 'three'
import {paint} from './materials.js'

// 廣工西四食堂, drawn on a 100-unit grid. Each arch meets the left
// stroke below its tip. The two inner strokes end separately above the base.
const west='M6 7 H94 M40 7 V76 M60 7 V76 '+
  'M21 21 C15 48 5 94 50 94 C77 94 85 79 85 60 Q85 29 53 29 Q30 29 18 38'
const four='M40 17 V74 M60 17 V74 '+
  'M18 7 C12 42 4 94 50 94 C79 94 86 75 86 53 Q86 16 51 16 Q29 16 16 24'
const glyphs=[
  'M51 2 L57 10 M6 12 H94 M12 12 V96 M22 29 H92 M40 19 V43 H74 V19 M21 46 H94 M57 46 V83 M57 55 C16 55 16 84 57 84 C98 84 98 55 57 55 M29 69 H85 M40 84 L31 97 M74 84 L83 97',
  'M13 12 H87 M50 12 V88 M8 88 H92',
  west,
  four,
  'M5 39 L50 6 L95 39 M46 22 L54 32 M25 92 V39 H62 C86 39 86 65 62 65 H25 M25 52 H70 M25 92 L43 86 M44 65 L87 96 M65 79 L85 65',
  'M23 9 L33 23 M50 2 V25 M77 9 L67 23 M12 46 V28 H71 Q88 28 88 46 M50 39 C19 39 19 65 50 65 C81 65 81 39 50 39 M50 65 V93 M17 77 H83 M9 94 H91'
]

function panel(group,name,y,z,w,h,res,draw){
  if(typeof document==='undefined')return
  const map=paint(res,Math.round(res*h/w),draw)
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  mesh.name=name
  mesh.rotation.y=Math.PI
  mesh.position.set(0,y,z)
  group.add(mesh)
}

function raised(c,path,width,face,edge){
  c.lineWidth=width
  c.lineJoin='round'
  c.strokeStyle=edge
  for(let i=5;i>0;i-=.25){
    c.save()
    c.translate(-i,i*.85)
    c.stroke(path)
    c.restore()
  }
  c.strokeStyle=face
  c.stroke(path)
}

export function fourthDiningEntrance(k,n){
  const {box,group,sign}=k,cream=0xf7e2b5,black=0x302e30
  box(cream,0,3.36,n-.241,8.95,.74,.26)
  panel(group,'廣工西四食堂',3.345,n-.383,3.92,.645,2048,(c,w,h)=>{
    c.scale(w/752,h/120)
    glyphs.forEach((path,i)=>{
      c.save()
      c.translate(15+i*126,8)
      c.scale(.9,1)
      raised(c,new Path2D(path),i===0?7.6:10,'#e1efff','#162038')
      c.restore()
    })
  })
  box(black,0,2.766,n-.156,1.64,.63,.092)
  for(const y of [2.47,3.04])box(black,0,y,n-.156,7.82,.076,.095)
  box(cream,0,2.766,n-.214,1.56,.56,.04)
  panel(group,'入口 · Entrance',2.766,n-.241,1.5,.55,768,(c,w,h)=>{
    c.scale(w/300,h/110)
    raised(c,new Path2D('M84 12 Q97 46 132 76 M95 36 Q88 55 60 76 M171 14 H235 V75 H171 Z'),9,'#fffef1','#554631')
    c.font='bold 11px sans-serif'
    c.textAlign='center'
    c.fillStyle='#59452d'
    Array.from('|Entrance|').forEach((letter,i)=>c.fillText(letter,60+i*20,99))
  })
  for(const side of [-1,1]){
    box(cream,side*4.16,1.65,n-.229,.63,2.93,.28)
    box(black,side*2.27,2.72,n-.19,.16,.55,.095)
  }
  sign(-2.99,2.04,n+.13,1.35,.68,Math.PI,'手工鲜包','现做现卖','#ffe6bb','#ac2025',.54)
}
