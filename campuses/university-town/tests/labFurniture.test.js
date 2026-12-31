import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Matrix4} from 'three'
import {furnishLab} from '../src/labFurniture.js'
import {hallKit} from '../src/campusHallKit.js'
import {labBuildings} from '../src/labPlan.js'

const samples=new Map()
for(const {rooms} of labBuildings)for(const room of rooms)samples.set(room.kind,room)

test('实验区各类陈设和碰撞均避开入门主通道及前中后三条横道',()=>{
  const matrix=new Matrix4(),box=new Box3()
  for(const [kind,sample] of samples)for(const [width,depth] of [[7.4,8.9],[11.5,9.8],[18.3,11.2]]){
    const room={...sample,width,depth},k=hallKit(new Group(),kind,0,0)
    furnishLab(k,room)
    k.finish()
    for(let z=.3;z<depth-.29;z+=.1){
      for(const x of [-1.05,0,1.05])assert(!k.blocked(x,z,.235),kind+' 中通道 '+[x,z])
    }
    for(const z of [.9,depth/2,depth-.86]){
      for(let x=-width/2+.56;x<width/2-.54;x+=.1)assert(!k.blocked(x,z,.235),kind+' 横道 '+[x,z])
    }
    for(const mesh of k.group.children){
      if(!mesh.isInstancedMesh)continue
      mesh.geometry.computeBoundingBox()
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix)
        box.copy(mesh.geometry.boundingBox).applyMatrix4(matrix)
        const {min,max}=box
        assert(min.x>=-width/2&&max.x<=width/2&&min.z>0&&max.z<depth&&min.y>=-.001&&max.y<3.1,
          kind+' 跨越墙面或楼板 '+JSON.stringify(box))
        assert(max.x<=-1.285||min.x>=1.285,kind+' 侵入中通道 '+JSON.stringify(box))
        // Ignore the slim noticeboard mounted directly on the side wall.
        if(min.x>-width/2+.35){
          assert(k.blocked((min.x+max.x)/2,(min.z+max.z)/2,.06),kind+' 缺少碰撞 '+JSON.stringify(box))
        }
      }
    }
  }
})
