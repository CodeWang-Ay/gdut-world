import * as T from 'three'
import {node,patch,series} from './vehicleParts.js'
import {trimKit,spline,bead,black,coal,leather,orange,steel,silver} from './m4Trim.js'
import {m4Wheel} from './m4Wheel.js'
import {m4Displays} from './m4Display.js'
import {m4Console} from './m4Console.js'
import {m4Surround} from './m4Surround.js'

const {abs,PI}=Math,driver=-.367
const {lerp}=T.MathUtils

// Both glass surfaces share the same cylindrical arc, slightly canted
// towards the driver. Split the UVs so the tachometer can redraw alone.
function curvedDisplay(cab,{soft,metal}){
  const glass=node(cab,'M4 · 曲面双联屏',0,.92,-.778)
  const curve=(x,y)=>.17*(x-driver)**2-.09*y
  const taper=(x,y)=>x-.17*(.079-y)*T.MathUtils.smoothstep(x,-.162,.258)
  function display(name,left,right){
    const g=new T.PlaneGeometry(right-left,.157,36,1)
    const p=g.attributes.position
    const mid=(left+right)/2
    for(let i=0;i<p.count;i++){
      const y=p.getY(i),x=taper(p.getX(i)+mid,y)
      p.setXYZ(i,x-mid,y,curve(x,y)-curve(mid,0))
    }
    g.computeVertexNormals()
    const mesh=new T.Mesh(g)
    mesh.name=name;mesh.position.set(mid,0,curve(mid,0))
    glass.add(mesh)
    return mesh
  }
  const cluster=display('M4 · 数字仪表',-.572,-.162)
  const screen=display('M4 · iDrive 中控屏',-.162,.258)
  const at=(x,y,z)=>[taper(x,y),y+.92,curve(taper(x,y),y)-.778+z]
  const outline=[[-.076,-.022],[-.081,-.014],[-.081,-.004],[-.079,-.0003],
    [.079,-.0003],[.081,-.003],[.081,-.016],[.076,-.022],[-.076,-.022]]
  patch(soft,0x060609,80,outline.length-1,(u,v)=>{
    const [y,z]=outline[Math.round(v*(outline.length-1))]
    return at(lerp(-.574,.26,u),y,z)
  })
  for(const x of [-.574,.26])patch(soft,black,1,1,(u,v)=>at(x,.16*u-.08,-.022*v-.0003))
  bead(metal,steel,series(20,u=>at(lerp(-.574,.26,u),.081,-.01)),.001)
  return m4Displays(cluster,screen)
}

// The vent frames are bevelled, tapered openings. All fins sit inside
// the lip instead of projecting through it.
function vent(kit,x,y,z,w,h,center){
  const {soft,metal,gloss}=kit
  const taper=center?.035:.005
  const perimeter=spline([
    [-w+.014,h,0],[w-.014,h,0],[w,h-.009,0],[w-.003,.003,0],
    [w-taper,-h+.006,0],[w-taper-.019,-h,0],[-w+taper+.019,-h,0],
    [-w+taper,-h+.006,0],[-w+.003,.003,0],[-w,h-.009,0]
  ],true).getPoints(56)
  const sections=center?[[1,1,-.016],[1,1,.002],[.979,.951,.008],[.966,.9,.009],[.84,.53,.008],[.821,.45,-.003]]:
    [[1,1,-.02],[1,1,0],[.97,.96,.007],[.86,.82,.007],[.83,.8,-.007]]
  const point=([a,b,d],i)=>{
    const p=perimeter[i]
    return [x+a*p.x,y+b*p.y,z+d]
  }
  for(let i=1;i<sections.length;i++){
    const chrome=center?i===2:i!==1
    patch(chrome?metal:gloss,chrome?silver:0x101012,56,1,(u,v)=>point(sections[i-1+v],Math.round(u*56)))
  }
  const a=center?w*.827:w*.84,b=center?h*.51:h*.825
  soft.box(0x040406,x,y,z-.008,a*2,b*2+.005,.014,.004)
  if(center){
    for(let j=-14;j<=14;j++){
      const xc=x+a*j/15
      soft.box(0x29292d,xc,y,z,.0016,b*1.75,.008,0,[0,-.32,0])
    }
    for(const i of [-1,1]){
      metal.box(0x4b4848,x,y+i*b*.56,z+.004,a*1.89,.0022,.006)
      gloss.box(coal,x+i*.093,y,z+.009,.047,.012,.009,.002)
      metal.box(steel,x+i*.093,y,z+.014,.04,.009,.002)
    }
    soft.box(0x18181b,x,y,z+.006,.056,.023,.012,.005)
    metal.box(0x47474a,x,y,z+.013,.05,.015,.003,.001)
  }else{
    for(const i of [-1,0,1]){
      soft.box(coal,x,y+i*.021,z+.001,a*1.93,.004,.016,.001)
      metal.box(steel,x,y+i*.021,z+.009,a*1.92,.0017,.002)
    }
    metal.box(silver,x,y,z+.009,.041,.008,.006,.002)
  }
}

function climate(cab,kit){
  const {soft,metal,gloss}=kit
  const x=-.034,y=.72,z=-.617
  soft.box(orange,x,.744,-.663,.336,.113,.084,.035)
  soft.box(0xb84e20,x,.714,-.66,.307,.075,.064,.026)
  gloss.box(black,x,y,z-.01,.255,.031,.022,.011)
  metal.box(steel,x,y+.012,z,.234,.0018,.003)
  for(const sign of [-1,1])for(let i=1;i<=3;i++)
    gloss.box(coal,x+sign*.032*i,y,z,.03,.017,.003,.001)
  const knob=x-.078
  for(const [d,r,c] of [[0,.011,black],[.007,.0098,silver],[.009,.0088,coal]])
    metal.line(c,[knob,y,z+d],[knob,y,z+d+.005],r,r,28)
  if(typeof document==='undefined')return
  const face=document.createElement('canvas')
  face.width=960;face.height=72
  const c=face.getContext('2d')
  c.fillStyle='#ff826a';c.textAlign='center';c.textBaseline='middle';c.font='600 20px Arial'
  for(const [at,text] of [[94,'MODE'],[296,'◀◀'],[390,'▶▶'],[618,'MAX'],[740,'REAR'],[864,'AUTO']])
    c.fillText(text,at,39)
  c.fillStyle='#ff4738';c.beginPath()
  c.moveTo(480,16);c.lineTo(504,53);c.lineTo(456,53);c.closePath();c.fill()
  c.fillStyle='#811811';c.beginPath()
  c.moveTo(480,26);c.lineTo(490,46);c.lineTo(470,46);c.closePath();c.fill()
  c.fillStyle='#ffcbab';c.font='26px Arial';c.fillText('⏻',202,36)
  const map=new T.CanvasTexture(face)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const panel=new T.Mesh(new T.PlaneGeometry(.232,.0174),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  panel.name='M4 · 中控按键背光'
  panel.position.set(x,y,z+.0025);cab.add(panel)
}

function dashboard(cab,kit){
  const {soft,metal,weave,gloss}=kit
  const wing=x=>.207*(abs(x)/.8)**1.6
  const profile=(x,y,z)=>[x,y,z-wing(x)]
  function band(batch,color,rows,end=.82){
    const section=spline(rows.map(([y,z])=>[0,y,z]))
    patch(batch,color,96,rows.length*3,(u,v)=>{
      const {y,z}=section.getPoint(v)
      const x=end*(2*u-1)
      return profile(x,y,z-.093*T.MathUtils.smoothstep(abs(x),.555,.655))
    })
  }
  // The upper pad sweeps around the ends of the glass. Keep the shelf
  // beneath the panel low enough for the bottom row of climate controls.
  const shoulder=x=>T.MathUtils.smoothstep(abs(x),.55,.766)
  const pad=spline([[0,.935,-1.32],[0,.966,-1.225],[0,.962,-1.08],
    [0,.943,-.94],[0,.924,-.867],[0,.892,-.823],[0,.818,-.761],[0,.805,-.684]])
  patch(soft,0x545356,96,28,(u,v)=>{
    const x=1.64*u-.82,{y,z}=pad.getPoint(v)
    return [x,y-.026*shoulder(x)*Math.sin(v*PI),z-wing(x)*v*v+.11*shoulder(x)*(1-v)]
  })
  for(const dz of [0,.006])bead(soft,0x393939,series(60,u=>{
    const x=1.59*u-.795
    return [x,.963-.019*shoulder(x),-1.08+dz+.048*shoulder(x)]
  }),.0011)
  // Perforated centre channel speaker and corner demisters.
  soft.box(0x343338,0,.979,-1.12,.304,.008,.119,.004,[.08,0,0])
  for(let j=-29;j<=29;j++){
    const x=j*.0048
    const d=.094-.038*(j/29)**8
    soft.box(0x858489,x,.9835,-1.12,.0015,.001,d,0,[.08,0,.01])
  }
  for(const s of [-1,1]){
    soft.box(black,s*.658,.949,-1.007,.052,.008,.106,.004,[.14,0,0])
    for(let j=-3;j<=3;j++)soft.box(steel,s*.658,.953-.0017*j,-1.007+.012*j,.05,.003,.003)
  }
  band(soft,leather,[[.815,-.79],[.842,-.72],[.848,-.668],[.835,-.646],[.803,-.654],[.77,-.672]])
  band(weave,0x39393c,[[.848,-.699],[.85,-.662],[.844,-.647],[.811,-.628],[.801,-.633]],.658)
  band(metal,silver,[[.811,-.63],[.81,-.625],[.807,-.625],[.804,-.63]],.644)
  band(soft,orange,[[.806,-.649],[.791,-.642],[.769,-.652],[.747,-.683],[.71,-.766]])
  band(soft,coal,[[.737,-.71],[.683,-.763],[.593,-.831],[.561,-.885],[.53,-1.04]])
  band(soft,black,[[.659,-.764],[.654,-.762],[.649,-.769]])
  for(const s of [-1,1]){
    soft.box(orange,s*.713,.743,-.853,.199,.101,.062,.028)
    soft.box(black,s*.716,.814,-.852,.205,.093,.069,.025)
    // Silver pinstripe turning up into the vent surround.
    bead(metal,silver,[[.11,.811],[.31,.811],[.452,.818],[.526,.835],[.553,.844],[.435,.845]]
      .map(([x,y])=>profile(s*x,y,-.622-.43*(y-.811))),.0025)
    vent(kit,s*.707,.835,-.814,.079,.045,false)
  }
  vent(kit,-.032,.788,-.605,.19,.032,true)
  climate(cab,kit)
  // Stationary shroud and stalks stay behind the rotating M paddles.
  soft.line(black,[driver,.777,-.713],[driver,.855,-.451],.045,.039,28)
  for(const s of [-1,1]){
    const xc=driver+s*.148
    soft.line(black,[driver,.863,-.498],[xc,.875,-.493],.016,.011,16)
    gloss.box(coal,xc,.878,-.492,.058,.03,.031,.011,[0,.12,-s*.13])
    for(const i of [-1,1])metal.box(steel,xc+i*.013,.878,-.476,.001,.025,.001)
  }
  return curvedDisplay(cab,kit)
}

export function m4Cabin(cab,studio){
  const kit=trimKit(cab,studio)
  m4Surround(kit,studio)
  const displays=dashboard(cab,kit)
  kit.complete()
  const consoleControls=m4Console(cab)
  const mount=node(cab,'转向柱',driver,.885,-.413)
  mount.rotation.x=-.303
  const wheel=m4Wheel(mount)
  return state=>{
    wheel.rotation.z=state.steer*1.52
    if(!cab.visible)return
    displays(state)
    consoleControls(state)
  }
}
