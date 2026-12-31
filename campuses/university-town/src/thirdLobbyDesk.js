import {sharedPaint,surfaces} from './materials.js'

// Local to the west entrance of 工三. Negative Z leads into the hall.
export const deskBounds=[
  [-4.08,-2.62,-1.01,-.113],
  [-3.88,-3.3,-1.85,-1.21],
  [3.974,4.364,-.525,-.095]
]

function counter({box,line,sign,shadow}){
  const [left,right,back,front]=deskBounds[0],x=(left+right)/2,z=(back+front)/2
  const w=right-left,d=front-back,cream=0xece3c7,trim=0x373735
  shadow(x,.018,z,w+.84,d+.69)
  box(trim,x,.069,z,w-.13,.138,d-.13)
  box(cream,x,.596,z,w-.09,.932,d-.09)
  box(0x916449,right-.041,.61,z,.026,.677,d-.41)
  box(0x754935,right-.025,.61,z,.014,.605,d-.48)
  box(0xeadab9,x,1.059,z,w-.024,.041,d-.024)
  box(0x56666a,x,1.097,z,w,.048,d)
  box(0x899da0,x,1.13,z,w,.02,d)
  box(0xb9cdcc,x,1.123,front-.001,w-.006,.006,.004)
  box(0xadaaa1,right-.54,.891,front-.026,.887,.253,.044)
  sign(right-.54,.891,front-.002,.862,.234,0,'工学三号馆值班台','来访请登记','#173557','#fffbeb')
  for(const u of [right-.57,right-.2]){
    line(0x514a42,[u,.024,front+.028],[u,.665,front+.028],.015)
    line(0xc5b69f,[u,.65,front+.028],[u,.677,front+.066],.017)
  }
  line(0xb5aca2,[right-.57,.677,front+.066],[right-.2,.677,front+.066],.018)

  // Open visitor register, ruled pages and pen on the glazed counter.
  const u=right-.4,v=front-.29
  box(0x213b64,u,1.15,v,.465,.02,.323)
  for(const s of [-1,1]){
    const a=u+s*.112
    box(0xfff8e8,a,1.166,v,.218,.014,.299)
    box(0x8f9da2,a,1.174,v-.111,.123,.002,.011)
    for(let j=0;j<7;j++)box(0xb2b9ba,a,1.174,v-.079+j*.031,.188,.002,.002)
  }
  line(0x162c45,[u+.097,1.183,v+.076],[u+.189,1.183,v-.043],.007)
  line(0xbbc2c3,[u+.16,1.183,v-.006],[u+.173,1.183,v-.022],.008)
}

function chair({box,line,shadow}){
  const [left,right,back,front]=deskBounds[1],x=(left+right)/2,z=(back+front)/2
  const frame=0x45443f,cloth=0x383435
  shadow(x,.019,z,.93,.89)
  for(const side of [-1,1]){
    const u=x+side*.228
    for(const end of [-1,1]){
      line(frame,[u,.012,z+end*.248],[u,.438,z+end*.181],.017)
      line(0x222222,[u,.003,z+end*.248],[u,.043,z+end*.241],.021)
    }
    line(frame,[u,.422,z-.18],[u,.944,z-.282],.018)
    line(frame,[u,.424,z+.149],[u,.677,z+.149],.015)
    box(0x242528,u,.68,z-.022,.062,.046,.417)
  }
  box(frame,x,.419,z,.476,.047,.421)
  box(cloth,x,.476,z,.47,.079,.433)
  box(cloth,x,.84,z-.252,.486,.364,.068,0,-.18)
}

function wetFloorPrint(c,w,h){
  c.fillStyle='#ffcd14';c.fillRect(0,0,w,h)
  c.textAlign='center';c.fillStyle='#42250d'
  c.font='900 57px Arial,sans-serif'
  c.fillText('CAUTION',w/2,73,w-20)
  c.fillText('WET FLOOR',w/2,135,w-20)
  c.strokeStyle=c.fillStyle='#8c2714';c.lineJoin=c.lineCap='round'
  c.lineWidth=19
  c.beginPath();c.moveTo(160,172);c.lineTo(298,421);c.lineTo(22,421);c.closePath();c.stroke()
  c.beginPath();c.arc(157,268,19,0,Math.PI*2);c.fill()
  // Falling figure and the slip marks below the raised foot.
  for(const [a,b,m,n,x,y] of [[109,339,149,304,200,299],[144,307,174,353,230,378],[174,353,128,353,106,389]]){
    c.beginPath();c.moveTo(a,b);c.lineTo(m,n);c.lineTo(x,y);c.stroke()
  }
  c.lineWidth=7
  for(const [a,b] of [[158,387],[187,400],[222,394]]){
    c.beginPath();c.moveTo(a,b);c.lineTo(a+24,b);c.stroke()
  }
  c.fillStyle='#482109';c.font='900 77px "PingFang SC","Microsoft YaHei",sans-serif'
  c.fillText('小心地滑',w/2,h-39,w-12)
}

function foldingSign({group,box,line,shadow}){
  const [left,right,back,front]=deskBounds[2],x=(left+right)/2,z=(back+front)/2,w=right-left
  const yellow=0xffc705,edge=0xe8a006,hinge=.837,slope=.215
  const faces=surfaces(group,'工三 · 小心地滑',sharedPaint('third-lobby-caution',320,552,wetFloorPrint))
  shadow(x,.018,z,.69,.65)
  line(edge,[left,hinge,z],[right,hinge,z],.023)
  for(const s of [-1,1]){
    // The handle and the notch between the feet are actual openings.
    const at=y=>z+s*(.014+(hinge-y)*slope)
    const tilt=-s*Math.atan(slope),scale=Math.hypot(1,slope)
    function part(color,u,y,width,height,depth){
      box(color,u,y,at(y),width,height*scale,depth,0,tilt)
    }
    part(yellow,x,.393,w,.638,.027)
    part(yellow,x,.815,w,.042,.031)
    for(const side of [-1,1]){
      part(yellow,x+side*.148,.753,.094,.085,.027)
      part(edge,x+side*.181,.422,.026,.835,.039)
      part(yellow,x+side*.151,.041,.084,.075,.032)
    }
    faces.face(0xffffff,x-s*.164,.124,at(.124)+s*.016,1,1,s*.328,0,0,0,.555,-s*.555*slope)
  }
  faces.finish()
}

export function buildLobbyDesk(k){
  counter(k)
  chair(k)
  k.person(-3.59,.021,-1.533,.15,0x3c4146,'',true)
  foldingSign(k)
}
