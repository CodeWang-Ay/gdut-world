// Work in CSS pixels. Two screens at the same orbit distance can have
// completely different amounts of space between adjacent dormitory roofs.
export function schoolDensity(scale){
  const detailed=scale>=.45
  const font=scale>=.89?14:scale>=.69?13:scale>=.55?12:11
  return {detailed,font,compact:scale<.55}
}

const weight=ch=>ch===' ' ? .3 : ch.charCodeAt(0)<128 ? .65 : 1
export function schoolLayout(points,width,height,scale,controls=[]){
  const {font,compact}=schoolDensity(scale)
  const boxes=[]
  for(const p of points){
    if(p.x<0||p.y<0||p.x>width||p.y>height)continue
    const small=p.kind==='dorm'
    const major=p.kind==='place'||p.kind==='region'
    const size=small?Math.max(11,font-1):font
    const h=size+(small?5:major?10:7)
    const pad=small?7:p.kind==='region'?19:major&&!compact?21:12
    const w=Math.ceil([...p.name].reduce((n,ch)=>n+weight(ch)*size,pad))
    if(w>width-10)continue
    const x=Math.max(5+w/2,Math.min(width-5-w/2,p.x))
    boxes.push({...p,w,h,size,cx:x,cy:p.y})
  }

  // Spread close rows around their original centres, rather than pushing
  // a whole stack north of the buildings it belongs to. Bound the motion
  // so a label never migrates across the campus when the view is tilted.
  for(let pass=0;pass<12;pass++){
    let moved=false
    for(let i=0;i<boxes.length;i++){
      const a=boxes[i]
      for(let j=0;j<i;j++){
        const b=boxes[j]
        const dx=a.cx-b.cx,dy=a.cy-b.cy
        const oy=(a.h+b.h)/2+2-Math.abs(dy)
        if(oy<=.1)continue
        const ox=(a.w+b.w)/2+3-Math.abs(dx)
        if(ox<=.1)continue
        if(ox<oy*1.25||Math.abs(dy)<2&&ox<24){
          const shift=Math.sign(dx||1)*ox*.5
          a.cx+=shift;b.cx-=shift
        }else{
          const shift=Math.sign(dy||1)*oy*.5
          a.cy+=shift;b.cy-=shift
        }
        moved=true
      }
      // Nudge the first row clear of the toolbar on short laptop screens.
      for(const r of controls){
        if(a.cx+a.w/2<=r.left-3||a.cx-a.w/2>=r.right+3)continue
        const down=r.bottom+4+a.h/2-a.cy
        if(down>0&&down<a.h&&a.cy>=r.top){
          a.cy+=down
          moved=true
        }
      }
    }
    if(!moved)break
  }
  const placed=[]
  for(const box of boxes){
    const {cx,cy,w,h,x,y,kind}=box
    const dx=kind==='dorm'?13:Math.max(20,w*.43)
    const dy=kind==='dorm'?13:h*1.25
    const left=cx-w/2,top=cy-h/2
    if(Math.abs(cx-x)>dx||Math.abs(cy-y)>dy||left<3||top<5||left+w>width-3||top+h>height-5)continue
    if(controls.some(b=>left<b.right+3&&left+w>b.left-3&&top<b.bottom+3&&top+h>b.top-3))continue
    if(placed.some(b=>Math.abs(cx-b.cx)<(w+b.w)/2+1&&Math.abs(cy-b.cy)<(h+b.h)/2+1))continue
    placed.push(box)
  }
  return placed
}

// Reserve the junction first. A nearby roof should never displace it.
const primary=['十字路口','图书馆','体育馆','综合楼','行政楼','南门','文化活动中心','科创实训楼']
const secondary=['一饭','二饭','三饭','四饭','南门广场','南亭门','南田径场','北田径场','东区超市','工大创谷','大教室','中央天桥','游泳池','网球场','教一','教三','理学院','湖上栈桥']

export function panoramaLayout(points,width,height,controls=[]){
  const small=width<760||height<520
  const boxes=[],occupied=[...controls]
  const free=(r,pad=4)=>r.left>=4&&r.top>=5&&r.right<=width-4&&r.bottom<=height-5&&
    !occupied.some(b=>r.left<b.right+pad&&r.right>b.left-pad&&r.top<b.bottom+pad&&r.bottom>b.top-pad)
  const byName=new Map(points.map(p=>[p.name,p]))
  const anchors=[...primary,...secondary].map(name=>byName.get(name)).filter(Boolean)
  function place(p,kind,index){
    const {x,y,name}=p
    if(x<0||x>width||y<0||y>height)return
    const major=kind==='major',region=kind==='region'
    const size=(region?18:major?16:13)-(small?2:0)
    const w=name.length*size+(region?20:major?32:16),h=size+(major?12:9)
    let best
    function consider(cx,cy,w,h,size,gap){
      const rect={left:cx-w/2,right:cx+w/2,top:cy-h/2,bottom:cy+h/2}
      if(!free(rect,region?4:2))return false
      const line=region?null:{left:x-1,right:x+1,top:y-gap,bottom:y}
      if(line&&!free(line,2))return false
      // Keep nearby stems clear. Unpinned district names can also give
      // the neighbouring sign itself a full row of space.
      const pad=region?28:7
      const crowded=anchors.some(q=>q!==p&&q.x>rect.left-pad&&q.x<rect.right+pad&&
        q.y>rect.top-7&&q.y<rect.bottom+(region?40:32))
      if(!best||!crowded)best={rect,line,box:{...p,kind,cx,cy,w,h,size,gap}}
      return !crowded
    }
    if(region){
      // Only unpinned district names can move sideways.
      for(const dx of [0,-w*.6,w*.6,-w,w,-w*1.4,w*1.4]){
        if([0,-28,28,-52,52].some(dy=>consider(x+dx,y+dy,w,h,size)))break
      }
    }else{
      const radius=major?6:5
      const dot={left:x-radius,right:x+radius,top:y-radius,bottom:y+radius}
      if(!free(dot,2))return
      // A shorter sign fits between stacked pins without moving either dot.
      const lift=(major?30+index%3*9:12+index%2*7)*(small ? .65 : 1)
      const compact=major?size-1:11
      for(const [bw,bh,font] of [[w,h,size],[name.length*compact+(major?26:8),compact+6,compact]]){
        if([lift,lift+22,8,lift+42].some(gap=>consider(x,y-gap-bh/2,bw,bh,font,gap)))break
      }
      if(best)occupied.push(dot,best.line)
    }
    if(!best)return
    occupied.push(best.rect)
    boxes.push(best.box)
  }
  for(const [names,kind] of [[primary,'major'],[points.filter(p=>p.kind==='region').map(p=>p.name),'region'],[secondary,'minor']]){
    names.forEach((name,i)=>{
      if(byName.has(name))place(byName.get(name),kind,i)
    })
  }
  return boxes
}
