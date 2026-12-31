import * as T from 'three'
import {EAST_DECK} from './eastPaths.js'
import {paint,grain,randomSource} from './materials.js'
import {DORMS,WEST_ROWS,northEnd} from './eastBoundary.js'

// Eight bays share a texture. Railings, floors and balcony partitions in
// front of it provide real depth when looking down the lane from East 8.
function bayTexture(rnd){
  return paint(1536,938,(c,w,h)=>{
    const glass=['#45565b','#6c8584','#3f5355','#68858b','#334747']
    const linen=['#aaafa7','#dbc189','#b78267','#c3d2cd','#6d8896','#ddd6c8']
    const pick=colors=>colors[Math.floor(rnd()*colors.length)]
    for(let row=0;row<7;row++)for(let col=0;col<8;col++){
      const x=col*192,y=row*134
      const rect=(color,l,t,a,b)=>{
        c.fillStyle=color;c.fillRect(x+l,y+t,a,b)
      }
      rect('#cbc6b4',0,0,192,134)
      rect('#495350',12,26,39,104)
      rect('#788f86',15,29,33,98)
      rect('#354847',17,32,29,43)
      rect('#536664',17,81,29,43)
      rect('#324143',60,36,118,64)
      for(let j=0;j<3;j++){
        const left=63+38*j
        rect(pick(glass),left,39,35,57)
        rect('#bfd2cb49',left,40,35,12)
        if(rnd()<.32)rect(pick(linen),left,40,12+rnd()*21,56)
      }
      rect('#c3c3b8',61,55,116,2)
      rect('#ebe7d7',58,99,122,3)
      rect('#a8a695',58,102,122,4)
      if(rnd()<.79){
        rect('#75776d',139,13,45,26)
        rect('#e4e0ce',138,11,43,25)
        c.fillStyle='#757d75';c.beginPath();c.arc(x+151,y+23,10,0,2*Math.PI);c.fill()
        for(let j=0;j<6;j++)rect('#dedcd0',142,15+j*3,18,1)
        for(let j=0;j<4;j++)rect('#9a9a8c',165,18+j*3,12,1)
      }
      if(row<6&&rnd()<.64){
        rect('#656c64',16,29,105,2)
        const count=1+Math.floor(rnd()*3)
        for(let j=0;j<count;j++)rect(pick(linen),22+j*31,31,22,25+rnd()*18)
      }
      const shadow=c.createLinearGradient(x,y,x,y+134)
      for(const [t,a] of [[0,.69],[.38,.25],[.72,.14],[1,.51]])
        shadow.addColorStop(t,'rgba(26,31,27,'+a+')')
      rect(shadow,0,0,192,134)
    }
    grain(c,w,h,rnd,12)
  })
}

function roofTexture(rnd){
  return paint(1024,320,(c,w,h)=>{
    c.fillStyle='#b5b3a2';c.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
      c.fillStyle='rgba(233,223,195,'+(.16+rnd()*.19)+')'
      c.fillRect(x+1,y+1,63,63)
    }
    const edge=c.createLinearGradient(0,0,0,h)
    for(const [t,a] of [[0,.49],[.09,.09],[.45,.01],[.92,.1],[1,.52]])
      edge.addColorStop(t,'rgba(50,53,42,'+a+')')
    c.fillStyle=edge;c.fillRect(0,0,w,h)
    grain(c,w,h,rnd,30)
  })
}

// Batch the textured surfaces independently of their physical dimensions.
// A signed facing selects +Z / -Z, and zero lays a surface flat on the roof.
function surfaces(map,name,group){
  const xyz=[],uv=[],index=[],rgb=[]
  function panel(x,y,z,w,h,facing,repeat=1,offset=0,shade=1){
    const first=xyz.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const a=(u-.5)*w,b=(v-.5)*h
      if(facing)xyz.push(x+facing*a,y+b,z)
      else xyz.push(x+a,y,z-b)
      uv.push(offset+u*repeat,v)
      rgb.push(shade,shade,shade)
    }
    index.push(first,first+1,first+2,first,first+2,first+3)
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [key,data,size] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,size))
    g.setIndex(index);g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map,vertexColors:true}))
    mesh.name=name;mesh.receiveShadow=true;group.add(mesh)
  }
  return {panel,finish}
}

export function buildDormBlocks(group,trees){
  const rnd=randomSource(7031)
  const facade=surfaces(bayTexture(rnd),'东区宿舍 · 宿舍门窗',group)
  const roof=surfaces(roofTexture(rnd),'东区宿舍 · 屋面',group)
  const shapes=[]
  const box=(color,x,y,z,w,h,d)=>shapes.push([color,x,y,z,w,h,d])
  const cream=0xe2dbbf,cap=0xe8e4d3,beam=0xc58568,rail=0x457772
  const gray=0x979b90,slate=0x545d5a,shadow=0x4c5855
  const slot=4.92,storey=3.3,height=7*storey

  function wing(left,right,z,depth,side,number){
    const span=right-left,x=(left+right)/2,face=z+side*depth/2
    const d=(depth-slot)/2,center=face-side*d/2,inner=z+side*slot/2
    const n=Math.round(span/4.7)
    box(cream,x,height/2-.08,center-side*.62,span-.08,height+.16,d-1.24)
    facade.panel(x,height/2,face-side*1.197,span,height,side,n/8,number/8)
    facade.panel(x,height/2,inner-side*.05,span,height,-side,n/8,number/8,.34)
    for(let j=0;j<=n;j++){
      const a=left+.09+(span-.18)*j/n
      box(cream,a,height/2,face-side*.66,.18,height,1.325)
      if(j%2===0)box(gray,a,height/2,face+side*.068,.09,height,.105)
    }
    for(let i=0;i<7;i++){
      const y=i*storey
      box(cream,x,y+.038,face-side*.645,span,.242,1.47)
      box(beam,x,y-.048,face+side*.117,span,.328,.098)
      for(const h of [.334,.577,.82,1.064])
        box(rail,x,y+h,face-side*.056,span-.12,.058,.067)
      box(slate,x,y+.075,inner-side*.105,span,.22,.293)
      box(0x476664,x,y+.956,inner-side*.148,span,.125,.091)
      for(const dir of [-1,1]){
        const edge=dir===1?right:left
        box(shadow,edge+dir*.046,y+1.76,center-side*.41,.104,1.49,2.13)
        box(gray,edge+dir*.104,y+1.72,center-side*.41,.084,1.53,.082)
        box(cap,edge+dir*.098,y+.978,center-side*.41,.18,.113,2.32)
      }
    }
    for(const a of [left+.096,right-.096]){
      box(cream,a,height/2,center,.196,height,d)
      box(cap,a,height+.626,center,.16,.514,d)
    }
    box(0xafa995,x,height-.061,center,span,.22,d+.13)
    box(cream,x,height+.217,center,span+.17,.353,d+.22)
    roof.panel(x,height+.417,center,span,d,0,span/21)
    for(const s of [-1,1])box(cap,x,height+.62,center+s*(d/2-.083),span,.522,.166)
  }

  // Each of the two long slots is open down to the courtyard. The wider
  // bridges house stair heads; the narrow central crosswalk is uncovered.
  function bridge(x,z,w,stairs){
    for(let i=0;i<7;i++){
      const y=i*storey
      box(gray,x,y-.082,z,w,.28,slot)
      for(const s of [-1,1])box(rail,x+s*(w/2-.08),y+.68,z,.085,.738,slot)
    }
    box(cream,x,height+.226,z,w,.368,slot)
    if(!stairs)return
    box(shadow,x,height/2,z,w-.56,height,slot-.4)
    box(0xbab8a5,x,height+.916,z,w-.41,1.526,slot+.697)
    box(0x858a80,x,height+1.72,z,w-.14,.236,slot+.926)
    box(0x6d756f,x,height+1.893,z,w-.627,.141,slot+.451)
    for(const side of [-1,1]){
      box(slate,x+side*(w/2-.167),height+1.12,z,.107,.781,2.38)
      for(let i=0;i<3;i++)box(gray,x+side*(w/2-.106),height+.911+i*.21,z,.069,.07,2.374)
    }
    box(gray,x-.73,height+2.015,z+1.23,1.28,.192,.79)
    box(0xb8b6a6,x-.73,height+2.152,z+1.23,1.46,.09,.927)
  }
  for(const row of [...DORMS,...WEST_ROWS]){
    const {left,right,z,depth,number}=row
    // East 3 steps back on its north side to follow the diagonal street.
    const north=northEnd(row)
    wing(left,north,z,depth,-1,number)
    wing(left,right,z,depth,1,number)
    const width=north-left
    box(0x394543,left+width/2,.027,z,width,.11,slot)
    bridge(left+3.37,z,6.68,true)
    bridge(north-3.37,z,6.68,true)
    bridge(left+width*.41,z,2.01,false)
    if(number!==3)bridge(left+width*.57,z,6.8,true)
    if(number>=9)bridge(left+width*.68,z,6.5,true)
  }

  // East 1 and 2 share the short outer arcade visible on the east boundary.
  const one=DORMS.find(b=>b.number===1),two=DORMS.find(b=>b.number===2)
  const start=two.z-two.depth/2,finish=one.z+one.depth/2,mid=(start+finish)/2
  const ax=two.right+1.5
  box(cream,ax,EAST_DECK-.175,mid,3,.35,finish-start)
  for(const s of [-1,1]){
    box(cap,ax+s*1.389,EAST_DECK-.277,mid,.217,.512,finish-start)
    for(let j=0;j<3;j++)box(rail,ax+s*1.389,EAST_DECK+.378+j*.307,mid,.073,.076,finish-start)
  }
  for(let i=0;i<=12;i++)for(const s of [-1,1])
    box(cream,ax+s*1.31,3.777,start+.21+(finish-start-.42)*i/12,.34,7.68,.366)

  // Walks between the rows and planted strips with irregular gaps in the canopy.
  const path=0xb6af99,kerb=0xd1c9b4
  for(const b of DORMS){
    if(b.number===4||b.number===1)continue
    const east=b.number<4
    const width=b.right-b.left,center=(b.left+b.right)/2
    const gap=b.z+18
    box(path,center,-.063,gap+2.43,width,.108,3.02)
    for(const s of [-1,1])box(kerb,center,.018,gap+2.43+s*1.51,width,.09,.146)
    for(const x of [b.left+2.2,center]){
      box(path,x,-.082,gap,1.94,.122,18)
    }
    const count=east?12:9
    for(let i=0;i<count;i++){
      let x=b.left+5+(width-10)*i/(count-1)+rnd()*1.8-.9
      if(Math.abs(x-center)<1.75)x=center+1.75
      const z=gap-2.77+rnd()*2.1
      trees.push({x,z,h:9.65+rnd()*5.9,pale:rnd()<.24})
    }
  }

  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),shapes.length)
  const matrix=new T.Matrix4(),tint=new T.Color()
  shapes.forEach(([color,x,y,z,w,h,d],i)=>{
    mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))
    mesh.setColorAt(i,tint.setHex(color))
  })
  mesh.name='东区宿舍 · 双排宿舍与连廊'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  facade.finish()
  roof.finish()
}
