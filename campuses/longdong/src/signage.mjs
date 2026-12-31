// Readable, locally typeset wayfinding and reading displays. All dimensions are metres.
import * as T from 'three'
const sans='"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif'
const serif='"Songti SC","STSong","Noto Serif SC",serif'
const tau=2*Math.PI
const accents=['#bc583e','#368477','#e3ab45','#4f7395','#9b4859','#6e8158']
function lettering(ctx,text,x,y,maxW,size,colour,weight=600,font=sans,align='center'){
  ctx.textAlign=align
  ctx.textBaseline='middle'
  ctx.font=weight+' '+size+'px '+font
  const fit=Math.min(1,maxW/Math.max(1,ctx.measureText(text).width))
  if(fit<1)ctx.font=weight+' '+size*fit+'px '+font
  ctx.fillStyle=colour
  ctx.fillText(text,x,y,maxW)
}
function ellipse(ctx,x,y,w,h,a,fill){
  ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,tau)
  ctx.fillStyle=fill;ctx.fill()
}
// A spray of blossoms and foliage behind two curved fans of pages.
function illustration(c,x,y,scale,accent){
  c.save();c.translate(x,y);c.scale(scale,scale)
  for(let i=-2;i<=2;i++){
    const a=i*.55,dx=Math.sin(a)*110,dy=-53-Math.cos(a)*73-14*(i%2)
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(12*i,dy*.84,dx,dy)
    c.lineWidth=2.6;c.strokeStyle='#517b64';c.stroke()
    for(let j of [-1,1]){
      ellipse(c,dx*.61+j*12,dy*.7,20,6,.8*j,'#61967e')
      ellipse(c,dx*.8+j*8,dy*.8,12,4,1.1*j,'#8fb18a')
    }
    const radius=13+5*Math.cos(i*2)
    for(let n=0;n<6;n++){
      const t=n*tau/6+i
      ellipse(c,dx+radius*Math.cos(t),dy+radius*Math.sin(t),radius*.87,radius*.55,t,i%2?'#eda965':accent)
    }
    ellipse(c,dx,dy,6.3,6.3,0,'#ffd78c')
  }
  for(let side of [-1,1]){
    c.save();c.scale(side,1)
    const paper=['#346673','#cba074','#ffecd2','#e2ccac','#fff9e8']
    paper.forEach((color,i)=>{
      const y=-i*9
      c.beginPath();c.moveTo(0,4-i*1.4)
      c.quadraticCurveTo(32+i*5,-12+y*1.9,124-i*6,-4+y)
      c.lineTo(119-i*6,-27+y)
      c.quadraticCurveTo(49,-55+y*1.8,0,-19-i*1.3)
      c.closePath();c.fillStyle=color;c.fill()
    })
    c.restore()
  }
  c.restore()
}
// A teachers' day slide drawn from the supplied atrium reference, with
// broad sunflower petals and a red ribbon over the open book.
function teachersDay(c,W,H){
  c.save();c.scale(W/960,H/600)
  const bg=c.createLinearGradient(0,280,950,20)
  bg.addColorStop(0,'#e9f6ff');bg.addColorStop(.51,'#fffafd');bg.addColorStop(1,'#ffdc9f')
  c.fillStyle=bg;c.fillRect(0,0,960,600)
  c.fillStyle='#ee6b49';c.fillRect(907,0,18,400)
  c.fillStyle='#b71638';c.fillRect(925,0,35,400)
  const strip=c.createLinearGradient(0,385,0,600)
  strip.addColorStop(0,'#ff8549');strip.addColorStop(.16,'#bf4b27')
  strip.addColorStop(.2,'#fcb44e');strip.addColorStop(.76,'#ffe294')
  strip.addColorStop(.78,'#e01936');strip.addColorStop(1,'#96092b')
  c.fillStyle=strip;c.fillRect(0,385,960,215)
  lettering(c,'广东工业大学图书馆    龙洞校区馆',47,52,385,18,'#354559',500,sans,'left')
  const brush='"Kaiti SC","STKaiti","KaiTi","STSong",serif'
  const ink=c.createLinearGradient(62,184,420,269)
  ink.addColorStop(0,'#008c9b');ink.addColorStop(.54,'#1b677c');ink.addColorStop(1,'#1a546c')
  c.save();c.translate(37,262);c.transform(1,-.056,-.08,1,0,0)
  Array.from('老师您辛苦了！').forEach((v,j)=>{
    const size=[135,87,82,87,129,93,96][j]
    lettering(c,v,[52,124,193,253,332,401,460][j],0,size*.89,size,ink,700,brush)
  })
  c.restore()
  for(let j=0;j<4;j++){
    let u=814+Math.sin(j*2)*16,v=487-j*44
    c.fillStyle=['#e10b48','#70347c','#bb3025','#0c836f'][j];c.fillRect(u,v,188,46)
    c.fillStyle='#ffe1b4';c.fillRect(u+9,v+6,178,31)
    c.fillStyle='#e4a56b';c.fillRect(u+17,v+24,178,3)
  }
  for(let j=0;j<17;j++){
    const a=(j/16-.5)*1.36,l=242+115*Math.cos(j*2.04)
    const x=705+Math.sin(a)*l,y=438-Math.cos(a)*l
    c.beginPath();c.moveTo(700,531);c.quadraticCurveTo(695,360,x,y)
    c.strokeStyle='#678256';c.lineWidth=4;c.stroke()
    ellipse(c,x,y,19,54,a+.21,j%2?'#5eaca5':'#9ec29c')
    for(let k=0;k<5;k++){
      const u=k*tau/5+a
      ellipse(c,x+13*Math.cos(u),y-32+13*Math.sin(u),14,10,u,j%2?'#fff4df':'#f5bcad')
    }
  }
  function sunflower(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r)
    for(let k=0;k<32;k++){
      const a=k*tau/32,d=.67+.058*Math.sin(19*a)
      ellipse(c,d*Math.cos(a),d*Math.sin(a),.4,.111,a,k%2?'#ffac18':'#ffda39')
    }
    for(let k=0;k<26;k++){
      const a=k*tau/26
      ellipse(c,.532*Math.cos(a),.532*Math.sin(a),.25,.089,a,k%2?'#ffce4b':'#f78624')
    }
    ellipse(c,0,0,.426,.426,0,'#ad3f18')
    for(let j=0;j<140;j++){
      const d=.0325*Math.sqrt(j),a=2.4*j
      ellipse(c,d*Math.cos(a),d*Math.sin(a),.025,.021,a,j%3?'#6e2611':'#f58830')
    }
    c.restore()
  }
  sunflower(706,196,99);sunflower(609,280,83);sunflower(756,310,105)
  for(let side of [-1,1]){
    c.save();c.translate(548,514);c.scale(side,1)
    for(let j=0;j<6;j++){
      c.beginPath();c.moveTo(0,0)
      c.quadraticCurveTo(28,-24-12*j,136-j*6,-6-9*j)
      c.lineTo(111-j*4,-94-7*j)
      c.quadraticCurveTo(41,-113-8*j,0,-82)
      c.fillStyle=['#b92f2a','#da2740','#f7a355','#fdf2cf','#ffc89e','#fffcec'][j]
      c.fill()
    }
    c.restore()
    c.save();c.translate(702,458);c.scale(side,1)
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(126,-86,120,21,0,0)
    c.fillStyle='#e51d30';c.fill()
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(29,1,72,89);c.lineTo(35,76);c.closePath()
    c.fillStyle='#ff4f22';c.fill()
    c.restore()
  }
  ellipse(c,702,458,19,16,0,'#d9291d')
  c.save();c.translate(150,472);c.rotate(-.117)
  c.fillStyle='#fff9e3';c.fillRect(-73,-33,146,65)
  lettering(c,'教师节快乐',0,0,124,22,'#a53320',600,brush)
  c.restore();c.restore()
}
function libraryDisplay(c,W,H,entry){
  if(entry.text.includes('老师'))return teachersDay(c,W,H)
  const words=entry.text.split(/\n+/).filter(Boolean)
  const grad=c.createLinearGradient(0,0,W,H)
  grad.addColorStop(0,entry.bg);grad.addColorStop(1,'#06435c')
  c.fillStyle=grad;c.fillRect(0,0,W,H)
  for(let j=0;j<9;j++){
    c.strokeStyle='#ade4e536';c.lineWidth=H*.003
    c.beginPath();c.moveTo(0,H*(.91+j*.015))
    c.bezierCurveTo(W*.29,H*(.81+j*.018),W*.67,H*(1.28-j*.031),W,H*(.53-j*.023))
    c.stroke()
  }
  const x=W*.775,y=H*.495,r=Math.min(H*.31,W*.183)
  ellipse(c,x,y,r,r,0,'#f8edda')
  illustration(c,x,y+r*.56,r/145,'#d25b57')
  const line=(t,y,h,ink,weight,font)=>lettering(c,t,W*.057,H*y,W*.515,H*h,ink,weight,font,'left')
  if(words.length>2)line(words[0],.18,.068,entry.fg,500)
  c.fillStyle='#ffc974';c.fillRect(W*.058,H*.295,W*.094,H*.011)
  line(words.at(-2)||words[0],.47,.139,entry.fg,700,serif)
  if(words.length>1)line(words.at(-1),.674,.072,'#ffdfac',500)
}
function poster(c,W,H,entry){
  const idx=['书香广工','知行合一','阅读推广','馆藏精选','经典研读','新书推荐'].indexOf(entry.text)
  const accent=accents[Math.max(0,idx)%accents.length]
  c.strokeStyle=accent;c.lineWidth=W*.005;c.strokeRect(.045*W,.031*H,.91*W,.938*H)
  c.fillStyle=accent;c.fillRect(.43*W,.098*H,.14*W,.009*H)
  lettering(c,entry.text,.5*W,.22*H,.8*W,.112*H,entry.fg,700,serif)
  ellipse(c,.5*W,.55*H,.34*W,.34*W,0,'#fff9ed')
  illustration(c,W*.5,H*.708,W*.00298,accent)
  lettering(c,'龙洞校区图书馆',W*.5,H*.876,W*.75,H*.047,accent,600)
}
function paint(ctx,W,H,entry){
  const {text,bg,fg}=entry
  ctx.fillStyle=bg;ctx.fillRect(-6,-6,W+12,H+12)
  ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
  if(entry.w>4&&entry.h>2)return libraryDisplay(ctx,W,H,entry)
  if(entry.h>entry.w*1.3)return poster(ctx,W,H,entry)
  const parts=text.split(/\n+/)
  if(/^第 .*层/.test(text)&&parts.length===3){
    ctx.fillStyle=fg;ctx.fillRect(0,0,W,H*.33)
    lettering(ctx,parts[0],W*.5,H*.172,W*.76,H*.199,bg,700)
    const rooms=parts[1].trim().split(/\s+/)
    rooms.forEach((room,i)=>{
      const left=i<rooms.length/2,row=i%(rooms.length/2)
      const word=left?'← '+room:room+' →'
      lettering(ctx,word,W*(left?.25:.75),H*(.48+.166*row),W*.41,H*.11,fg,600)
    })
    ctx.fillRect(W*.09,H*.778,W*.82,1)
    lettering(ctx,parts[2],W*.5,H*.877,W*.65,H*.078,fg,600)
    return
  }
  const floor=text.match(/^(\d[FM])  ([^ ].*)$/)
  if(floor&&!floor[2].includes('  ')&&entry.h<.25){
    lettering(ctx,floor[1],W*.15,H*.516,W*.22,H*.74,fg,700)
    ctx.fillStyle=fg;ctx.fillRect(.287*W,.21*H,W*.0035,.58*H)
    lettering(ctx,floor[2],W*.34,H*.516,W*.63,H*.69,fg,500,sans,'left')
    return
  }
  const formula=text.includes('='),clock=/^\d\d:/.test(text)
  if(!formula&&!clock&&entry.h>.24){
    const sheen=ctx.createLinearGradient(0,0,0,H)
    sheen.addColorStop(0,'#ffffff1d');sheen.addColorStop(.36,'#ffffff04');sheen.addColorStop(1,'#00000012')
    ctx.fillStyle=sheen;ctx.fillRect(0,0,W,H)
    ctx.strokeStyle='#ffffff38';ctx.lineWidth=1;ctx.strokeRect(1,1,W-2,H-2)
  }
  const lines=text.split('\n')
  const height=H/lines.length
  lines.forEach((t,i)=>{
    const size=height*(formula?.77:clock?.72:/^\d{3}$/.test(text)?.76:.644)
    const font=clock?'Menlo,Consolas,monospace':formula?serif:sans
    lettering(ctx,t,W/2,height*(i+.524),W*.937,size,fg,formula?500:650,font)
  })
}
// Pack unique plaques into shared atlases. Gutters keep neighbouring signs
// out of filtered text at an oblique viewing angle.
function atlas(entries){
  const size=2048,gutter=4
  let x=size,y=size,row=0,sheet,material
  for(let e of entries.sort((a,b)=>b.height-a.height)){
    const w=e.width+2*gutter,h=e.height+2*gutter
    if(x+w>size){x=0;y+=row;row=0}
    if(y+h>size){
      sheet=document.createElement('canvas')
      sheet.width=sheet.height=size
      const map=new T.CanvasTexture(sheet)
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
      material=new T.MeshBasicMaterial({map,toneMapped:false})
      x=0;y=0;row=0
    }
    const c=sheet.getContext('2d')
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
    c.translate(x+gutter,y+gutter);paint(c,e.width,e.height,e);c.restore()
    const geom=new T.PlaneGeometry(e.w,e.h)
    const uv=geom.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,
      (x+gutter+uv.getX(j)*e.width)/size,
      1-(y+gutter+(1-uv.getY(j))*e.height)/size)
    e.geometry=geom;e.material=material
    row=Math.max(row,h);x+=w
  }
}
export function signage(labels=[]){
  const root=new T.Group(),unique=new Map()
  root.name='室内导视与阅读展板'
  const list=labels.map(l=>{
    const {w,h,text,bg='#205d59',fg='#fffefa'}=l
    const key=JSON.stringify([w,h,text,bg,fg])
    if(!unique.has(key)){
      const density=h>2&&w>4?155:h>1?99:Math.min(269,Math.max(125,46/h))
      const width=Math.min(1024,Math.max(80,Math.ceil(w*density)))
      unique.set(key,{w,h,text,bg,fg,width,height:Math.min(768,Math.ceil(width*h/w))})
    }
    return unique.get(key)
  })
  atlas([...unique.values()])
  labels.forEach(({a=0,x,y,z,w,text,group},i)=>{
    const {geometry,material}=list[i]
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x-.009*Math.sin(a),y,z+.009*Math.cos(a))
    mesh.rotation.y=-a
    mesh.name=text;mesh.userData.group=group
    mesh.userData.rangeSq=Math.min(53,32+w*4.2)**2
    mesh.updateMatrix();mesh.matrixAutoUpdate=false
    root.add(mesh)
  })
  function refresh(position){
    for(const m of root.children)m.visible=m.position.distanceToSquared(position)<=m.userData.rangeSq
  }
  return {root,refresh}
}
