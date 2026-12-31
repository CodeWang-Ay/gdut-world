import {drawTeamMark} from './fsaeDecals.js'

// 604 × 570 endplate. The sweep and the stays follow the car on both sides.
// Only the lettering and emblems flip within their individual print areas.
export function drawSilverTail(c,reverse){
  const white='#fafbff',black='#0d0e12',steel='#8e949b',gold='#ffbf2d'
  function fill(color,d){
    c.fillStyle=color;c.fill(new Path2D(d),'evenodd')
  }
  function rect(color,x,y,w,h){
    c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  function decal(x,y,draw,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(reverse?-1:1,1)
    draw();c.restore()
  }
  function label(s,x,y,w,h,color,weight='bold'){
    c.save();c.translate(x,y);c.fillStyle=color
    c.font=weight+' '+h+'px Arial, "PingFang SC", sans-serif'
    c.scale(w/c.measureText(s).width,1);c.fillText(s,0,0);c.restore()
  }
  function bolt(x,y){
    c.beginPath();c.arc(x,y,4.3,0,2*Math.PI)
    c.fillStyle=steel;c.fill();c.lineWidth=1.4;c.strokeStyle=black;c.stroke()
    rect(black,x-1.8,y-1.6,3.6,3.2)
  }
  function stay(d){
    const rail=new Path2D(d)
    for(const [width,color] of [[13,black],[9,steel],[7,'#29323e']]){
      c.lineWidth=width;c.strokeStyle=color;c.stroke(rail)
    }
  }

  c.save();c.lineCap='round';c.textAlign='center';c.textBaseline='middle'
  // Leave the lower part transparent to the carbon weave of the atlas.
  fill('#10395a','M-5 -5H609V277C494 345 341 351 209 357Q104 372 -5 480Z')
  fill('#45c6e7','M-5 -5H609V147C494 207 341 292 213 329C139 351 48 380 -5 475Z')
  fill('#99a1a4','M-5 -5H484C461 149 390 250 272 296Q75 373 -5 450Z')
  decal(547,44,()=>drawTeamMark(c,0,0,84,34))
  decal(403,44,()=>{
    rect('#193b7c',-66,-21,132,42)
    label('AP',-42,1,40,32,gold,'900')
    label('RACING',20,-4,82,22,gold,'900')
    for(let x=-21;x<60;x+=5)rect(white,x,9,x%3?4:2,3)
  })
  decal(383,116,()=>{
    rect('#ae1930',-70,-22,43,44)
    fill(white,'M-35 -17H-53L-62 -6L-53 5H-37V-7H-50V-3H-42V1H-51L-56 -6L-51 -13H-38Z')
    label('AUTO',-49,13,32,10,white)
    label('昌荣汽修',25,-3,93,23,black)
  })
  decal(317,184,()=>{
    fill(white,'M-36 0Q-11 -16 32 -9L22 -6Q-11 -11 -36 0Z M-32 1L-18 -3L-11 0L0 -5H12L-5 4Q8 9 25 0Q16 13 -12 9L-21 4L-30 10H-40L-26 1Z')
    rect(white,-37,15,57,2)
  })

  // Two dark placards on the leading edge, with the line-art car and bus.
  decal(87,106,()=>{
    rect('#191a1f',-73,-81,146,162)
    fill(white,'M-61 -39C-46 -72 5 -79 45 -66Q2 -72 -17 -62C39 -71 64 -53 61 -39H42Q42 -53 22 -54L-2 -39H-20L10 -59Q-12 -58 -39 -46Q-35 -38 -26 -49L-15 -47Q-36 -28 -50 -42Z')
    rect(white,-60,-34,120,2)
    label('工作室',0,-19,70,18,white)
    fill(white,'M-40 50L-6 10H0V40L20 36H38L58 52H44L34 42H26L37 54H22L8 44L-5 46V21L-33 53Z')
    rect(white,-38,61,91,3)
  })
  decal(72,436,()=>{
    fill('#16171b','M-68 -57L59 -80V56Q51 75 25 76H-68Z')
    fill(white,'M-40 -18L-29 -41L-9 -48H24L28 -22H17Q13 -31 6 -22H-17Q-22 -30 -30 -20Z M-27 -38L-33 -25H-22L-17 -41Z M-11 -42V-32H18V-42Z')
    label('巴士',-3,-4,46,18,white,'italic 900')
  })

  stay('M206 183Q283 111 318 23')
  stay('M268 336Q443 285 483 32')
  for(const [x,y] of [[318,23],[483,32],[268,336],[245,48],[221,74],[259,65],[492,58],[500,85],[492,145],[453,193],[337,322]])bolt(x,y)

  // NIO's two-part symbol sits on the same diagonal as the blue sweep.
  decal(471,272,()=>{
    fill(white,'M-92 -3A34 34 0 0 1 -24 -3H-42A16 16 0 0 0 -74 -3Z M-92 19L-74 1H-42L-24 19L-38 33L-58 14L-78 33Z')
    fill(white,'M-10 18V-18H0L18 2V-18H28V18H18L0 -2V18Z M35 -18H46V18H35Z M52 0A20 19 0 1 0 92 0A20 19 0 1 0 52 0Z M62 0A10 9 0 1 0 82 0A10 9 0 1 0 62 0Z')
  },-.39)

  // The lower rear corner curves up. Keep the frame inside the UV edge,
  // with the digits drawn as outlines so font substitution cannot clip them.
  rect(black,139,346,340,154)
  c.strokeStyle='#e6e8ee';c.lineWidth=2.5;c.strokeRect(141,348,336,150)
  decal(309,423,()=>{
    // E
    fill(white,'M-150 -56H-63V-38H-130V-10H-68V8H-130V38H-62V56H-150Z')
    // 5
    fill(white,'M-39 -56H32V-38H-22L-24 -15C-5 -28 36 -18 36 18C36 43 18 58 -6 58C-26 58 -42 48 -47 31L-28 24C-19 49 16 44 16 18C16 -3 -9 -10 -25 4L-44 2Z')
    // 9
    fill(white,'M126 5C109 25 53 20 53 -20C53 -43 71 -58 95 -58C130 -58 148 -39 148 -4C148 40 126 58 98 58C81 58 66 52 57 38L74 27Q82 40 98 40Q124 40 126 5Z M74 -20C74 -45 122 -47 123 -19C123 6 74 8 74 -20Z')
  })
  bolt(309,355)
  c.restore()
}
