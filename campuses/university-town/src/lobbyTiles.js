import * as T from 'three'
import {paint,randomSource} from './materials.js'

// The origin is the foot of the wall. A darker first row and a diffuse
// reflection under the lettering separate the glazed tiles from the wall.
export function lobbyTiles(group,x,y,width,depth,size=.57,color=0xffffff){
  if(typeof document==='undefined')return
  const cols=Math.round(width/size),rows=Math.round(depth/size)
  const unit=size<.3?32:64
  const map=paint(cols*unit,rows*unit,(c,w,h)=>{
    const rnd=randomSource(186)
    const g=c.createLinearGradient(0,0,0,h)
    for(const [at,color] of [[0,'#323730'],[.065,'#74736d'],[.47,'#938f85'],[1,'#c2bdb0']])
      g.addColorStop(at,color)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<cols;i++){
      for(let j=0;j<rows;j++){
        const u=unit*i,v=unit*j
        c.fillStyle='rgba(250,250,243,'+rnd()*.09+')'
        c.fillRect(u,v,unit,unit)
        c.fillStyle='#373933bb';c.fillRect(u,v,1,unit);c.fillRect(u,v,unit,1)
        c.fillStyle='#f8f5de45';c.fillRect(u+1,v,1,unit);c.fillRect(u,v+1,unit,1)
      }
    }
    const r=c.createRadialGradient(w*.47,0,0,w*.47,0,w*.39)
    r.addColorStop(0,'#fffdea40');r.addColorStop(1,'#fffdea00')
    c.fillStyle=r;c.fillRect(0,0,w,h)
  })
  map.wrapT=T.ClampToEdgeWrapping
  const tile=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map,color}))
  tile.name='门厅地砖'
  tile.rotation.x=-Math.PI/2
  tile.position.set(x,y,depth/2)
  group.add(tile)
}
