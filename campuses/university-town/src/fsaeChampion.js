import {skirtDecal,trophy} from './fsaeHonours.js'
import {coach,roster} from './basketballTeam.js'

export const championRed=0xb80f2b
const red='#'+championRed.toString(16),dark='#74021c',darker='#530519',ice='#f5f5f3',gold='#d4af37',carbon='#151518'
const numfont='Impact, "Arial Black", sans-serif',scriptCN='"PingFang SC", "Microsoft YaHei", sans-serif'

// Artwork uses the same atlas coordinates as 07. Each side needs its own
// reading order, even though the geometry and stripe paths are mirrored.
export function drawChampion(c,panels,panel,seal,signature){
  const path=(p,ink)=>{c.fillStyle=ink;c.fill(new Path2D(p))}
  const line=(p,ink,w)=>{c.strokeStyle=ink;c.lineWidth=w;c.stroke(new Path2D(p))}
  const block=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  let reverse=false
  function type(str,x,y,w,h,col,font=numfont,shear=-.14,outline=false){
    c.save();c.translate(x,y);c.scale(reverse?-1:1,1);c.transform(1,0,shear,1,0,0)
    c.font='bold 100px '+font;c.textAlign='center';c.textBaseline='alphabetic'
    // Scale the ink, not the line box, so names fit below their numbers
    // even when the device substitutes a different Chinese font.
    const m=c.measureText(str),height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
    c.scale(w/m.width,h/height)
    const off=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5
    if(outline){
      c.lineJoin='round'
      c.strokeStyle=gold;c.lineWidth=8;c.strokeText(str,0,off)
      c.strokeStyle=darker;c.lineWidth=4;c.strokeText(str,0,off)
    }
    c.fillStyle=col;c.fillText(str,0,off);c.restore()
  }
  function star(x,y,r){
    c.save();c.translate(x,y);c.fillStyle=gold;c.beginPath()
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,t=j%2?r*.42:r
      c.lineTo(t*Math.sin(a),-t*Math.cos(a))
    }
    c.closePath();c.fill();c.restore()
  }
  function badge(x,y,w,h){
    if(!seal)return
    c.save();c.translate(x,y);c.scale((reverse?-1:1)*w,h)
    c.beginPath();c.arc(0,0,.5,0,Math.PI*2);c.clip()
    c.drawImage(seal,-.505,-.505,1.01,1.01);c.restore()
  }
  function basketball(x,y,r,col,wd){
    c.save();c.translate(x,y);c.rotate(-.42);c.scale(r/100,r/100)
    line('M100 0A100 100 0 1 0 -100 0A100 100 0 1 0 100 0M-100 0H100 M0 -100 V100 M-58 -81 C-23 -52 -23 52 -58 81M58 -81 C23 -52 23 52 58 81',col,wd)
    c.restore()
  }
  for(const i of [0,1]){
    reverse=!!i
    panel(panels.fin[i],(w,h)=>{
      block(-4,-4,w+8,h+8,carbon)
      path('M-5 -5H610V290Q430 462 -5 476Z',red)
      basketball(504,116,301,'#94051d',3.2)
      basketball(504,116,302,'#ec294443',1)
      path('M-4 405 Q381 424 612 208 V289 Q401 462 -4 457Z',ice)
      path('M-4 467 Q392 475 610 304 V315 Q365 514 -4 467Z',gold)
      path('M-4 505 Q231 497 385 441 Q255 508 -4 521Z',red)
      line('M-5 17H610',gold,4)
      star(74,86,37);type('GDUT',213,85,187,52,ice,'"Arial Black", Arial, sans-serif',-.19)
      type('989',288,242,451,183,ice,numfont,-.2,true)
      type('C U B A L    /    2 0 2 3',161,363,224,16,ice,'"Arial Black", Arial, sans-serif',-.17)
    })
    panel(panels.front[i],(w,h)=>{
      block(-4,-4,w+8,h+8,carbon)
      path('M-5 -4H390L206 82L-5 135Z',red)
      path('M-5 133Q234 117 338 -5H375Q241 145 -5 149Z',ice)
      path('M-5 159Q224 147 371 -5H380Q244 162 -5 159Z',gold)
      badge(48,66,48,96);type('GDUT',145,63,111,55,ice,'"Arial Black", Arial, sans-serif',-.15)
    })
    panel(panels.hull[i],(w,h)=>{
      block(-4,-4,w+8,h+8,red)
      path('M-4 195L744 72L30 259Z',dark)
      path('M-5 317L480 149L280 277L655 150L502 337L2040 99V385H-4Z',dark)
      path('M-5 315Q250 334 489 254L420 382 H-5 Z M1345 210L2040 133V390H1422Z',carbon)
      path('M-5 282 Q368 301 690 146 L514 259 L661 218 Q418 370 -5 327Z',ice)
      path('M-5 340Q390 375 712 205 Q398 396 -5 350Z',gold)
      path('M579 200 Q1047 19 1396 52 Q1693 81 2039 -5 V65 Q1688 129 1405 85 Q1007 37 579 200Z',ice)
      path('M760 124Q1031 19 1402 39Q1672 64 2038 -5 Q1587 62 1396 46Q1061 27 760 124Z',gold)
      if(signature){
        c.save();c.translate(362,111);c.scale(reverse?-1:1,1)
        c.drawImage(signature,-167,-60,334,120);c.restore()
      }else type('广东工业大学',362,111,333,93,ice,scriptCN,0)
      type('G U A N G D O N G    U N I V E R S I T Y    O F    T E C H N O L O G Y',345,186,292,14,ice,'"Arial"',0)
      const cabX=x=>reverse?2350-x:x
      type('主教练',cabX(922),124,84,21,'#ffda72',scriptCN,-.06)
      type(coach,cabX(1038),124,112,27,ice,scriptCN,-.06)
      star(cabX(1135),124,17)
      type('2023.06.18',cabX(1250),124,155,25,ice,'"DIN Alternate", Arial, sans-serif',-.12)
      type('/',cabX(1350),124,14,27,'#ffda72','"DIN Alternate", Arial, sans-serif',-.12)
      type('87–83',cabX(1425),reverse?131:124,98,27,ice,'"DIN Alternate", Arial, sans-serif',-.12)
      for(let j=0;j<4;j++)path('M'+(1430+j*32)+' -4 l-49 84 h15l49 -84Z',j===3?gold:dark)
    })
    panel(panels.pod[i],(w,h)=>{
      block(-4,-4,w+8,h+8,red)
      path('M-5 242L975 34L1008 324H-5Z',dark)
      path('M-4 209L650 119L582 315H-5Z','#990420')
      path('M-4 -4H976V10Q380 73 -5 25Z',ice)
      line('M-4 37Q290 70 689 43',gold,5)
      path('M-4 226Q237 266 738 229L709 253L-4 300Z',ice)
      path('M-4 247Q260 278 738 242L700 300H-4Z',carbon)
      line('M-4 259Q299 294 638 257',gold,6)
      // Keep both rows ahead of the triangular deflector and behind the front tyre.
      roster.forEach(([num,name],j)=>{
        const k=reverse?5-j%6:j%6,row=Math.floor(j/6)
        const x=112+k*90+9*row
        const y=88+row*81+Math.sin(k/5*Math.PI)*3
        type(String(num),x,y,num<10?(num===1?18:29):51,39,'#ffdb73',numfont,-.16)
        type(name,x-3,y+33,75,19,ice,scriptCN,0)
      })
    })
    panel(panels.vane[i],(w,h)=>{
      block(-4,-4,w+8,h+8,carbon)
      path('M-5 -5H390V35 Q261 16 117 380H-5Z',red)
      path('M336 -4H391V27 Q261 18 128 370H80Q227 48 336 -4Z',ice)
      line('M111 376Q240 41 390 43',gold,5)
      basketball(274,185,63,gold,7)
      skirtDecal(c,reverse)
    })
  }
  reverse=false
  panel(panels.hood,(w,h)=>{
    block(-4,-4,w+8,h+8,red)
    c.translate(956,161);c.rotate(Math.PI/2)
    for(const s of [-1,1]){
      c.save();c.scale(s,1)
      path('M161 13L137 343L155 745L164 923Z',gold)
      path('M163 161L147 343L163 671Z',ice);c.restore()
    }
    badge(0,99,135,82)
    type('989',0,317,259,178,ice,numfont,-.13,true)
    type('G D U T',0,465,176,23,ice,'"Arial Black", Arial, sans-serif',-.1)
    star(0,597,48)
    type('1 1 8 4 5',0,681,102,15,ice,numfont,0)
    path('M-165 690L0 784L165 690V753L0 815L-165 753Z',ice)
    path('M-165 770L0 834L165 770V784L0 845L-165 784Z',gold)
  })
  panel(panels.wing,(w,h)=>{
    // The chase camera sees mainly the trailing edge of the upper blade.
    block(-4,-4,w+8,h+8,carbon)
    path('M555 -4H1060V326H433Z',red)
    path('M534 -4H544L422 326H412Z',gold)
    type('GDUT',194,119,310,123,ice,'"Arial Black", Arial, sans-serif',-.18)
    trophy(c,424,106)
    type('989',789,130,397,193,ice,numfont,-.17,true)
  })
}
