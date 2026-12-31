import * as T from 'three'
import {boxKit,grain,paint,sharedPaint,randomSource} from './materials.js'
import {STOREY,FLOORS} from './eastPaths.js'
import {WEST} from './westPaths.js'
import {DEPTH,EAST,MIDDLE} from './galleries.js'

// East 8 west stair. The full landings belong to the adjoining galleries.
// +X leads to the half landing. From there -Z is up, +Z is down.
export function buildDormStairs(group,{single=false}={}){
  const stair=new T.Group()
  stair.name='东八 · 西楼梯'
  group.add(stair)
  const {box,line,done}=boxKit(stair)
  const {flight:start,turn,end,mid}=WEST
  const run=turn-start,rise=STOREY/2,steps=12,pitch=run/steps
  const jade='#8fb9a7',pine='#304e48',cream='#e7dfcc',clay='#c88c72'
  const basic=color=>new T.MeshBasicMaterial({color})
  const concrete=basic(0xb2aaa0),underside=basic(0xc7b7a7),lamp=basic(0xfff8d9)
  const random=randomSource(802)

  // One material per surface, shared by all six flights in each direction.
  function terrazzo(w,h,landing){
    const map=typeof document==='undefined'?null:paint(w,h,(c,w,h)=>{
      const wash=c.createLinearGradient(0,0,w,0)
      wash.addColorStop(0,landing?'#bdb9ab':'#dedbd1')
      wash.addColorStop(.22,'#d7d4c9')
      wash.addColorStop(.86,'#d3cfc3')
      wash.addColorStop(1,landing?'#aaa99e':'#aaa69d')
      c.fillStyle=wash;c.fillRect(0,0,w,h)
      for(let i=0;i<w*h/28;i++){
        c.fillStyle=random()>.43?'#71665940':'#ffffff6a'
        c.fillRect(random()*w,random()*h,random()*3+.8,random()*2.7+.8)
      }
      if(landing){
        for(let k=1;k<3;k++){
          c.fillStyle='#867f7380';c.fillRect(k*w/3,0,1.6,h)
        }
        for(let k=1;k<9;k++)c.fillRect(0,k*h/9,w,1.6)
      }else{
        // Two dark non-slip inserts at the leading edge of each tread.
        for(const x of [.113,.192]){
          c.fillStyle='#605e53';c.fillRect(w*x,11,w*.036,h-22)
          c.fillStyle='#f3eddf';c.fillRect(w*(x+.036),11,1.2,h-22)
        }
      }
      grain(c,w,h,random,19)
    })
    return new T.MeshBasicMaterial({map})
  }
  const tread=terrazzo(100,900,false),landing=terrazzo(384,1024,true)

  // Round pipe runs with narrow intermediate uprights and bolted feet.
  const rails=[.292,.548,.803,1.048]
  function guard(a,b,posts,top=jade){
    for(const h of rails){
      const cap=h===rails[3]
      line(cap?top:pine,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],cap?.043:.029)
    }
    for(let j=0;j<=posts;j++){
      const [x,y,z]=a.map((p,k)=>p+(b[k]-p)*j/posts)
      line(pine,[x,y-.023,z],[x,y+1.049,z],.029)
      line(pine,[x,y+.004,z],[x,y+.047,z],.057)
    }
  }
  // A bent return unites the inner handrails without closing the landing.
  function bend(x,y,direction){
    for(const h of rails){
      const cap=h===rails[3]
      let prev=[x,y+h,mid-.111]
      for(let j=1;j<=6;j++){
        const a=j*Math.PI/6
        const next=[x+direction*.111*Math.sin(a),y+h,mid-.111*Math.cos(a)]
        line(cap?jade:pine,prev,next,cap?.043:.029)
        prev=next
      }
    }
  }

  // All signs face the approaching walker and share a single atlas.
  const labels=[]
  function plate(words,x,y,z,width,height,warning=false){
    box(pine,x+.025,y,z,.043,height+.019,width+.019)
    labels.push({words,x,y,z,width,height,warning})
  }
  // Close the space under the lowest half-landing at the edge of the court.
  box(concrete,(start+end)/2,-.087,mid,end-start,.164,5.59)
  box(underside,end-.11,(rise-.27)/2,mid,.2,rise-.27,5.59)
  box(pine,end-.017,.096,mid,.032,.192,5.59)
  for(let j=-2;j<=2;j++){
    const z=mid+j*.974
    box(pine,end-.006,.78,z,.024,.47,.8)
    for(let i=0;i<6;i++)box(cream,end+.008,.57+i*.075,z,.026,.043,.76)
  }
  for(let level=0;level<FLOORS;level++){
    const base=level*STOREY
    // Horizontal railings protect the void along the two full-height corridors.
    for(const s of [-1,1]){
      const z=mid+s*2.737
      box(clay,(start+end)/2,base-.122,z,end-start,.316,.123)
      box(cream,(start+end)/2,base+.069,z,end-start,.07,.126)
      guard([start+.066,base+.076,z],[end-.067,base+.076,z],4)
    }
    if(level===0||level===FLOORS-1){
      const z=mid+(level===0?-1.4:1.4)
      guard([start+.085,base,z-1.28],[start+.085,base,z+1.28],2)
      plate(level===0?(single?'一楼  ·  南侧正门':'一楼  ·  请走东侧出口'):'七楼  ·  顶层',
        start+.014,base+.813,z,1.49,.319,level>0)
    }
    const ways=level===0?'上行  →':level===FLOORS-1?'←  下行':'←  下行　 上行  →'
    plate((level+1)+' F　 ·　'+ways,start+.012,base+2.55,mid,2.79,.412)
    for(const side of [-1,1])box(pine,start+.038,base+2.9,mid+side*1.062,.036,.36,.036)
    if(level>0&&level<FLOORS-1)bend(start+.167,base,-1)
    if(level===FLOORS-1)break
    const half=base+rise
    const mx=(turn+end)/2
    box(underside,mx,half-.156,mid,end-turn,.238,5.594)
    box(landing,mx,half-.021,mid,end-turn,.042,5.596)
    box(clay,end-.034,half-.16,mid,.066,.239,5.6)
    box(cream,end-.054,half+.039,mid,.108,.099,5.6)
    box(concrete,mx,half-.299,mid,.187,.054,1.53)
    box(lamp,mx,half-.332,mid,.134,.027,1.415)
    guard([end-.076,half,mid-2.576],[end-.076,half,mid+2.576],4)
    plate('↰  上行 '+(level+2)+' F     下行 '+(level+1)+' F  ↱',end-.148,half+.8,mid,2.05,.34)
    bend(turn,half,1)

    for(const side of [-1,1]){
      const z=mid+side*1.4, y0=side<0?base+STOREY:base
      const slope=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.atan2(side*rise,run))
      box(underside,(start+turn)/2,(y0+half)/2-.158,z,
        Math.hypot(run,rise)-.08,.172,2.721,slope)
      for(let k=0;k<steps;k++){
        const x=start+(k+.5)*pitch
        const y=y0+side*rise*(k+(side===1?1:0))/steps
        box(concrete,x,y-.115,z,pitch,.227,2.716)
        box(tread,x,y-.021,z,pitch,.042,2.724,side<0?Math.PI:0)
      }
      const outside=mid+side*2.576,inside=mid+side*.111
      guard([start+.073,y0,outside],[turn,half,outside],6)
      guard([turn,half,outside],[end-.076,half,outside],2)
      guard([start+.167,y0,inside],[turn,half,inside],6)
    }
  }
  // Connect to the flat roofs of the two wings. Keep the light well open.
  box(underside,(start+end)/2,23.062,mid,end-start,.158,5.6)
  box(cream,(start+end)/2,23.254,mid,end-start,.25,5.22)
  box(clay,end-.064,23.066,mid,.128,.264,5.42)
  done()

  const legend=labels.map(({words,warning})=>[words,warning])
  const tex=sharedPaint(['dorm-stairs',legend],1024,128*labels.length,(c,w,h)=>{
    labels.forEach(({words,warning},j)=>{
      const y=j*h/labels.length,H=h/labels.length
      c.fillStyle=warning?'#975132':'#215c55';c.fillRect(0,y,w,H)
      c.strokeStyle='#e9e5c8';c.lineWidth=2;c.strokeRect(11,y+6,w-22,H-12)
      c.font='bold 78px "PingFang SC","Microsoft YaHei",sans-serif'
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff9e5'
      c.fillText(words,w/2,y+H*.521,w*.92)
    })
  })
  const positions=[],uv=[],indices=[]
  labels.forEach(({x,y,z,width,height},j)=>{
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      positions.push(x,y+(v-.5)*height,z+(u-.5)*width)
      uv.push(u,1-(j+1-v)/labels.length)
    }
    const i=j*4
    indices.push(i,i+1,i+2,i,i+2,i+3)
  })
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  const signs=new T.Mesh(geometry,new T.MeshBasicMaterial({map:tex}))
  signs.name='西楼梯 · 楼层指引'
  stair.add(signs)
  if(single)return stair
  // Keep the return open to the light well, with the half-landings
  // stacked behind two narrow uprights. Reuse treads, rails and labels.
  const middle=stair.clone()
  middle.name='东八 · 中楼梯'
  middle.position.x=MIDDLE.flight-WEST.flight
  middle.getObjectByName(signs.name).name='中楼梯 · 楼层指引'
  group.add(middle)
  const posts=boxKit(middle)
  for(const side of [-1,1]){
    posts.box(cream,end-.025,11.54,mid+side*1.87,.25,23.08,.28)
  }
  posts.done()
  // Rotate the complete assembly, including the signs and the tactile
  // tread strips. A mirror would reverse the lettering and the handedness.
  const east=stair.clone()
  east.name='东八 · 东楼梯'
  east.rotation.y=Math.PI
  east.position.set(WEST.flight+EAST.flight,0,DEPTH)
  east.getObjectByName(signs.name).name='东楼梯 · 楼层指引'
  group.add(east)
  return east
}
