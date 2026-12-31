import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,sharedPaint} from './materials.js'

const title='广东工业大学计算机学院'
const motto='团结勤奋求是创新'
const atlasSize=2048

function gradient(c,y,h,colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}

function badge(c){
  c.save()
  c.translate(1700,1630)
  c.scale(2.7,2.7)
  c.beginPath();c.arc(0,0,110,0,Math.PI*2)
  c.fillStyle='#067bb9';c.fill()
  c.clip()
  c.beginPath()
  for(let i=0;i<5;i++){
    const angle=i*Math.PI*2/5
    c.lineTo(Math.sin(angle)*110,-Math.cos(angle)*110)
  }
  c.fillStyle='#eeeee3';c.fill()
  c.clip()
  c.lineWidth=.42;c.strokeStyle='#d9dfda'
  for(let i=0;i<21;i++){
    c.beginPath();c.moveTo(-120,i*7-40);c.lineTo(120,82-i*4);c.stroke()
  }
  c.textAlign='center';c.textBaseline='middle'
  const name='GUANGDONG UNIVERSITY OF TECHNOLOGY'
  c.font='900 11px Arial,sans-serif';c.fillStyle=c.strokeStyle='#1169af'
  for(let i=0;i<name.length;i++){
    c.save();c.rotate((i/(name.length-1)-.5)*4.15)
    c.strokeText(name[i],0,-84);c.fillText(name[i],0,-84);c.restore()
  }
  c.translate(0,-10)
  c.fillStyle='#0086c2'
  c.beginPath();c.roundRect(-47,-47,94,94,6);c.fill()
  c.fillStyle=gradient(c,-58,116,['#9de1db','#3bbed2','#064294'])
  c.save();c.rotate(Math.PI/4)
  c.beginPath();c.roundRect(-44,-44,88,88,11);c.fill()
  c.restore()
  for(const [word,y,h,w] of [['SCHOOL OF',-11,8,66],['COMPUTER',0,13,98],['SCIENCE AND',11,8,69],['TECHNOLOGY',20,8,69]]){
    c.save()
    c.font='900 '+h+'px Arial,sans-serif'
    c.scale(w/c.measureText(word).width,1)
    c.lineWidth=1;c.strokeStyle='#13557a';c.fillStyle='#fffcf4'
    c.strokeText(word,0,y);c.fillText(word,0,y)
    c.restore()
  }
  c.fillStyle='#0d2342'
  c.font='bold 21px STKaiti,KaiTi,serif';c.fillText('广东工业大学',0,68,120)
  c.font='900 14px sans-serif';c.fillText('计算机学院',0,92)
  c.restore()
}

// The cut-metal lettering has squared strokes and clipped terminals. Draw it
// on a 100-unit grid so that the contours are identical across system fonts.
const outlines={
  广:'M7 7H51V0H69V7H100V21H25V89Q25 100 16 100H2L0 86H7Z',
  东:'M4 8H23L27 1H45L41 8H100V22H34L24 42H43V28H61V42H96V56H61V91Q61 100 52 100H33L32 87H43V56H5V42L15 22H4Z M16 62H34L26 90Q24 98 16 98H2L0 85H9Z M68 62H86L93 85H99V98H84Q77 98 75 90Z',
  工:'M4 4H96V18H59V85H99V99H1V85H41V18H4Z',
  业:'M1 85H28V76H18Q10 76 9 68L1 14H17L23 61H28V1H45V85H55V1H72V61H77L83 14H99L91 68Q90 76 82 76H72V85H99V99H1Z',
  大:'M1 13H42V1H59V13H99V27H58L52 40H67L91 85H99V99H86Q79 99 76 93L49 46L29 92Q26 99 18 99H2L0 86H12L38 27H1Z',
  学:'M3 2H21L30 19H41L33 2H51L59 19H69L77 2H95L87 19H99V47H95V53L62 70H100V83H58V91Q58 100 48 100H33L30 87H41V83H0V70H41L69 55H8V47H2V19H12Z M19 33V42H82V33Z',
  计:'M2 1H19L22 11H31V24H15Q9 24 7 18Z M1 30H29V85H38V99H21Q12 99 12 90V44H1Z M34 31H60V1H77V31H100V45H77V99H60V45H34Z',
  算:'M0 11H6L10 1H51V11H40L42 15H51L57 1H99V11H87L89 15H99V23H81Q76 23 74 18L71 11H67L64 18Q62 23 57 23H34Q28 23 26 18L23 11H20L16 19Q14 23 9 23H2Z M6 26H96V64Q96 71 89 71H87V76H100V86H87V99H71V86H33V91Q33 99 25 99H4L2 92H16V86H1V76H16V71H6Z M23 34V39H79V34Z M23 46V51H79V46Z M23 58V63H79V58Z M33 71V76H71V71Z',
  机:'M0 8H15V1H30V8H44V22H30V99H15V22H0Z M2 27H12V83Q12 92 2 92H0V80H2Z M34 27H43V87H34Z M48 2H93V85H100V99H86Q77 99 77 90V16H64V90Q64 99 55 99H42L40 86H48Z',
  院:'M0 1H29Q36 1 36 10V37Q36 44 31 46Q39 48 39 56V81Q39 91 30 91H17V99H0Z M17 14V40H21V14Z M17 54V78H22V54Z M41 5H59V0H76V5H97V24H82V18H56V24H41Z M43 29H96V42H43Z M40 48H99V62H89V85H100V98H82Q74 98 74 89V62H67L64 88Q63 98 54 98H43L40 85H48L51 62H40Z',
  团:'M1 1H99V91Q99 99 91 99H1Z M18 14V86H82V14Z M22 27H52V19H68V27H79V40H68V73Q68 81 60 81H45V69H52V40H22Z M32 45H48L40 72Q38 79 30 79H22V67H26Z',
  结:'M16 1H33L20 25H36L17 65H33V79H1V65L14 40H2V24Z M0 86H36V99H0Z M40 8H61V1H78V8H100V22H78V35H97V49H41V35H61V22H40Z M40 56H98V91Q98 99 90 99H40Z M57 69V86H80V69Z',
  勤:'M1 5H8V1H23V5H34V1H49V5H57V15H49V20Q49 26 43 26H35V31H57V51Q57 58 50 58H35V63H55V72H35V77H55V85H35V90H56V99H1V90H20V85H2V77H20V72H2V63H20V58H2V31H20V26H8V15H1Z M23 15V19H34V15Z M15 40V49H20V40Z M35 40V49H42V40Z M60 9H66V1H81V9H99V91Q99 99 91 99H81V86H85V23H81L77 90Q76 99 69 99H59V87H62L66 23H60Z',
  奋:'M1 6H43L46 1H65L62 6H100V19H52L47 25H65L79 32H99V45H76L46 27L34 40Q30 45 23 45H1V32H19L32 19H1Z M4 50H97V91Q97 99 89 99H4Z M21 62V69H42V62Z M58 62V69H80V62Z M21 80V87H42V80Z M58 80V87H80V80Z',
  求:'M1 9H42V1H59V9H77L75 2H91L94 9H100V23H59V91Q59 99 50 99H31L29 85H42V23H1Z M3 29H20L27 44H35V56H23Q16 56 13 50Z M80 29H97L88 50Q85 56 78 56H65V44H73Z M19 62H36L26 92Q24 98 16 98H1V85H10Z M64 62H81L90 85H99V98H84Q76 98 74 92Z',
  是:'M5 1H95V36Q95 43 88 43H5Z M22 12V17H78V12Z M22 27V32H78V27Z M1 48H99V60H60V67H95V79H60V86H100V99H30L20 94Q18 99 10 99H0V86H6V65H23V82L34 86H43V60H1Z',
  创:'M0 25H4L11 1H46L54 25H57V90Q57 99 48 99H5V36H0Z M18 25H38L33 11H23Z M21 37V86H41V76H28L26 63H40V37Z M63 4H78V78H63Z M83 0H99V91Q99 99 91 99H72L70 86H83Z',
  新:'M2 6H17V1H33V6H50V18H45L42 28H51V41H33V47H51V59H33V91Q33 99 25 99H15L13 86H18V59H1V47H18V41H1V28H9L6 18H2Z M20 18L23 28H28L31 18Z M3 63H14V89Q14 96 7 96H0V85H3Z M38 63H49L52 95H41Z M54 5H82V1H99V11Q99 18 92 18H70V28H100V42H94V99H79V42H70V91Q70 99 62 99H52V85H54Z'
}

function letters(c,shadow){
  const gold=gradient(c,0,100,['#bd9165','#ad8055','#bd9269','#b7875c','#c89c73'])
  const silver=gradient(c,0,100,['#ffffff','#e0e5e9','#ffffff','#d6dae2'])
  for(const [word,size,fill] of [[title,98,gold],[motto,68,silver]]){
    const large=word===title
    c.fillStyle=shadow?(large?'#6b5039':'#525961'):fill
    for(let i=0;i<word.length;i++){
      const x=large?40+114*i:164+273*Math.floor(i/2)+109*(i%2)
      const path=new Path2D(outlines[word[i]])
      c.save();c.translate(x,large?15:153);c.scale(size/100,size/100)
      c.fill(path)
      if(!shadow){
        c.clip(path)
        const glare=large?[.06,.19,.14,.21,.15,.13,.22,.29,.31,.24,.28][i]:.34
        c.fillStyle='rgba(246,248,255,'+glare+')'
        const edge=[92,85,89,86,91,95,91,84,80,86,83][i]
        c.beginPath();c.moveTo(0,edge);c.lineTo(24,edge+1);c.lineTo(29,edge+6)
        c.lineTo(60,edge+4);c.lineTo(66,edge+11);c.lineTo(100,edge+16)
        c.lineTo(100,100);c.lineTo(0,100);c.fill()
        c.fillStyle='#fff6ec1a'
        c.beginPath();c.moveTo(0,64);c.lineTo(26,55);c.lineTo(52,68);c.lineTo(0,67);c.fill()
      }
      c.restore()
    }
  }
}

// Relief on the plinth, from the flagpoles to the colonnade on the right.
function skyline(c){
  const ivory=gradient(c,0,248,['#d6d7dd','#b5b7c6','#838499'])
  const bronze=gradient(c,0,248,['#8c7865','#766351','#514235'])
  function path(color,...points){
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.closePath();c.fillStyle=color;c.fill()
  }
  c.lineJoin='round'
  path(ivory,0,150,174,175,176,124,169,129,178,99,183,106,191,94,200,108,
    194,112,200,122,191,126,188,179,390,221,395,110,482,71,482,205,
    531,194,592,189,675,193,708,197,819,222,850,238,853,191,1066,143,1238,184,1780,27,1780,248,0,248)
  c.strokeStyle=ivory;c.lineWidth=7;c.stroke()
  path(bronze,180,178,184,130,186,129,183,178)
  path(bronze,0,159,315,210,230,225,0,201)
  for(let i=0;i<6;i++){
    const x=38+50*i,y=157+i*8
    path(ivory,x,y,x+22,y-9,x+24,y+7,x,y+3)
    path(bronze,x,y+7,x+17,y-1,x+17,y+9)
  }
  path(bronze,0,211,180,224,240,231,174,241,0,232)
  path(bronze,0,239,166,246,154,248,0,248)
  path(bronze,184,244,243,234,342,244,240,239)
  path(bronze,346,224,362,227,362,248,346,248)
  for(const x of [404,438,477]){
    const y=x===404?82:56
    c.fillStyle=ivory;c.fillRect(x-5,y,10,219-y)
    c.fillStyle='#727481';c.fillRect(x-1,y,1,214-y)
    c.fillStyle=ivory
    c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fill()
    path(ivory,x,y-7,x-38,y+31,x-41,y+57,x,y+37)
    c.beginPath()
    c.moveTo(x,y+3);c.bezierCurveTo(x-15,y+15,x-43,y+29,x-36,y+54)
    c.bezierCurveTo(x-27,y+37,x-22,y+57,x-14,y+41)
    c.lineTo(x,y+35);c.fillStyle=bronze;c.fill()
    c.beginPath();c.arc(x,y,2.7,0,Math.PI*2);c.fill()
  }
  path(bronze,390,248,474,206,491,208,398,248)
  c.beginPath();c.moveTo(399,248);c.bezierCurveTo(500,162,707,184,844,247)
  c.fillStyle=ivory;c.fill()
  c.beginPath();c.moveTo(466,231);c.bezierCurveTo(523,184,678,190,763,229)
  c.lineTo(763,238);c.lineTo(466,236);c.fillStyle=bronze;c.fill()
  path(ivory,537,218,542,200,551,199,547,213,667,213,670,199,674,200,671,219)
  for(const x of [495,517,536,672,694,715,740]){
    c.fillStyle=ivory;c.fillRect(x,202,2,35)
    path(bronze,x,235,x+2,235,x+13,248,x+10,248)
  }
  // Stepped parapet of the main block and its shaded reveals.
  path(bronze,858,196,1066,146,1245,191,1245,248,1075,248,1074,210,1044,218,1044,163,858,209)
  for(let i=-8;i<=7;i++){
    const x=1066+i*25,y=142+Math.abs(i)*6
    path(ivory,x-8,y,x+18,y-1,x+23,y+10,x-8,y+11)
    path(bronze,x-6,y+7,x+17,y+6,x+18,y+16,x-6,y+17)
  }
  for(const x of [876,935,961,977]){
    const y=203-(x-858)*.24
    c.fillStyle=bronze;c.fillRect(x,y,x===935?26:12,36)
    path(bronze,x-6,y+31,x+16,y+25,x+17,y+29,x-6,y+36)
  }
  path(ivory,1069,163,1080,170,1080,203,1070,209)
  path(ivory,1239,210,1252,213,1252,230,1239,228)
  // The canopy has three thin edge strips, rafters and a recessed doorway.
  for(const d of [0,5,10,15,40,61]){
    const h=d===15?13:d>=40?7:2
    path(bronze,1240,181+d*.45,1780,28+d,1780,28+d+h,1240,181+(d+h)*.45)
  }
  for(let x=1270;x<1780;x+=14){
    const y=195-(x-1240)*.25
    path('#554b485c',x,y,x+1,y,x+14,y+12,x+13,y+12)
  }
  for(const x of [1252,1281,1313,1347,1365,1384,1405,1429,1453,1478,1498,1522,1703,1752]){
    const y=202-(x-1240)*.25
    c.fillStyle=bronze;c.fillRect(x,y,9,248-y)
  }
  path(ivory,1532,147,1702,109,1731,137,1739,245,1532,245)
  for(let i=0;i<6;i++){
    const y=147+i*9
    path('#585366b0',1531,y,1702,y-36+i*4,1702,y-35+i*4,1531,y+1)
  }
  for(let i=0;i<5;i++)path(bronze,1532+i*16,148+i*7,1536+i*16,150+i*7,1536+i*16,227,1534+i*16,227)
  path(bronze,1240,246,1460,216,1780,191,1780,248,1240,248)
}

// One shared atlas. The wall also carries the soft contact shadows cast by
// the letters and the medallion, even when global shadow maps are disabled.
function artwork(c,{width,height,cy,radius,scale,textY}){
  c.fillStyle=gradient(c,0,1040,['#344347','#58686a','#546568','#506165','#384b50'])
  c.fillRect(0,0,1780,1040)
  // Map metre offsets to the backdrop only. The crest and characters
  // keep their own uniform scale on the wider wall.
  c.save()
  c.translate(890,1040)
  c.scale(1780/width,1040/height)
  c.shadowBlur=8;c.shadowColor='#08141a96';c.shadowOffsetX=-4;c.shadowOffsetY=2
  c.fillStyle='#1a333d'
  c.beginPath();c.arc(0,-cy,radius,0,Math.PI*2);c.fill()
  c.globalAlpha=.62;c.translate(-660*scale,-textY-126*scale);c.scale(scale,scale);letters(c,true)
  c.restore()
  c.save()
  c.translate(0,1060);skyline(c)
  c.translate(0,275);letters(c,false)
  c.translate(0,265);letters(c,true)
  c.restore()
  c.save()
  c.beginPath();c.rect(0,798,1780,248);c.clip()
  c.translate(0,798)
  c.shadowColor='#08151ca0';c.shadowBlur=8
  c.drawImage(c.canvas,0,1060,1780,242,0,0,1780,242);c.restore()
  badge(c)
}

// The brushed lintel carries both languages on one line, with the English
// building number below the faculty name.
function portalLabel(c,w,h,hall){
  c.fillStyle=gradient(c,0,h,['#a7aba8','#f7f5ec','#dedfdc','#fffef5'])
  c.fillRect(0,0,w,h)
  c.fillStyle='#313838'
  c.font='bold 90px "PingFang SC","Microsoft YaHei",sans-serif'
  c.textAlign='right';c.textBaseline='middle'
  c.fillText(hall.title,789,80)
  c.fillRect(810,34,3,92)
  c.font='bold 38px Arial,sans-serif';c.textAlign='left'
  const number={工一:1,工二:2,工三:3,工四:4}[hall.short]
  const lines=hall.english??['Engineering Faculty','Building No. '+number]
  c.fillText(lines[0],834,59)
  c.fillText(lines[1],834,104)
}

// A single reflection across adjacent panes keeps the distant gallery
// lines continuous. The actual rooms remain visible through the glass.
function portalGlass(c,w,h){
  c.fillStyle=gradient(c,0,h,['#38464a','#afbdbb','#486068','#263737','#61716f','#1e3139'])
  c.fillRect(0,0,w,h)
  for(const side of [-1,1]){
    c.save();c.translate(w/2,0);c.scale(side,1)
    for(const y of [95,223,328]){
      c.save();c.translate(0,y);c.transform(1,(y-310)/2300,0,1,0,0)
      c.fillStyle='#faf5db3b';c.fillRect(0,0,w/2,15)
      for(let i=1;i<=4;i++)c.fillRect(0,-5*i,w/2,1.6)
      for(let x=60;x<w/2;x+=190){
        c.fillRect(x,-20,4,20);c.fillRect(x,15,13,88)
      }
      c.restore()
    }
    c.restore()
  }
}

// The exterior baffles end at the threshold of the perforated lobby ceiling.
export function portalFinishes({box,floor},{x,z,north},{west,south},y,top,firstLight=z-6){
  const tiles=floor([[west,north],[x,north],[x,south],[west,south]],y,'#979993')
  Object.assign(tiles.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const span=south-north
  const u=(west+x)/2,n=Math.round(span/.16)
  box(0x363b3e,u,top-.04,(north+south)/2,x-west,.08,span)
  for(let i=0;i<n;i++){
    box(0xe6e7e4,u,top-.106,north+span*(i+.5)/n,x-west,.075,.094)
  }
  for(let dz=firstLight-z;z+dz<south-1;dz+=3){
    for(const dx of [-1,1]){
      const light=u+dx*(x-west)*.24
      box(0x80888a,light,top-.13,z+dz,1.55,.05,.35)
      for(const side of [-1,1])box(0xfffeed,light,top-.16,z+dz+side*.075,1.42,.026,.095)
    }
  }
}

export function buildCollegePortal(k,portal,y,top){
  portalFinishes(k,portal,portal.hall,y,top)
  buildCollegeFacade(k,portal,y,top)
}

const silver=0xe5e6e2,ink=0x273032,header=4.04

// Each bay uses the same reflection coordinates across the full elevation.
export function buildPortalGlazing({box,group},{x,z,hall},y,top,bays){
  const h=top-y,end=hall.south-z,start=hall.glassStart??-end
  const panes=[]
  for(const [a,b,base,count] of bays){
    const g=new T.PlaneGeometry(b-a,h-base).rotateY(-Math.PI/2)
    g.translate(x,y+(h+base)/2,z+(a+b)/2)
    const {uv,position}=g.attributes
    for(let i=0;i<uv.count;i++)
      uv.setXY(i,(position.getZ(i)-z-start)/(end-start),(position.getY(i)-y)/h)
    panes.push(g)
    for(let i=0;i<=count;i++)
      box(ink,x-.02,y+(base+h)/2,z+a+(b-a)*i/count,.16,h-base,.075)
    for(const dy of [base+.05,h-.055,...(base?[]:h>header?[1.04,header]:[1.04])])
      box(ink,x-.018,y+dy,z+(a+b)/2,.147,.089,b-a)
  }
  const map=sharedPaint('college-portal-glass',2048,512,portalGlass)
  const glass=new T.Mesh(mergeGeometries(panes),new T.MeshBasicMaterial({
    map,side:T.DoubleSide,transparent:true,opacity:.69,depthWrite:false
  }))
  glass.name=hall.short+' · '+(hall.side??'西厅')+'玻璃幕墙'
  group.add(glass)
  for(const edge of [start+.12,end-.12])box(silver,x-.03,y+h/2,z+edge,.28,h,.24)
}

// In local coordinates the doors open towards +X. Rotate the entire
// assembly for the east entrance, where the balcony forms the ceiling.
export function buildCollegeFacade(k,portal,y,top){
  const {box}=k,{x,z,half,north,wall,hall}=portal
  const h=top-y,extent=hall.south-z
  const jamb=half+.39
  // The transom stops above the narrow sidelight beside the entrance.
  const reveal=wall.north-z-.6
  buildPortalGlazing(k,portal,y,top,[
    [-extent,north-z,0,5],[north-z+1.25,-jamb,0,4],
    [-jamb,jamb,header,4],[jamb,reveal,0,1]
  ])
  box(ink,x,y+h/2,north+.625,.21,h,1.25)
  for(let i=0;i<13;i++)box(silver,x-.14,y+h/2,north+.06+i*.094,.135,h,.053)
  box(silver,x-.03,y+h/2,north,.26,h,.12)
  if(hall.short==='工二'||hall.short==='工四'){
    const gap=hall.south-wall.south
    box(silver,x,y+h/2,wall.south+gap/2,.21,h,gap)
  }
  box(ink,x,y+h/2,wall.north-.3,.21,h,.6)
  for(let i=0;i<8;i++)box(0x565958,x-.13,y+h/2,wall.north-(i+.5)*.075,.075,h,.036)
  box(0x58686a,x+.07,y+h/2,wall.z,.18,h,wall.width)
  buildCollegeDoors(k,portal,y,[1.42,reveal-jamb])
}

// The open leaves extend along local +X, perpendicular to the facade.
export function buildCollegeDoors({box,group,line},{x,z,half,hall},y,sideWidths,stripOffset=.045){
  const opening=3.1,jamb=half+.39,aqua=0x49ceca
  box(0x838988,x-.036,y+(3.7+header)/2,z,.32,header-3.7,2*jamb)
  box(silver,x-.06,y+3.4,z,.4,.6,2*jamb)
  if(typeof document!=='undefined'){
    const label=new T.Mesh(new T.PlaneGeometry(2*jamb,.6),
      new T.MeshBasicMaterial({map:paint(1536,160,(c,w,h)=>portalLabel(c,w,h,hall))}))
    label.name=hall.title+' · 双语门楣'
    label.rotation.y=-Math.PI/2;label.position.set(x-.262,y+3.4,z)
    group.add(label)
  }

  const leaf=new T.MeshBasicMaterial({color:0x7cb4b5,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false})
  for(const side of [-1,1]){
    const v=z+side*half
    box(silver,x-.06,y+opening/2,v+side*.195,.4,opening,.39)
    box(0xfffdf3,x-.262,y+opening/2,v+side*.025,.012,opening,.034)
    // Both leaves are hinged open, clear of the central through route.
    const pane=new T.Mesh(new T.PlaneGeometry(half-.04,opening-.1),leaf)
    pane.position.set(x+half/2,y+opening/2,v)
    pane.name=hall.short+' · 玻璃门扇'
    group.add(pane)
    for(const dy of [.055,opening-.055])box(silver,x+half/2,y+dy,v,half,.08,.055)
    for(const u of [x+.038,x+half-.023])box(ink,u,y+opening/2,v,.035,opening,.04)
    for(const dy of [.21,opening-.21])box(0x899292,x+.055,y+dy,v,.14,.22,.08)
    box(aqua,x+half/2,y+1.31,v,half-.08,.126,.026)
    const pull=x+half-.17
    for(const dy of [.82,1.72])line(silver,[pull,y+dy,v-.11],[pull,y+dy,v+.11],.022)
    for(const dz of [-.11,.11])line(silver,[pull,y+.7,v+dz],[pull,y+1.84,v+dz],.027)
    const width=sideWidths[side<0?0:1]
    box(aqua,x-stripOffset,y+1.31,z+side*(jamb+width/2),.017,.126,width)
  }
  // A small enamel notice on the left-hand steel post.
  box(0x647989,x-.282,y+2.42,z-half-.195,.06,.53,.33)
  box(0xf5ce69,x-.315,y+2.43,z-half-.195,.012,.45,.29)
  for(const dy of [2.4,2.47,2.54])box(0x6d6953,x-.323,y+dy,z-half-.195,.01,.018,.21)
}

export function buildComputerEntrance(parent,{width,height}){
  const group=new T.Group()
  group.name='工一 · 计算机学院形象墙'
  const frame=[]
  function part(g,color,x,y,z){
    const rgb=new T.Color(color)
    const colors=new T.BufferAttribute(new Float32Array(3*g.attributes.position.count),3)
    for(let i=0;i<colors.count;i++)colors.setXYZ(i,rgb.r,rgb.g,rgb.b)
    g.setAttribute('color',colors)
    frame.push(g.translate(x,y,z))
  }
  part(new T.BoxGeometry(width,height,.058),0x526368,0,height/2,-.009)
  for(const drop of [.057,.034,.011]){
    part(new T.CylinderGeometry(.008,.008,width,10).rotateZ(Math.PI/2),0xe9e7df,0,height-drop,.05)
  }
  for(let x=.14;x<width;x+=.78)part(new T.BoxGeometry(.012,.065,.04),0xb9bbb6,x-width/2,height-.034,.044)
  const radius=height*.133,cy=height*.81,scale=height/884,textY=height*.53
  part(new T.CylinderGeometry(radius,radius,.083,72).rotateX(Math.PI/2),0x115a8e,0,cy,.07)
  const base=new T.Mesh(mergeGeometries(frame),new T.MeshLambertMaterial({vertexColors:true}))
  base.name='青灰背板、白管与院徽底座'
  group.add(base)
  if(typeof document!=='undefined'&&typeof Path2D!=='undefined'){
    const map=paint(atlasSize,atlasSize,c=>artwork(c,{width,height,cy,radius,scale,textY}))
    map.wrapS=map.wrapT=T.ClampToEdgeWrapping
    const layers=[]
    function panel(g,x,y,z,u,v,w,h){
      const t=g.attributes.uv
      for(let i=0;i<t.count;i++){
        t.setXY(i,(u+t.getX(i)*w)/atlasSize,1-(v+(1-t.getY(i))*h)/atlasSize)
      }
      layers.push(g.translate(x,y,z))
    }
    panel(new T.PlaneGeometry(width,height),0,height/2,.027,1,1,1778,1038)
    panel(new T.CircleGeometry(radius-.002,72),0,cy,.114,1404,1334,592,592)
    const plinth=height*242/1040
    panel(new T.PlaneGeometry(width,plinth),0,plinth/2,.059,1,1060,1778,242)
    // Stagger the dark returns behind the two mirror-finish faces.
    for(let i=0;i<=2;i++){
      panel(new T.PlaneGeometry(1320*scale,252*scale),0,textY,.036+i*.011,
        0,i===2?1335:1600,1320,252)
    }
    const face=new T.Mesh(mergeGeometries(layers),new T.MeshBasicMaterial({map,alphaTest:.4}))
    face.name=title+' · 团结 勤奋 求是 创新'
    group.add(face)
  }
  parent.add(group)
  return group
}
