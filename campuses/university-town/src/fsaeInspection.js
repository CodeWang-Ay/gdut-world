// Clockwise from the green A sticker just to the left of twelve o'clock.
const checks=[
  ['#9ac646','车手划线','Driver Check'],
  ['#ee2949','车辆安全','Tech Inspection'],
  ['#db246e','车架','Chassis'],
  ['#893e97','制动系统','Brake System'],
  ['#5644a6','高压系统','High Voltage'],
  ['#3c4498','低压系统','Low Voltage'],
  ['#13539f','电池箱','Accumulator'],
  ['#2897cf','整车电气安全','Electrical Inspection'],
  ['#2cacc7','倾斜测试','Tilt Table Test'],
  ['#33b9be','淋雨测试','Rain Test'],
  ['#42bfa8','制动测试','Brake Test'],
  ['#5cb47f','动态练习','Dynamic Practice']
]

// A 400-unit drawing, centred on the nose sticker and upright in its own frame.
export function drawInspection(c,x,y,diameter){
  const ink='#0c1119',paper='#fdfdfb',teal='#0d9ca8',navy='#13477f',turn=2*Math.PI
  c.save()
  c.translate(x,y);c.scale(diameter/400,diameter/400)
  c.lineCap='butt';c.lineJoin='round'
  c.textAlign='center';c.textBaseline='middle'
  function text(value,x,y,size,width,color=ink,weight='bold'){
    c.font=weight+' '+size+'px Arial, "PingFang SC", sans-serif'
    c.fillStyle=color;c.fillText(value,x,y,width)
  }
  function disk(r,color){
    c.beginPath();c.arc(0,0,r,0,turn)
    c.fillStyle=color;c.fill();c.stroke()
  }
  c.lineWidth=1.5;c.strokeStyle=ink
  disk(199,paper)
  // Both rows have the same number of checks, with opposite phases.
  c.lineWidth=7
  for(const r of [192.5,185.5]){
    const check=r*turn/168
    c.setLineDash([check,check]);c.lineDashOffset=r<189?check:0
    c.beginPath();c.arc(0,0,r,0,turn);c.stroke()
  }
  c.setLineDash([]);c.lineDashOffset=0;c.lineWidth=1.5
  const step=turn/checks.length
  checks.forEach(([color,title,english],i)=>{
    c.save();c.rotate((i-.5)*step)
    c.beginPath();c.moveTo(0,0)
    c.arc(0,0,182,-Math.PI/2-step/2,-Math.PI/2+step/2)
    c.closePath();c.fillStyle=color;c.fill();c.stroke()
    if(i<8)text('ABCDEFGH'[i],0,-147,61,58,'#ffffffad','900')
    text(title,0,-157,11,68)
    text(english,0,-143,8,61)
    c.restore()
  })
  disk(120,'#15b6b8');disk(99,paper)

  // Event header, inspection tab and the outlined China SAE badge.
  c.strokeStyle=teal;c.lineWidth=1.5
  c.stroke(new Path2D('M-48 -65 Q-49 -72 -37 -72 L-31 -76 -18 -76 -12 -72 0 -72 -2 -65Z M-41 -68h34'))
  c.fillStyle=ink
  c.fill(new Path2D('M8 -70 A9 9 0 0 1 26 -70 H21 A4 4 0 0 0 13 -70Z M8 -66 L13 -70 H21 L26 -66 23 -63 17 -67 11 -63Z'))
  text('NIO',42,-70,15,27)
  text('2025',-37,-44,26,59,teal,'italic 900')
  text('蔚来杯',13,-55,8,27,teal)
  text('中国大学生电动方程式大赛',35,-45,7,75)
  text('FORMULA STUDENT ELECTRIC CHINA',35,-36,4,75)
  c.fillStyle='#ed6528';c.fillRect(-107,-61,34,34)
  text('EV',-90,-48,13,23,paper);text('2025',-90,-36,6,20,paper)
  c.strokeStyle=navy;c.lineWidth=2;c.strokeRect(-90,-20,32,24)
  c.fillStyle=navy;c.fillRect(-90,-11,32,15)
  text('CHINA',-74,-15,8,28,navy);text('SAE',-74,-3,13,28,paper)
  text('中国汽车工程学会',18,-13,16,135)
  text('China Society of Automotive Engineers',18,2,7,135)

  // Write the weight as marker strokes, leaving the printed unit upright.
  c.lineCap='round';c.lineWidth=5;c.strokeStyle=ink
  c.stroke(new Path2D('M-58 30 C-53 16 -34 19 -40 33 Q-43 42 -57 54 L-36 50 M-26 25 Q-2 14 -11 29 L-21 37 C2 28 -7 57 -24 50 M11 20 L0 42 24 39 M19 19 L14 53'))
  text('kg',44,39,25,33)
  c.fillRect(-65,61,130,3)
  c.restore()
}
