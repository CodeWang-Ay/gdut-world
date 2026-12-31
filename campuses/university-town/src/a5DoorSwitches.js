import * as T from 'three'
import {node,parts} from './vehicleParts.js'
import {finishTrim} from './cabinTrim.js'

// Keep the mirror selector, locks and lamp legends on one glass face.
function touchPanel(group){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=272;canvas.height=496
  const c=canvas.getContext('2d')
  c.scale(4,4);c.translate(34,0)
  c.beginPath();c.roundRect(-34,0,68,124,4);c.clip()
  const shine=c.createLinearGradient(-32,0,33,14)
  shine.addColorStop(0,'#ffffff12');shine.addColorStop(.66,'#ffffff02')
  shine.addColorStop(.69,'#ffffff58');shine.addColorStop(1,'#ffffff12')
  c.fillStyle=shine;c.fillRect(-34,0,68,124)
  c.lineCap=c.lineJoin='round';c.lineWidth=.7;c.strokeStyle='#a3a3a5'
  function stroke(...points){
    c.beginPath()
    for(const p of points)c.lineTo(...p)
    c.stroke()
  }
  for(const y of [21,44,84,101])stroke([12,y],[33,y])
  c.fillStyle=c.strokeStyle='#ffffff';c.lineWidth=1.2
  c.textAlign='center';c.textBaseline='middle';c.font='bold 4px Arial'
  for(const s of [-1,1]){
    const x=s*22
    c.strokeRect(x-2.5,13,5,3.5)
    c.beginPath();c.arc(x,12.5,1.9,s<0?3.9:Math.PI,2*Math.PI);c.stroke()
    c.beginPath();c.roundRect(x-3.5,53,7,4.8,1.6);c.stroke()
    stroke([x-2*s,57],[x-4*s,60])
    c.beginPath();c.roundRect(x-2,110,4,6,1.2);c.stroke()
    stroke([x-1,112],[x+1,112])
  }
  c.fillText('AUTO',-22,37);c.fillText('REAR',22,37)
  stroke([-26,30],[-22,27],[-18,30],[-20,32],[-24,32],[-26,30])
  c.strokeRect(19,28,6,4)
  c.beginPath();c.arc(0,32,1.8,0,2*Math.PI);c.stroke()
  for(let i=0;i<8;i++){
    const x=Math.cos(i*Math.PI/4),z=Math.sin(i*Math.PI/4)
    stroke([3*x,32+3*z],[4.3*x,32+4.3*z])
  }
  c.lineWidth=.68
  c.beginPath();c.arc(0,63,14,0,2*Math.PI);c.stroke()
  for(let i=0;i<4;i++){
    c.save();c.translate(0,63);c.rotate(i*Math.PI/2)
    stroke([-1.4,-8],[0,-10],[1.4,-8]);c.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false})
  const face=new T.Mesh(new T.PlaneGeometry(.068,.124),material)
  face.name='A5 · 后视镜与灯光触控背光'
  face.rotation.x=-Math.PI/2;face.position.set(0,.0053,-.0225)
  group.add(face)
}

export function a5DoorSwitches(cab){
  for(const side of [-1,1]){
    const driver=side<0
    const group=node(cab,driver?'A5 · 主驾门控':'A5 · 副驾门控',side*.729,.675,-.45)
    group.rotation.x=.31
    const keys=parts(group,'A5 · 车窗升降按键',.14)
    if(driver){
      keys.box(0x29292b,0,.001,-.0225,.074,.006,.131,.003)
      keys.box(0x070709,0,.003,-.0225,.07,.004,.126,.002)
      touchPanel(group)
    }
    for(const z of driver?[.077,.137]:[.077]){
      keys.box(0x0d0d0f,0,.0005,z-.007,driver?.066:.034,.005,.049,.002)
      for(const x of driver?[-.015,.015]:[0]){
        keys.box(0x383739,x,.004,z,.028,.007,.025,.002)
        keys.box(0xb5b3b3,x,.007,z-.01,.025,.002,.003,.0008)
        const p=[[4,2],[-4,2],[-3,-2],[4,-2],[4,2]]
        for(let i=1;i<p.length;i++){
          const at=([u,v])=>[x+u*.001,.0079,z+v*.001]
          keys.line(0xf7f7f7,at(p[i-1]),at(p[i]),.00042,.00042,5)
        }
      }
    }
    finishTrim(keys,.44,.08,`
      float panel=1.-smoothstep(.042,.048,localTrim.z);
      outgoingLight*=mix(.41,.073,panel);
    `)
  }
}
