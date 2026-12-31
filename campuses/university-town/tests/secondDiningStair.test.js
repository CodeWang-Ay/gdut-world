import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildCampusHalls} from '../src/campusHalls.js'
import {balcony,diningX,diningZ,galleryHeight,plinth} from '../src/secondDiningPlan.js'
import {upperDoors} from '../src/secondDiningPortals.js'

const scene=new Group(),halls=buildCampusHalls(scene)
scene.updateMatrixWorld(true)
const hall=scene.getObjectByName('东二食堂')

test('west switchback crosses the slab opening and turns on the half-landing in both directions',()=>{
  const mid=(plinth+balcony)/2
  const path=[[-22.5,-1,plinth],[-31.5,-1,mid],[-31.5,1,mid],[-22.5,1,balcony]]
  for(const route of [path,path.slice().reverse()]){
    let [u,v,ground]=route[0]
    for(const [a,b,level] of route.slice(1)){
      const n=Math.ceil(Math.hypot(a-u,b-v)/.12)
      for(let i=n;i>0;i--){
        u+=(a-u)/i;v+=(b-v)/i
        const x=diningX+u,z=diningZ+v
        const y=galleryHeight(x,z,ground)
        assert.notEqual(y,null,'blocked at '+[x,z,ground])
        if(y===undefined)assert(!halls.blocked(x,z,.235,ground))
        const h=y??plinth
        assert(Math.abs(h-ground)<.1)
        assert.equal(halls.onLevel({x,z,ground:h}),h)
        // From above 2F the first surface must be a tread, not an
        // uncut slab or floor tile. Also check the underside of the soffit.
        if(route===path&&i%8===1&&u<-24){
          const down=new Raycaster(new Vector3(x,balcony+2,z),new Vector3(0,-1,0))
          const hit=down.intersectObject(hall)[0]
          assert(hit&&Math.abs(hit.point.y-h)<.11,'missing or covered tread at '+[x,z,h])
          const up=new Raycaster(new Vector3(x,h+.2,z),new Vector3(0,1,0),0,1.8)
          assert.equal(up.intersectObject(hall).length,0,'headroom at '+[x,z,h])
        }
        ground=h
      }
      assert.equal(ground,level)
    }
  }
  for(const [z,h] of [[-1,balcony],[1,plinth]])
    assert.equal(galleryHeight(diningX-23.9,diningZ+z,h),null,'rail at the closed mouth')
})

test('north, east and south gallery doors have clear passages through the upstairs glazing',()=>{
  assert.equal(upperDoors.length,3)
  for(const {x,z,angle,label} of upperDoors){
    const dx=Math.sin(angle),dz=Math.cos(angle)
    for(const t of [-1,0,1]){
      const u=diningX+x+t*dz,v=diningZ+z-t*dx
      for(let i=-12;i<=12;i++)
        assert.equal(galleryHeight(u+i*.1*dx,v+i*.1*dz,balcony),balcony,label)
      for(const h of [.25,1.85]){
        const ray=new Raycaster(new Vector3(u+1.2*dx,balcony+h,v+1.2*dz),new Vector3(-dx,0,-dz),0,2.4)
        assert.equal(ray.intersectObject(hall).length,0,label+' clearance at '+[t,h])
      }
    }
  }
})
