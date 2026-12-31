import * as T from 'three'

// Brush outlines in a 100-unit square. A four-number entry rounds the
// shoulder of a stroke with a quadratic curve. The counters stay open.
const glyphs={
  以:[
    [8,17,[15,15,25,22],21,66,[30,62,51,47],[38,66,16,83],10,88,4,77,8,71,[12,31,8,17]],
    [32,10,[53,16,55,29],[53,45,43,33],[36,18,32,10]],
    [68,3,[78,2,85,10],82,19,[80,48,72,63],[95,70,98,84],[99,98,87,92],
      [76,75,68,70],[56,92,25,98],[66,76,69,21],[71,10,68,3]]
  ],
  美:[
    [56,19,[63,7,63,0],[68,0,76,7],62,20,78,17,85,24,57,28,56,34,72,31,78,37,55,41,
      54,47,84,43,94,50,[75,49,53,53],50,62,76,58,83,65,55,68,[73,83,100,88],
      [83,104,72,94],48,71,[36,94,0,99],[26,88,36,70],17,73,10,66,39,63,41,54,10,58,
      3,51,42,48,43,42,26,44,20,38,43,36,43,29,21,32,13,25,34,23,23,3,[39,6,42,14],41,22,52,21]
  ],
  育:[
    [37,1,[55,1,58,10],54,14,87,10,98,18,[68,17,49,20],29,36,68,32,58,23,
      [86,28,86,40],81,45,73,38,[38,40,20,46],13,37,[24,34,32,22],10,25,2,17,47,14],
    [20,45,34,48,72,43,82,49,79,86,[79,96,69,100],52,88,65,89,66,78,33,81,
      [32,98,26,99],20,91,[24,58,20,45]]
  ],
  人:[
    [41,2,[48,0,59,9],55,32,[72,72,100,86],82,95,[72,97,52,43],
      [42,85,0,98],[43,62,43,15]]
  ],
  文:[
    [1,29,47,25,35,1,[56,1,57,14],54,24,88,20,99,29,68,31,75,36,[67,54,58,65],[75,80,100,86],
      [87,99,77,96],51,73,[34,91,1,99],[28,84,43,66],18,39,[33,43,50,58],
      [58,46,59,32],10,38]
  ],
  化:[
    [28,1,42,9,29,31,33,37,31,90,26,99,19,89,20,44,0,62,[22,30,28,1]],
    [48,5,64,11,61,43,[77,30,80,16],93,27,60,54,60,77,[60,86,83,81],90,58,
      99,86,[97,97,63,95],[47,94,48,80],48,62,33,68,49,53,[52,15,48,5]]
  ]
}
const pinHeights={以:[.27,.27],美:[.125,.13],育:[.1,.11],人:[.19,.21],文:[.155,.14],化:[.1,.11]}

export function buildCultureMotto(k, lights, text, x, z, width, height, yaw, ground){
  const shapes=[],c=Math.cos(yaw),s=Math.sin(yaw)
  const y=ground(x,z)
  const unit=Math.min(height,width/3.12),depth=unit*.079
  // 美 and 文 stand above the shorter characters on each grass bank.
  const chars=Array.from(text)
  const widths=chars.map((_,i)=>unit*(i===1?.93:.64))
  const gap=(width-widths.reduce((a,b)=>a+b,0))/(widths.length-1)
  let left=-width/2
  for(const [i,char] of chars.entries()){
    const w=widths[i],h=height*(i===1?.93:.62),mid=left+w/2,base=height*.07
    const level=ground(x+mid*c,z-mid*s)
    const point=(u,v,d=0)=>[x+u*c+d*s,level+v,z-u*s+d*c]
    function trace(path,points){
      const u=a=>left+a*w/100,v=b=>level-y+base+(100-b)*h/100
      path.moveTo(u(points[0]),v(points[1]))
      for(let j=2;j<points.length;){
        const a=points[j++]
        if(Array.isArray(a))path.quadraticCurveTo(u(a[0]),v(a[1]),u(a[2]),v(a[3]))
        else path.lineTo(u(a),v(points[j++]))
      }
      path.closePath()
      return path
    }
    for(const points of glyphs[char])shapes.push(trace(new T.Shape(),points))
    if(char==='育'){
      for(const b of [54,67])shapes.at(-1).holes.push(trace(new T.Path(),[33,b+1,67,b-2,67,b+5,33,b+8]))
    }
    // Two short steel pins meet the lowest strokes, with a rear tie for
    // the detached dot in 以. Leave the grass visible between supports.
    k.out(0x80857e,...point(mid,-.035*unit),w*.81,.144*unit,depth*1.85,yaw)
    for(const [j,f] of pinHeights[char].entries()){
      const u=mid+(j-.5)*w*.464,len=base+f*h
      k.out(0xa0a29a,...point(u,len/2,-depth*.42),unit*.029,len,depth*.41,yaw)
    }
    if(char==='以')k.out(0x747977,...point(mid+w*.11,base+h*.77,-depth*.48),w*.32,h*.023,depth*.23,yaw)
    lights.head(...point(mid,base+h*.45,depth*.55),w*.76,0x8198ac)
    left+=w+gap
  }
  const geometry=new T.ExtrudeGeometry(shapes,{
    depth,curveSegments:5,bevelSegments:1,bevelSize:unit*.004,bevelThickness:unit*.005
  }).translate(0,0,-depth/2)
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color:0xfffef9,emissive:0x787d82}))
  mesh.name='文化活动中心 · '+text
  mesh.rotation.y=yaw
  mesh.position.set(x,y,z)
  mesh.castShadow=mesh.receiveShadow=true
  k.group.add(mesh)
}
