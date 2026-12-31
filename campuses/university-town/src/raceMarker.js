import {CanvasTexture,Sprite,SpriteMaterial,SRGBColorSpace} from 'three'
import {crossingHeight} from './eastGrade.js'

// The next gate can be hundreds of metres away or behind an upper floor.
// Carry its distance on the approach, then pin the shield to the actual gate.
// Follow the selected road through bends and forks, stopping at this gate.
const ahead=28
function placeSign(sprite,p,point,path){
  let {x,z,ground=0}=p,meters=0
  for(const node of path){
    const [u,v,h]=node,length=Math.hypot(u-x,v-z)
    if(meters<ahead&&meters+length>=ahead){
      const t=(ahead-meters)/length
      const a=x+(u-x)*t,b=z+(v-z)*t
      const y=h==null?crossingHeight(a,b):ground+(h-ground)*t
      sprite.position.set(a,y+1.52,b)
    }
    meters+=length
    if(node===point)break
    x=u;z=v;ground=h??crossingHeight(u,v)
  }
  if(meters<=ahead){
    const [u,v,h=crossingHeight(u,v)]=point
    sprite.position.set(u,h+1.52,v)
  }
  return meters
}

// A single billboard is reused for the entire run. Keep depth testing on so
// the next checkpoint never shines through a building or the elevated road.
export function raceMarker(scene){
  const sign=document.createElement('canvas')
  sign.width=320;sign.height=128
  const ctx=sign.getContext('2d')
  const map=new CanvasTexture(sign)
  map.colorSpace=SRGBColorSpace
  const sprite=new Sprite(new SpriteMaterial({map,depthWrite:false,toneMapped:false}))
  sprite.name='竞速 · 下一个检查点'
  sprite.userData.skipFlightCollision=true
  sprite.center.set(.5,0)
  scene.add(sprite)
  let last,lastDistance
  function show(track,i,p,path){
    const point=track.points[i]
    const d=placeSign(sprite,p,point,path?.length?path:[point])
    const distance=d>ahead?Math.round(d):0
    const size=Math.max(1.36,Math.min(ahead,d)*.078)
    sprite.scale.set(size*sign.width/sign.height,size,1)
    if(last===point&&distance===lastDistance)return
    last=point;lastDistance=distance
    const finish=i===track.points.length-1
    ctx.clearRect(0,0,sign.width,sign.height)
    ctx.save()
    ctx.textAlign='center'
    if(distance){
      ctx.fillStyle='#102533'
      ctx.beginPath()
      ctx.roundRect(48,5,268,90,18)
      ctx.fill()
      ctx.fillStyle='#f4fafb'
      ctx.font='bold 54px Arial'
      ctx.fillText(distance+' m',211,69,176)
    }else ctx.translate((sign.width-sign.height)/2,0)
    ctx.fillStyle=finish?'#ffda76':'#7be7cd'
    ctx.strokeStyle='#102533'
    ctx.lineWidth=6
    ctx.lineJoin='round'
    ctx.beginPath()
    ctx.moveTo(64,123);ctx.lineTo(15,73);ctx.lineTo(15,7);ctx.lineTo(113,7);ctx.lineTo(113,73)
    ctx.closePath();ctx.fill();ctx.stroke()
    ctx.fillStyle=ctx.strokeStyle
    if(finish){
      for(let r=0;r<3;r++)for(let c=r%2;c<5;c+=2)ctx.fillRect(29+14*c,25+14*r,14,14)
    }else{
      ctx.font='bold 56px Arial'
      ctx.fillText(i,64,67)
    }
    ctx.restore()
    map.needsUpdate=true
  }
  return {show,dispose(){
    sprite.removeFromParent()
    sprite.material.dispose()
    map.dispose()
  }}
}
