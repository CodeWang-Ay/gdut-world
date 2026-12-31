import * as T from 'three'
import {Lensflare,LensflareElement} from 'three/addons/objects/Lensflare.js'
import {paint} from './materials.js'
import {inPinkGrove} from './pinkGrovePlan.js'

// Diffraction through the canopy follows the existing sky disk. Lensflare
// tests its centre against the depth buffer, including the actual branches.
export function groveSunlight(group,sky){
  const flare=new Lensflare(),viewport=new T.Vector4()
  flare.name='教六 · 林间日芒'
  flare.visible=false
  flare.material.depthWrite=false
  group.add(flare)
  const rays=paint(512,512,c=>{
    const halo=c.createRadialGradient(256,256,0,256,256,256)
    halo.addColorStop(0,'#fffce4')
    halo.addColorStop(.08,'#fffadaff')
    halo.addColorStop(.18,'#fff1cd98')
    halo.addColorStop(.46,'#ffc79540')
    halo.addColorStop(1,'#ffc79500')
    c.fillStyle=halo
    c.fillRect(0,0,512,512)
    c.translate(256,256)
    c.globalCompositeOperation='lighter'
    for(let i=0;i<14;i++){
      c.rotate(Math.PI/7)
      const length=i%2?137:208
      for(const width of [3,8,15]){
        const beam=c.createLinearGradient(0,0,length,0)
        beam.addColorStop(0,'#fffde3')
        beam.addColorStop(.44,width===3?'#ffdf9fc0':'#ffbb524b')
        beam.addColorStop(1,'#ffb56700')
        c.fillStyle=beam
        c.beginPath();c.moveTo(0,-width);c.lineTo(length,0);c.lineTo(0,width);c.fill()
      }
    }
  })
  const glow=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#ffffff96')
    g.addColorStop(.57,'#ffffff43')
    g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const elements=[
    new LensflareElement(rays,470,0,new T.Color(1.45,1.21,1.01)),
    new LensflareElement(glow,100,.72,new T.Color(.07,.42,.21)),
    new LensflareElement(glow,52,1.12,new T.Color(.11,.29,.54))
  ]
  elements.forEach(element=>flare.addElement(element))
  const draw=flare.onBeforeRender
  flare.onBeforeRender=function(renderer,scene,camera){
    if(renderer.getRenderTarget())return
    const h=renderer.getCurrentViewport(viewport).w
    const scale=h*.613/Math.tan(camera.fov*Math.PI/360)
    elements[0].size=scale*.85
    elements[1].size=scale*.17
    elements[2].size=scale*.093
    draw.call(this,renderer,scene,camera)
  }
  return view=>{
    const clear=!(sky.night.value||sky.cover.value||sky.sunset.value)
    const y=view.y??(view.ground??0)+1.62
    // Lift exposure towards the blue zenith under the canopy. Ease back
    // into the campus sky on either street, or when flying over the trees.
    const edge=Math.max((Math.abs(view.x-1070)-16)/9,(Math.abs(view.z-432)-7)/7,(y-6)/8)
    sky.groveLight.value=clear?1-T.MathUtils.smoothstep(edge,0,1):0
    flare.visible=clear&&!view.aerial&&inPinkGrove(view.x,view.z)
    if(flare.visible){
      flare.position.set(view.x,y,view.z).addScaledVector(sky.aim.value,420)
    }
  }
}
