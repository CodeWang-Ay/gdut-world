import * as T from 'three'
import {sharedPaint} from './materials.js'

const title='国防生公寓'

// The upper strip is the shadow on the concrete. The lower strip holds
// the five separate brass faces, with no opaque backing between letters.
function lettering(c,w,h){
  const row=h/2
  c.font='bold 224px "STKaiti","Kaiti SC","KaiTi","Songti SC","Noto Serif CJK SC",serif'
  c.textAlign='center'
  c.textBaseline='middle'
  c.lineJoin='round'
  const gold=c.createLinearGradient(0,row*.18,0,row*.86)
  for(const [t,color] of [[0,'#ffdf87'],[.36,'#d2993d'],[.53,'#ffe3a1'],[.63,'#b27826'],[1,'#f2c263']])
    gold.addColorStop(t,color)
  for(let i=0;i<title.length;i++){
    const letter=title[i],x=(i+.5)*w/title.length,y=row*.54
    c.save()
    c.fillStyle='#492d18a0'
    c.shadowColor='#422417c0'
    c.shadowBlur=8
    c.fillText(letter,x+9,y+12)
    c.restore()
  }
  c.translate(0,row)
  for(let i=0;i<title.length;i++){
    const letter=title[i],x=(i+.5)*w/title.length,y=row*.54
    c.strokeStyle='#6c421c';c.lineWidth=7
    c.strokeText(letter,x,y)
    c.fillStyle='#ffedb0'
    c.fillText(letter,x-1,y-2)
    c.fillStyle=gold
    c.fillText(letter,x,y+1)
  }
}

export function defenseLetters(group,x,y,z,side){
  const map=sharedPaint(title,1800,640,lettering)
  const positions=[],uv=[],colors=[],indices=[]
  // Draw back to front in one batch. Shaded layers give the strokes
  // a visible return when approaching along the street.
  function layer(depth,v,shade){
    const i=positions.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      positions.push((a-.5)*5.85,(b-.5)*1.04,depth)
      uv.push(a,v+b*.5)
      colors.push(shade,shade,shade)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  layer(.006,.5,1)
  for(const depth of [.014,.029,.044])layer(depth,0,.24)
  layer(.058,0,1)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false}))
  mesh.name=title+' · 金色立字'
  mesh.visible=!!map
  mesh.rotation.y=side*Math.PI/2
  mesh.position.set(x,y,z)
  group.add(mesh)
  return mesh
}
