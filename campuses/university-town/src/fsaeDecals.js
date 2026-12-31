// The interlocking GDUT letters have open counters. Leave those areas clear
// so the metal below shows through, including the gaps under the G and T.
export function drawTeamMark(c,x,y,width,height){
  c.save()
  c.translate(x,y);c.scale(width/267,height/102);c.translate(-162,-108)
  const gold='#ffbe0c'
  const outline=d=>{
    const shape=new Path2D(d)
    c.lineJoin='round';c.strokeStyle='#08080a';c.lineWidth=12;c.stroke(shape)
    c.fillStyle=gold;c.fill(shape)
  }
  outline('M35 153 Q95 87 153 80 L149 97 Q107 104 73 139 H108 L115 117 H130 L118 153Z')
  outline('M90 130 L103 117 H113 L108 130Z')
  outline('M120 153 L124 141 H151 L166 87 H156 L160 72 H183 L186 91 L170 153Z')
  outline('M176 153 L190 106 H198 L188 140 H204 L214 106 H226 L213 153 H203 L206 140 H203 L199 153Z')
  outline('M208 83 L218 63 H290 L280 83 H252 L234 153 H218 L236 83Z')
  c.fillStyle='#08080a'
  c.fill(new Path2D('M150 80 L156 80 L150 99 L145 99Z M111 116 H115 L110 132 H106Z M123 138 H176 V141 H123Z M151 88 H157 L144 138 H138Z M135 140 H138 L134 154 H131Z M165 118 H196 V121 H165Z M183 121 H186 L181 138 H178Z M219 139 H242 V142 H219Z M267 62 H271 L265 84 H261Z M277 62 H280 L274 84 H270Z'))
  c.restore()
}

// The italic, cut-corner 极速拍档 wordmark is drawn explicitly. Synthetic
// italics on a Chinese fallback font vary between browsers and operating systems.
export function drawSpeedster(c,x,y,reverse){
  c.save();c.translate(x,y)
  c.rotate(.19)
  c.scale(reverse?-.33:.33,.44)
  c.transform(1,0,reverse?-.51:-.17,1,0,0);c.translate(-211,-43)
  c.fillStyle='#f9fafa'
  function glyph(d){
    c.fill(new Path2D(d))
    c.translate(109,0)
  }
  c.save()
  // 极
  glyph('M9 0 H30 V11 H41 V20 H30 V84 L14 95 V20 H6 L0 11 H14 V7Z M3 23 H11 V72 L1 83Z M33 23 H42 V79 L33 71Z M41 2 H91 L84 30 H101 L88 63 L103 87 H83 L78 78 L73 87 H55 L69 63 L59 42 V83 L44 88 V12 H41Z M59 12 V30 H67 L72 12Z M73 40 L79 51 L83 40Z')
  // 速
  glyph('M2 2 H21 V12 H9Z M0 16 H22 V78 H101 V87 H4 L8 80 V25Z M26 5 H53 L49 0 H71 V5 H101 V15 H71 V20 H98 V48 H85 L100 74 H82 L71 51 V74 H54 V51 L42 74 H26 L40 48 H28 V20 H54 V15 H26Z M43 29 V39 H54 V29Z M71 29 V39 H82 V29Z')
  // 拍
  glyph('M8 0 H30 V12 H42 V22 H30 V38 L42 34 V45 L30 50 V88 H6 L14 78 V55 L1 60 V48 L14 43 V22 H6 L0 12 H14 V7Z M44 12 H57 L65 0 H85 L76 12 H99 V87 H44Z M61 23 V43 H82 V23Z M61 54 V77 H82 V54Z')
  // 档
  glyph('M9 0 H30 V12 H41 V22 H30 V87 H14 V22 H6 L0 12 H14 V6Z M3 25 H11 V80 L2 87Z M33 25 H41 V86 L33 78Z M45 2 H58 L61 24 H48Z M64 0 H80 V30 H99 V87 H44 V77 H82 V63 H47 V53 H82 V40 H44 V30 H64Z M87 2 H100 L96 24 H83Z')
  c.restore()
  c.font='900 17px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle'
  for(const [i,letter] of Array.from('SPEEDSTER').entries())c.fillText(letter,58+i*39,100)
  c.restore()
}

export function drawYato(c,x,y,reverse){
  c.save();c.translate(x,y);c.rotate(.15)
  c.scale(reverse?-.88:.88,1)
  // The emblem is always on the wheel side of the letters.
  c.translate(reverse?0:104,0)
  c.fillStyle='#f9fafa'
  c.fill(new Path2D('M-79 -15 H-70 L-57 5 H-66Z M-68 -15 H-58 L-40 14 H-74 L-79 6 L-74 -2 L-69 6 H-55Z'))
  c.textAlign='center';c.textBaseline='middle'
  c.font='bold 9px Arial, sans-serif';c.fillText('®',-51,-11)
  c.translate(reverse?26:-130,1);c.font='900 39px Arial, sans-serif'
  c.scale(98/c.measureText('YATO').width,1);c.fillText('YATO',0,0)
  c.restore()
}
