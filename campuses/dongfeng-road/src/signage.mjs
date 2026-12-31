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
function paint(ctx,W,H,entry){
  const {text,bg,fg}=entry
  ctx.fillStyle=bg;ctx.fillRect(-6,-6,W+12,H+12)
  ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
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
