import * as T from 'three'
import {patch} from './vehicleParts.js'

// Each spoke has two faces on either side of a raised ridge. The reverse
// side of the hood sight is just as visible from the driver's seat.
export function star(batch,x,y,z,r,rot=[0,0,0]){
  const frame=new T.Euler(...rot)
  batch.ring(0xe2e8ed,x,y,z,r*.956,r*.047,rot)
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3,c=Math.cos(a),s=Math.sin(a)
    const point=(u,v,h)=>new T.Vector3((u*c+v*s)*r,(v*c-u*s)*r,h*r)
      .applyEuler(frame).add(new T.Vector3(x,y,z)).toArray()
    for(const face of [-1,1])for(const side of [-1,1]){
      const col=side===face?0xf4f8ff:0xa0acba
      patch(batch,col,1,1,(t,q)=>point(side*.119*q*(1-t),
        t*.958-(1-t)*q*.068,face*((.122-.087*q)*(1-t)+t*.016)))
    }
  }
}
