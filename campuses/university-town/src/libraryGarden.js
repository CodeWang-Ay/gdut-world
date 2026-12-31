import * as T from 'three'
import {buildLakeSteps,lakeStepHeight} from './libraryLakeSteps.js'
import {paint,grain,randomSource} from './materials.js'
import {buildStoneArches} from './inletBridges.js'
import {bridgeFrame,gardenArches,gardenBridge,gardenTrails,groveBank,lakeWalk,palmWalk,shoreLink,shoreSteps,shoreLevel} from './libraryGardenPlan.js'

// Paving follows distance down the strip, including at turns. The joints
// and narrow granite border remain at their real width on the diagonal.
function flagstones(){
  if(typeof document==='undefined')return null
  const random=randomSource(204)
  const map=paint(512,1024,(c,w,h)=>{
    c.fillStyle='#867f70';c.fillRect(0,0,w,h)
    const stone=['#c6bb9f','#c3b89c','#bcb396','#c6bea7','#c2b89f']
    for(let j=0;j<16;j++){
      for(let i=-1;i<4;i++){
        c.fillStyle=stone[Math.floor(random()*stone.length)]
        c.fillRect(1+(i+j%2*.5)*128,j*64+1,126,62)
      }
      for(const x of [0,w-28]){
        c.fillStyle='#827b6c';c.fillRect(x,j*64,28,64)
        c.fillStyle='#b6a78e';c.fillRect(x+1,j*64+1,26,62)
      }
    }
    grain(c,w,h,random,22)
  })
  map.wrapT=T.RepeatWrapping;map.anisotropy=8
  return map
}
function walks(k){
  const position=[],index=[],uv=[]
  function ribbon(points,width,y){
    const approach=typeof y==='function'
    const dirs=points.slice(1).map(([x,z],i)=>new T.Vector2(x-points[i][0],z-points[i][1]).normalize())
    let dist=0
    for(const [i,[x,z]] of points.entries()){
      if(i)dist+=Math.hypot(x-points[i-1][0],z-points[i-1][1])
      const a=dirs[Math.max(0,i-1)],b=dirs[Math.min(i,dirs.length-1)]
      const n=a.clone().add(b).normalize()
      const span=width*.5/Math.max(.46,n.dot(a)),j=position.length/3
      for(const side of [-1,1]){
        // Cut the two sloping approaches flush against the level plaza.
        const u=x-n.y*span*side,v=approach&&i===points.length-1?z:z+n.x*span*side
        position.push(u,approach?y(u,v):y,v)
        uv.push(side*.5+.5,dist/(width*2))
      }
      if(i)index.push(j-2,j-1,j,j,j-1,j+1)
    }
  }
  const [west,south]=gardenTrails
  // Only the approaches need subdivision. Leave the middle clear for
  // the level stone apron, so there is no strip of paving through it.
  for(const [a,[x,z],[u,v]] of [palmWalk.slice(0,3),palmWalk.slice(3).reverse()]){
    const approach=[a,[x,z]]
    const n=Math.ceil(Math.abs(v-z))
    for(let i=1;i<=n;i++)approach.push([x+(u-x)*i/n,z+(v-z)*i/n])
    ribbon(approach,2.36,(x,z)=>.046+shoreLevel(x,z))
  }
  // Continue the stone trails to the decks, below the transverse brickwork.
  const [westDeck,southDeck]=bridgeFrame.map(({x,z,dx,dz,length})=>[[x,z],[x+dx*length,z+dz*length]])
  ribbon([...west.slice(0,2),westDeck[0]],2.24,.049)
  // The bridge walk stops at the stone plaza. The wider diagonal has
  // its own flight and connects to the short south stair along the bank.
  ribbon([westDeck[1],...west.slice(2,5)],2.78,.056)
  ribbon(groveBank,2.15,.043)
  ribbon([...south.slice(1,4),southDeck[0]],2.3,.047)
  ribbon([southDeck[1],...south.slice(4)],2.25,.051)
  ribbon(shoreLink.slice(1),2.14,.046)
  ribbon(lakeWalk,1.92,.046)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  const path=new T.Mesh(g,new T.MeshLambertMaterial({map:flagstones()}))
  path.receiveShadow=true;path.name='图书馆 · 林间石径'
  k.group.add(path)
}

// Long granite steps run parallel to the water. Only the low stone cheeks
// at the two ends are solid, so the full width is usable on foot.
function pitchSteps(k){
  const {west,crest,foot,north,south,base,rise,count}=shoreSteps
  const mid=(north+south)/2,width=south-north,run=foot-crest
  const top=base+rise*count,tread=run/count
  k.floor([[west,north+2],[west+2,north],[crest,north],[crest,south],
    [west+2,south],[west,south-2]],top+.018,'#888786')
  k.out(0xb9b6ad,crest-.14,top-.029,mid,.28,.11,width)
  k.out(0xb0aba1,west+.12,top-.02,mid,.24,.12,width-4)
  for(let i=0;i<count;i++){
    const edge=foot-i*tread,y=base+(i+1)*rise+.018
    k.out(i%2?0xc8c4c0:0xcfcbc6,edge-tread/2,y-rise,mid,tread,2*rise,width)
    k.out(0xe3ded4,edge-.014,y-.023,mid,.055,.047,width)
    k.out(0x88847f,edge-.065,y+.002,mid,.024,.007,width)
    for(let z=north+1.5;z<south;z+=1.5){
      const joint=(z-north)%6===0
      k.out(0x918d89,edge-tread/2,y+.002,z,tread,.007,joint?.046:.012)
    }
  }
  const slope=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-Math.atan2(top-base,run))
  for(const z of [north,south]){
    k.out(0xb8b5af,(crest+foot)/2,(top+base)/2+.09,z,Math.hypot(run,top-base)+.1,.34,.29,slope)
    k.solid((crest+foot)/2,z,run+.17,.29)
  }
}

export function gardenHeight(x,z){
  if(x>=shoreSteps.west&&x<1008)return shoreLevel(x,z)
  // Continue at paving level over the flush brick landing at either end.
  return gardenBridge(x,z,0,1)?.height??lakeStepHeight(x,z)
}
export function buildGardenWalks(k){
  walks(k)
  pitchSteps(k)
  buildLakeSteps(k)
  buildStoneArches(k.group,gardenArches)
}
