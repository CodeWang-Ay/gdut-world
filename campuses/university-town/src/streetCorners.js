import {gatePaths,paintGateJunctions} from './gateJunctions.js'
import {paintSportsJunctions} from './sportsJunctions.js'
import {streetJunctions} from './streetJunctions.js'
import {drawStreetBands,offset} from './streetBands.js'
export {paintHeight} from './streetBands.js'

// The map is also the asphalt material. Extend the asphalt slightly under
// the raised kerb so filtering the two-pixels-per-metre map can't expose
// a pale fringe. Keep fine paint on the street mesh only.
export function paintStreetCorners(c){
  c.save()
  c.fillStyle='#718087'
  for(const corners of streetJunctions.values()){
    c.beginPath()
    for(const {path} of corners)for(const p of path)c.lineTo(...offset(p,.58))
    c.closePath()
    c.fill()
  }
  paintSportsJunctions(c)
  paintGateJunctions(c)
  c.restore()
}

export function buildStreetCorners(group,materials,paving){
  const paths=[...gatePaths],guides=[]
  for(const corners of streetJunctions.values()){
    for(const {a,b,path,radius} of corners){
      paths.push(path)
      // Two restrained turning guides in the open area of a wide T.
      if(corners.length===3&&radius>=5.5&&Math.max(a.half,b.half)>=3.8){
        const last=path.length-1
        for(let i=1;i<=3;i++){
          const dash=Array.from({length:5},(_,j)=>{
            const t=i/4+(j-2)*.024,k=Math.floor(t*last),f=t*last-k
            const p=path[k],q=path[k+1]
            const lerp=key=>p[key]+(q[key]-p[key])*f
            const at={x:lerp('x'),z:lerp('z'),nx:lerp('nx'),nz:lerp('nz')}
            const [x,z]=offset(at,-(a.half+(b.half-a.half)*t))
            return {...at,x,z}
          })
          guides.push(dash)
        }
      }
    }
  }
  drawStreetBands(group,materials,paving,paths,guides)
}
