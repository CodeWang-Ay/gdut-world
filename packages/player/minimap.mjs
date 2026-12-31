// The five outdoor maps use different base layers and the same north-up
// 180-metre window. Indoor floor plans draw directly on the same canvas.
export function miniMap({tile,scale},{sites,redraw}){
  const canvas=document.querySelector('#locator'),g=canvas.getContext('2d')
  const mid=canvas.width/2,units=mid/90,radius=90*scale
  let font=0,labels=[]
  new ResizeObserver(([entry])=>{
    const width=entry.contentRect.width
    // Keep small touch layouts clear until the user expands the map.
    font=width>=120?Math.round(Math.min(24,canvas.width*10.5/width)):0
    if(!font){if(width)redraw();return}
    g.font='600 '+font+'px system-ui'
    labels=sites.map(({x,z,short,title})=>{
      const text=short||title
      return {x,z,text,half:g.measureText(text).width/2+4}
    })
    redraw()
  }).observe(canvas)

  function names(p){
    const drawn=[]
    g.font='600 '+font+'px system-ui'
    g.textAlign='center'
    g.textBaseline='middle'
    for(const site of labels){
      const x=(site.x-p.x)*units,half=site.half,h=font*.68
      let y=(site.z-p.z)*units
      if(Math.abs(x)<half+22&&Math.abs(y)<h+26)y=(y<0?-1:1)*(h+27)
      if(y-h< -mid+36||Math.hypot(Math.abs(x)+half,Math.abs(y)+h)>mid-4)continue
      if(drawn.some(d=>Math.abs(x-d.x)<half+d.half+4&&Math.abs(y-d.y)<2*h+4))continue
      drawn.push({x,y,half})
      g.fillStyle='#fffef0df'
      g.fillRect(x-half,y-h,half*2,h*2)
      g.fillStyle='#103d40'
      g.fillText(site.text,x,y)
    }
  }
  return (p,guide)=>{
    g.setTransform(1,0,0,1,0,0)
    g.fillStyle='#cbd5cf';g.fillRect(0,0,mid*2,mid*2)
    g.drawImage(tile,tile.width/2+p.x*scale-radius,tile.height/2+p.z*scale-radius,radius*2,radius*2,0,0,mid*2,mid*2)
    g.translate(mid,mid)
    if(guide?.route){
      g.beginPath();g.moveTo(0,0)
      for(const [x,z] of guide.route.path.slice(guide.i))g.lineTo((x-p.x)*units,(z-p.z)*units)
      g.lineWidth=5;g.strokeStyle='#ce712d';g.stroke()
    }
    g.save()
    g.rotate(-p.yaw)
    const grd=g.createRadialGradient(0,0,8,0,0,110)
    grd.addColorStop(0,'#007d79b3');grd.addColorStop(1,'#007d7900')
    g.beginPath();g.moveTo(0,0);g.arc(0,0,111,-2.32,-.82);g.fillStyle=grd;g.fill()
    g.beginPath();g.moveTo(0,-22);g.lineTo(15,15);g.lineTo(0,9);g.lineTo(-15,15);g.closePath()
    g.strokeStyle='#fff';g.lineWidth=6;g.lineJoin='round';g.stroke();g.fillStyle='#006761';g.fill()
    g.restore()
    if(font)names(p)
  }
}
