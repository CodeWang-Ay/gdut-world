import {hallWest} from './teachingShift.js'
import {inside} from './campusPlan.js'

// The upper apron spans the two galleries. South of the trees the paving
// narrows along 工四 and ends on an arc concentric with the stone inlays.
const west=1255,north=669,x=(west+hallWest)/2+1,z=707,rim=69.4
export const lectureSouth=z+rim
export const lecturePlaza=[
  [west,north],[hallWest,north],[hallWest,698],[1321,703],[1313,709],
  [1308,715],[1305,722],[1304,730],[1304,766],[1303.6,770],[1302.3,773.4],
  ...Array.from({length:21},(_,i)=>{
    const dx=10-2*i
    return [x+dx,z+Math.sqrt(rim*rim-dx*dx)]
  }),
  [1257.8,767.8],[1256.1,765.6],[west,762.5]
]

export function onLecturePlaza(u,v){
  return u>=west&&u<=hallWest&&v>=north&&v<=lectureSouth&&inside(u,v,lecturePlaza)
}

// Draw in metres on both the campus map and the high-resolution floor.
// Only the inner rings wrap back towards the stairs.
export function paintLecturePlaza(c){
  c.save()
  c.fillStyle='#dbd1b8'
  c.fillRect(west,north,hallWest-west,lectureSouth-north)
  c.translate(x,z)
  for(let i=0;i<20;i++){
    c.rotate(Math.PI/10)
    c.fillStyle=i%5?'#ae957043':'#b19a7877'
    c.fillRect(1.15,-.06,rim-1.15,.12)
  }
  for(let i=1;i<=7;i++){
    const r=i*9.25
    c.beginPath()
    c.arc(0,0,r,0,i<=3?2*Math.PI:Math.PI)
    c.strokeStyle='#e9ddc1';c.lineWidth=1.42;c.stroke()
    c.strokeStyle='#ac8866';c.lineWidth=1.04;c.stroke()
    c.strokeStyle='#c4a47e';c.lineWidth=.78;c.stroke()
  }
  c.fillStyle='#b2916f'
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2)
    c.fillRect(8.25,-1,2,2)
  }
  c.beginPath();c.arc(0,0,1.15,0,2*Math.PI)
  c.fillStyle='#e6dbc0';c.fill()
  c.strokeStyle='#b29570';c.lineWidth=.23;c.stroke()
  c.restore()
}
