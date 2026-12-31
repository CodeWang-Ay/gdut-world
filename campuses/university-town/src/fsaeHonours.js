import * as T from 'three'

function race(c,s,x,y,sz,wd,col){
  c.save();c.translate(x,y);c.fillStyle=col;c.textBaseline='middle';c.textAlign='center'
  c.font='italic 900 '+sz+'px "Arial Black",Arial,sans-serif'
  c.scale(wd/c.measureText(s).width,1);c.fillText(s,0,0);c.restore()
}

// The printed face of the upper foil slopes away from the chase camera.
export function trophy(c,x=528,y=84){
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function path(d,col,width){
    c.fillStyle=c.strokeStyle=col
    if(width){c.lineWidth=width;c.stroke(new Path2D(d))}
    else c.fill(new Path2D(d))
  }
  c.save();c.translate(x,y);c.scale(.80,1.39)
  const gold=c.createLinearGradient(-41,0,41,0)
  for(const [t,value]of [[0,'#b06a11'],[.16,'#ffca51'],[.31,'#fff4b7'],[.51,'#fbc045'],[.78,'#ce7814'],[1,'#ffed90']])gold.addColorStop(t,value)
  c.lineJoin='round';c.lineCap='round'
  for(let s of [-1,1]){
    c.save();c.scale(s,1)
    path('M32 -40H55Q54 -4 21 4',gold,7)
    path('M39 -38H51Q48 -13 29 -4','#ffefaa',1.8);c.restore()
  }
  path('M-8 3H8Q2 28 21 32L24 36H-24L-21 32Q-2 28 -8 3Z',gold)
  path('M-39 -49H39C37 24 -37 24 -39 -49Z',gold)
  path('M-39 -43H39','#b5751f',2);rect('#fff1a7',-41,-51,82,5)
  path('M-32 -38Q-32 -9 -14 -4Q-22 -17 -20 -38Z','#fff4b3')
  path('M0 -37L4 -27L15 -26L7 -19L9 -8L0 -14L-9 -8L-7 -19L-15 -26L-4 -27Z','#7b360a')
  path('M-24 36H24L30 48H-30Z',gold);rect('#ffdb6b',-32,48,64,5);rect('#8f5017',-22,38,44,4)
  c.restore()
}

function drumstick(ctx,x,y,size){
  ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100)
  ctx.lineCap='round';ctx.lineJoin='round'
  const bone=new Path2D('M-7 17L-24 34 C-19 47 -39 53 -40 39 C-56 36 -48 19 -36 24L-20 6Z')
  const meat=new Path2D('M-21 19 Q-33 9 -23 -7 C-15 -24 -17 -37 4 -43 C37 -52 59 -13 36 10 C28 19 11 17 0 24 Q-11 31 -21 19Z')
  for(const p of [bone,meat]){ctx.lineWidth=12;ctx.strokeStyle='#fff7dc';ctx.stroke(p)}
  for(const p of [bone,meat]){ctx.fillStyle=p===bone?'#fff1da':'#ea731e';ctx.fill(p);ctx.lineWidth=4.5;ctx.strokeStyle='#431b16';ctx.stroke(p)}
  ctx.fillStyle='#ffb62e';ctx.fill(new Path2D('M-17 8Q-18 0 -8 -21C5 -55 46 -31 29 -9Q19 4 4 5T-17 8Z'))
  ctx.strokeStyle='#ffeab0';ctx.lineWidth=5;ctx.stroke(new Path2D('M-6 -19Q0 -31 12 -31'))
  ctx.fillStyle='#953716'
  for(const [a,b]of [[-6,13],[23,-7],[14,1],[5,12]]){ctx.beginPath();ctx.arc(a,b,2.6,0,Math.PI*2);ctx.fill()}
  ctx.restore()
}

export function skirtDecal(c,reverse){
  c.save()
  c.translate(234,301)
  if(reverse)c.scale(-1,1)
  c.fillStyle='#12151d';c.fill(new Path2D('M-120 -33H120L106 34H-134Z'))
  drumstick(c,-81,-1,58)
  race(c,'52,000+',30,1,40,141,'#ffdb70')
  c.restore()
}

// Leave the LCD and both steering wheel selectors clear.
export function wheelSticker(wheel){
  if(typeof document==='undefined')return
  const st=document.createElement('canvas');st.width=512;st.height=216
  const a=st.getContext('2d')
  a.lineJoin='round';a.lineWidth=10;a.strokeStyle='#fff9e5'
  const banner=new Path2D('M110 24L498 15L464 179L85 197Z')
  a.fillStyle='#c50922';a.fill(banner);a.stroke(banner)
  a.fillStyle='#fff5c3';a.font='italic 900 63px "PingFang SC", "Microsoft YaHei", sans-serif';a.textBaseline='middle';a.textAlign='center'
  a.save();a.translate(331,105);a.rotate(-.036);a.fillText('今晚加鸡腿！',0,0,296);a.restore()
  drumstick(a,85,107,169)
  const map=new T.CanvasTexture(st);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const decal=new T.Mesh(new T.PlaneGeometry(.061,.0257),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,side:T.FrontSide}))
  decal.name='989 · 今晚加鸡腿！';decal.position.set(0,-.046,.0088)
  wheel.add(decal)
  return decal
}
