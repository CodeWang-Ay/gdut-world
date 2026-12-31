const white='#f6f8fa',cyan='#45c6e7',navy='#123758',silver='#99a1a4'

function fill(c,color,d){
  c.fillStyle=color
  c.fill(new Path2D(d),'evenodd')
}

// Mirror each complete mark around its own centre, keeping the colour
// bands and the longitudinal positions of the sponsors fixed on both sides.
function mark(c,reverse,x,y,draw,shear=0){
  c.save()
  c.translate(x,y)
  c.transform(reverse?-1:1,0,shear,1,0,0)
  c.fillStyle=white
  c.textAlign='center';c.textBaseline='middle'
  draw()
  c.restore()
}
function type(c,text,x,y,width,size,weight='900',font='Arial, sans-serif'){
  c.save();c.translate(x,y)
  c.font=weight+' '+size+'px '+font
  c.scale(width/c.measureText(text).width,1)
  c.fillText(text,0,0)
  c.restore()
}

export function drawSilverPod(c,reverse){
  // The top of the pod rolls inwards to the carbon intake. The lower
  // return compresses the texture, so the sill lettering is deliberately tall.
  fill(c,'#0e1f2bcf','M-5 -4 H1010 V302 H-5 Z')
  fill(c,navy,'M-5 123 Q144 145 266 170 C491 198 641 60 753 -4 H1010 V302 H-5 Z')
  fill(c,'#205174','M-5 135 C105 123 217 190 291 182 Q496 173 749 0 L997 5 Q702 53 528 169 Q369 234 -5 135Z')
  fill(c,silver,'M-5 125 C128 119 173 179 273 175 Q445 160 565 90 Q643 43 696 -5 H829 C711 38 639 121 528 145 Q353 198 238 177 Q133 148 -5 135Z')
  fill(c,cyan,'M-5 125 C123 124 167 178 278 175 C464 172 645 81 785 -5 H849 C727 80 527 166 305 188 C201 198 114 139 -5 136Z')
  fill(c,'#090e17','M-5 225 Q347 236 715 222 L1008 182 V307 H-5 Z')
  mark(c,reverse,199,204,()=>{
    type(c,'TOSUN',-34,0,135,31)
    type(c,'同星',69,-1,63,26,'900','"PingFang SC", sans-serif')
  })
  mark(c,reverse,398,201,()=>type(c,'CALB',0,0,138,32))
  mark(c,reverse,144,253,()=>{
    fill(c,white,'M-96 0 A29 14 0 1 1 -38 0 A29 14 0 1 1 -96 0Z M-92 0 A25 11 0 1 0 -42 0 A25 11 0 1 0 -92 0Z')
    fill(c,white,'M-85 -8 H-48 L-52 -3 H-63 L-68 9 H-75 L-70 -3 H-87Z')
    type(c,'TEAMWORK',32,0,132,22,'bold')
  },reverse?.17:-.17)
  mark(c,reverse,322,253,()=>{
    type(c,'Kafuter',-32,0,86,25)
    type(c,'卡夫特',46,0,58,19,'900','"PingFang SC", sans-serif')
  },reverse?.18:-.18)
  mark(c,reverse,500,252,()=>{
    type(c,'XBT',-48,0,89,35)
    type(c,'RACING',45,1,94,20)
  },reverse?-.17:.17)
  for(const x of [31,506]){
    c.beginPath();c.arc(x,208,8,0,Math.PI*2)
    c.fillStyle='#687582';c.fill()
    c.beginPath();c.arc(x,208,5,0,Math.PI*2)
    c.fillStyle='#101116';c.fill()
  }
}

export function drawSilverVane(c,reverse){
  // The upper left is clipped by the curved leading edge of the deflector.
  // Compensate for its rearward rake before reflecting the printed marks.
  fill(c,navy,'M-4 -4 H390 V366 H-4 Z')
  fill(c,'#1e4c72','M282 337 L390 158 V367 H-5 V322Z')
  fill(c,'#101116','M-4 -4 H379 Q390 135 342 234 L295 318 Q168 313 -4 324Z')
  // In atlas coordinates the leading edge follows a smoothstep from
  // (31,321) to (266,0). Continue the pod stripe just inside that curve.
  fill(c,silver,'M-5 310 H31 C109 310 188 -4 266 -4 H312 Q279 10 266 24 C198 59 128 330 40 330 H-5Z')
  fill(c,cyan,'M-5 310 H31 C109 310 188 -4 266 -4 H313 Q267 9 250 16 C177 49 107 325 31 325 H-5Z')
  mark(c,reverse,303,79,()=>{
    type(c,'金象传媒',0,0,136,40,'bold','STKaiti, KaiTi, "Kaiti SC", serif')
  },.2)
  mark(c,reverse,268,161,()=>{
    // Squared GREPOW lettering with a broken ring around the O.
    c.scale(.84,1);c.translate(-110,-16)
    fill(c,white,'M34 0 H7 Q0 0 0 7 V25 Q0 32 7 32 H34 V13 H16 V20 H25 V24 H9 V8 H34 Z M37 0 H65 Q72 0 72 7 V14 Q72 21 62 21 L74 32 H60 L47 18 V14 H63 V8 H46 V32 H37 Z M75 0 H106 V8 H84 V12 H105 V19 H84 V24 H106 V32 H75 Z M109 0 H137 Q144 0 144 7 V15 Q144 22 137 22 H118 V32 H109 Z M118 8 V14 H135 V8 Z')
    fill(c,white,'M173 2 A19 17 0 1 0 175 28 L168 22 A10 9 0 1 1 167 10 L163 14 L178 13 V-3 Z M181 0 H190 V24 H196 V0 H205 V24 H211 V0 H220 V25 Q220 32 213 32 H188 Q181 32 181 25 Z')
  },.23)
  mark(c,reverse,242,256,()=>{
    fill(c,white,'M-101 34 V-34 L-56 0 V-34 H-37 V34 L-82 1 V34 Z M-33 -34 H33 V-16 H10 V34 H-10 V-16 H-33 Z M37 34 V-34 L82 0 V-34 H101 V34 L56 1 V34 Z')
  },.25)
}
