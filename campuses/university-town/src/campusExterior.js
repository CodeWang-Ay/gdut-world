import {academicBlocks} from './academicPlan.js'
import * as T from 'three'
import {residences,westRoomEdge} from './eastBridges.js'
import {blocks} from './campusPlan.js'
import {isBrickDorm,isSplitDorm,northSites} from './eastDirectory.js'
import {boxKit,paint,randomSource} from './materials.js'
import {buildWest14Parking} from './west14Parking.js'
import {buildFourthVerge} from './fourthDiningVerge.js'
import {westFacade} from './westFacades.js'
import {isWestDorm} from './westDirectory.js'
import {westCanteens} from './westCanteens.js'

// Street façades use a repeating module with baked window reveals. Mullions,
// wrap-around galleries, roof coping and parapets project from the shell.
export function campusExterior(scene){
  westCanteens(scene)
  buildFourthVerge(scene)
  buildWest14Parking(scene)
  const random=randomSource(173)
  const {box:b,line,done}=boxKit(scene,12)
  const stone='#e2d7be',chalk='#faf0cf',warm='#ce8769',steel='#435960'
  const pane=type=>{
    const dorm=type==='dorm',curtain=type==='glass'
    const map=paint(512,128,(c,w,h)=>{
      c.fillStyle=curtain?'#456070':dorm?'#b7aea0':'#d0cabb';c.fillRect(0,0,w,h)
      for(let i=0;i<4;i++){
        const x=i*128
        const g=c.createLinearGradient(0,0,0,h)
        g.addColorStop(0,'#243647');g.addColorStop(.34,['#667e80','#516970','#64818d','#83989a'][i]);g.addColorStop(.9,'#384952')
        const l=curtain?0:9,s=curtain?0:18,H=curtain?128:84
        c.fillStyle=g;c.fillRect(x+l,s,128-l*2,H)
        c.fillStyle='#293b46'
        for(let j=0;j<=4;j++)c.fillRect(x+l+(128-l*2)*j/4,s,2.5,H)
        for(const y of [s,s+H*.3,s+H-3])c.fillRect(x+l,y,128-l*2,3)
        if(dorm){
          c.fillStyle='#ddc9a6';c.fillRect(x+3,9,17,118)
          c.fillStyle=['#cf7f64','#d7bb70','#c4d3d7','#72949b'][i];c.fillRect(x+24,34,25,48)
          c.fillStyle='#b9c5bc';c.fillRect(x+80,72,28,28)
          c.fillStyle='#526061';c.beginPath();c.arc(x+94,86,10,0,Math.PI*2);c.fill()
          c.fillStyle='#74988e';for(let k=0;k<4;k++)c.fillRect(x,83+8*k,128,4)
        }
      }
      const shade=c.createLinearGradient(0,0,0,h)
      shade.addColorStop(0,'#1e22269a');shade.addColorStop(.56,'#25233508');shade.addColorStop(1,'#0e101435')
      c.fillStyle=shade;c.fillRect(0,0,w,h)
    })
    map.repeat.set(4,1)
    return new T.MeshLambertMaterial({map,userData:{campusWindows:type}})
  }
  const rooms=pane('dorm'),windows=pane('class'),mirror=pane('glass')
  function sign(txt,x,y,z,w,h,ang=0,bg='#175555',fg='#fff1c2'){
    const map=paint(1024,Math.round(1024*h/w),(c,W,H)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,H)
      c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
      c.font='bold '+H*.64+'px "PingFang SC",sans-serif';c.fillText(txt,W/2,H*.53,W*.93)
    })
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    m.rotation.y=ang;m.position.set(x,y,z);scene.add(m)
  }
  function wing(x,z,w,d,n,style,open=false,raised=false){
    const dorm=style==='dorm',height=dorm?3.3:4.12,h=n*height
    const eastDorm=dorm&&x>800&&z>169
    const accent=eastDorm&&x>1050&&x<1159?'#e8edea':warm
    const pale=dorm?'#ece7d9':stone
    const base=raised?height:0
    b(pale,x,(h+base)/2,z,w-.4,h-base,d-.4)
    for(let j=raised?1:0;j<n;j++){
      const y=height*j
      b(dorm?rooms:windows,x,y+height*.49,z,w,height*.94,d)
      b(eastDorm?accent:dorm&&j===1?warm:pale,x,y+height-.16,z,w+.52,.39,d+.48)
      if(eastDorm&&!open){
        const edge=z+d/2
        b(accent,x,y+.28,edge+.1,w,.52,.58)
        b('#3d5358',x,y+1.04,edge+.29,w,.086,.064)
        if(!j){
          const bays=Math.round(w/4.76)
          for(let i=0;i<=bays;i++)b(pale,x-w/2+i*w/bays,h/2,edge+.25,.21,h,.32)
          for(const a of [-1,1])b(accent,x+a*(w/2-2.4),h/2,edge+.31,1.83,h,.76)
        }
      }
    }
    b(chalk,x,h+.2,z,w+.62,.47,d+.55)
    b(dorm?'#a5a699':'#948f80',x,h+.46,z,w-.55,.073,d-.5)
    for(const side of [-1,1])b(pale,x+(w*.5-4)*side,h+.95,z,5,1.06,Math.min(5,d*.62))
  }
  for(const block of blocks){
    const [x,z,w,d,kind,title]=block
    if(['auditorium','culture','research','valley','teaching','shop','hall'].includes(kind)||academicBlocks.includes(block)||northSites.includes(block))continue
    const n=kind==='dorm'?7:5+Math.floor(random()*2)
    if(isWestDorm(title)||westFacade(block,b,sign))continue
    const row=residences.find(b=>b.name===title)
    if(row?.court||isBrickDorm(title)||isSplitDorm(title))continue // The full courtyard model supplies both elevations.
    if(row){
      const {r,s,n:north}=row,l=westRoomEdge
      const depth=s-north-2.5,span=r-l,cx=(l+r)/2
      const t=Math.min(depth/2,6.1)
      wing(cx,north+t/2,span,t,n,kind,false,true)
      wing(cx,s-2.5-t/2,span,t,n,kind,true,true)
      for(const u of [l+2,cx,r-2])b(stone,u,13.2,z-1.25,4,19.8,depth-2*t+.12)
      sign(title+'栋',cx,3.93,s+.14,5.3,1,0)
      continue
    }
    if((kind==='dorm'||kind==='class')&&d>=18){
      const t=d*.37
      for(const s of [-1,1])wing(x,z+s*(d-t)/2,w,t,n,kind)
      for(const k of [0,1,2])b(stone,x+(w/2-2)*(k-1),n*1.66,z,4,n*3.32,d*.3)
    }else wing(x,z,w,d,n,kind)
    if(title&&kind==='dorm'){
      const text=title+'栋'
      for(const side of [-1,1]){
        const face=z+side*(d/2+.91)
        b(steel,x,3.97,face,6.24,1.58,.2)
        sign(text,x,3.97,face+side*.11,6.12,1.47,side<0?Math.PI:0)
        sign(text,x+side*(w/2+.36),5.55,z,4.78,1.43,side*Math.PI/2)
      }
    }else if(title){
      sign(title,x,3.12,z+d/2+.12,11,1.55)
    }
  }
  // The hall rises from the continuous 7.2 m promenade. The louvres
  // flare out towards the clerestory, below a wide overhanging roof.
  const sandstone='#d3c6b2',rail='#f6f4e9'
  b(stone,562,3.58,504,78,7.16,72)
  for(const h of [1.76,5.25])b(mirror,562,h,504,78.1,2.69,72.1)
  b(sandstone,562,3.53,504,78.5,.52,72.6)
  // Tuck the plinth below the adjoining 7.20 m promenade.
  b(stone,562,6.9,504,79.96,.54,71.96)
  b('#766f64',562,10.24,504,76,6.13,70)
  function edge(color,y,w,d,h,t){
    for(const side of [-1,1]){
      b(color,562+w/2*side,y,504,t,h,d)
      b(color,562,y,504+d/2*side,w+t,h,t)
    }
  }
  for(let i=0;i<10;i++){
    const w=76.4+i*.47,d=70.4+i*.47,y=7.47+i*.61
    b('#99907e',562,y,504,w,.63,d)
    edge(sandstone,y+.11,w+.45,d+.45,.18,.68)
    edge('#efe5d3',y+.2,w+1.04,d+1.04,.08,.15)
  }
  b(stone,562,13.65,504,82,.47,76)
  b(sandstone,562,15.51,504,74,3.31,68)
  b(mirror,562,15.29,504,74.22,2.32,68.22)
  for(const side of [-1,1]){
    for(let i=-6;i<=6;i++){
      b(stone,562+39.14*side,3.36,504+i*5.92,.39,6.72,.52)
      b(stone,562+i*6.42,3.36,504+36.14*side,.52,6.72,.39)
      b(stone,562+37.19*side,15.56,504+i*5.64,.42,3.35,.32)
      b(stone,562+i*6.12,15.56,504+34.19*side,.32,3.35,.42)
    }
  }
  b(sandstone,562,17.24,504,85.5,.58,81.5)
  b('#e9e1d1',562,17.88,504,87.6,.89,83.8)
  for(const [y,w,d] of [[13.88,81.82,75.82],[18.32,87.32,83.48]]){
    for(let i=1;i<=4;i++)edge(rail,y+i*.25,w,d,.065,.063)
    for(const side of [-1,1])for(let i=-13;i<=13;i++){
      b(rail,562+w/2*side,y+.52,504+i*d/26,.078,1.05,.08)
      b(rail,562+i*w/26,y+.52,504+d/2*side,.08,1.05,.078)
    }
  }
  const corners=[[520,18.33,464],[604,18.33,464],[604,18.33,544],[520,18.33,544]]
  const peak=[562,23.6,504],faces=[]
  for(let j=0;j<4;j++){
    const a=corners[j],c=corners[(j+1)%4]
    faces.push(...a,...peak,...c)
    line('#68b5de',a,peak,.106)
    for(let i=0;i<11;i++){
      const t=i/11
      const edge=p=>p.map((v,k)=>v*(1-t)+peak[k]*t+(k===1?.07:0))
      line(i===0?steel:'#3889b2',edge(a),edge(c),i===0?.18:.086)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(faces,3))
  g.computeVertexNormals()
  const metalRoof=new T.Mesh(g,new T.MeshPhongMaterial({color:'#369cca',shininess:24}))
  metalRoof.name='体育馆 · 金属坡屋顶'
  scene.add(metalRoof)
  sign('广东工业大学体育馆',562,9.02,540.72,21,1.75)
  sign('体 育 馆',601.72,9.02,504,11,1.75,Math.PI/2)
  done()
}
